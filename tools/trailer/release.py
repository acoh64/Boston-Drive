"""Make the local film, smaller 1080p screener, captions, and poster."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

if __package__:
    from .watch.edition import TITLE
else:
    from watch.edition import TITLE

HERE = Path(__file__).resolve().parent
PHONE = TITLE + " - Vertical"
PHONE_CHAPTERS = [
    (0, "Boston Harbor"), (6600, "The Revolution"), (14000, "The blinker"),
    (20200, "Magazine Street"), (22200, "MIT and the Charles"),
    (26200, "Taking the T"), (29200, "From the Common to Copley"),
    (32200, "Tasty Burger"), (35200, "North End"),
    (37200, "Fenway to Storrow Drive"), (47700, "Boston Drive")
]
CHAPTERS = [
    (0, "Boston Harbor"), (8800, "The lanterns"),
    (15000, "Lexington and Concord"), (24000, "Use your blinker, kid"),
    (30200, "Magazine Street"), (33900, "MIT and the Charles"),
    (38200, "Taking the T"), (45700, "From the Common to Copley"),
    (55200, "Tasty Burger"), (59200, "North End"),
    (61700, "Fenway Park"), (69700, "From Charles Street to the slide"),
    (78200, "Storrowed"), (81200, "Across the Charles"), (85700, "Boston Drive")
]


def ffmpeg(*args, data=None):
    subprocess.run(["ffmpeg", "-nostats", "-v", "error", "-n", *args],
                   input=data, check=True)


def screener(picture, small):
    with tempfile.TemporaryDirectory() as tmp:
        base = ["-i", picture, "-an", "-c:v", "libx264", "-preset", "slow",
                "-g", "60", "-profile:v", "high", "-pix_fmt", "yuv420p",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                "-b:v", "6540k", "-passlogfile", Path(tmp)/"rate"]
        ffmpeg(*base, "-pass", "1", "-f", "null", "-")
        ffmpeg(*base, "-pass", "2", small)


def optional_caption(film, track):
    """Clear the enabled flag on the named subtitle track of this new MP4.

    Some MOV writers enable the first track of each type, even after being
    given -disposition:s:0 0. Leave track size, media and chapter offsets alone.
    """
    def boxes(f, start, end):
        while start+8 <= end:
            f.seek(start)
            size = int.from_bytes(f.read(4), "big")
            kind = f.read(4)
            if not 8 <= size <= end-start:
                raise ValueError("Unexpected box size in new export")
            yield kind, start+8, start+size
            start += size

    def find(f, start, end, kinds):
        for kind, pos, limit in boxes(f, start, end):
            if kind == kinds[0]:
                if len(kinds) == 1:
                    yield pos
                else:
                    yield from find(f, pos, limit, kinds[1:])

    with film.open("r+b") as f:
        for pos in find(f, 0, film.stat().st_size, [b"moov", b"trak", b"tkhd"]):
            f.seek(pos)
            version, _, _, flags = f.read(4)
            f.seek(pos + (20 if version == 1 else 12))
            if int.from_bytes(f.read(4), "big") == track:
                f.seek(pos+3)
                f.write(bytes([flags & ~1]))
                return
    raise ValueError("No matching caption track")


def mux(picture, sound, film, bitrate, phone=False):
    width, height, duration = (1080, 1920, 52) if phone else (1920, 1080, 91)
    markers = PHONE_CHAPTERS if phone else CHAPTERS
    subtitles = HERE/("phone.en.srt" if phone else "signals.en.srt")
    metadata = ";FFMETADATA1\n"
    for (start, label), (end, _) in zip(markers, markers[1:]+[(duration*1000, "")]):
        metadata += f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={start}\nEND={end}\ntitle={label}\n"
    ffmpeg("-i", picture, "-i", sound, "-i", subtitles,
           "-f", "ffmetadata", "-i", "pipe:0", "-map", "0:v:0", "-map", "1:a:0",
           "-map", "2:s:0", "-map_metadata", "3", "-map_chapters", "3",
           "-c:v", "copy", "-c:a", "aac", "-b:a", bitrate, "-ar", "48000", "-ac", "2",
           "-c:s", "mov_text", "-disposition:s:0", "0", "-metadata:s:s:0", "language=eng",
           "-metadata:s:s:0", "handler_name=English captions", "-metadata:s:a:0", "language=eng",
           "-metadata", "title="+(PHONE if phone else TITLE).replace(" - ", " | "), "-metadata", "artist=Boston Drive",
           "-movflags", "+faststart", "-t", str(duration), film, data=metadata.encode())
    def details():
        return json.loads(subprocess.check_output([
            "ffprobe", "-v", "error", "-show_chapters", "-show_streams", "-of", "json", film]))
    info = details()
    chapters = [(round(float(x["start_time"])*1000), x["tags"]["title"])
                for x in info["chapters"]]
    release = (PHONE if phone else TITLE).replace(" - ", " | ")
    embedded = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                                       "format_tags=title", "-of", "default=nw=1:nk=1", film], text=True)
    if embedded.strip() != release:
        raise ValueError(f"Wrong edition title for {film}")
    if chapters != markers:
        raise ValueError(f"Chapter export failed for {film}")
    video, audio, captions = info["streams"][:3]
    if (video["width"], video["height"], video["nb_frames"], audio["sample_rate"],
        captions["codec_name"]) != (width, height, str(duration*30), "48000", "mov_text"):
        raise ValueError(f"Unexpected media in {film}")
    if captions["disposition"]["default"]:
        optional_caption(film, int(captions["id"], 16))
        captions = details()["streams"][2]
    if captions["tags"]["language"] != "eng" or captions["disposition"]["default"] or captions["disposition"]["forced"]:
        raise ValueError(f"Unexpected caption settings in {film}")
    srt = subprocess.check_output(["ffmpeg", "-v", "error", "-i", film, "-map", "0:s:0",
                                   "-f", "srt", "pipe:1"]).decode()
    if srt.strip() != subtitles.read_text().strip():
        raise ValueError(f"Caption round trip failed for {film}")


def phone_package(picture, sound, dest):
    dest.mkdir(parents=True, exist_ok=True)
    video = dest/(PHONE+".mp4")
    master = dest/(PHONE+" master.mp4")
    captions = dest/(PHONE+".en.srt")
    if video.exists() or captions.exists() or master.exists():
        raise FileExistsError("Use a new output folder")
    mux(picture, sound, master, "256k", phone=True)
    print(master.name, master.stat().st_size, "bytes", flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        small = Path(tmp)/"vertical.mp4"
        screener(picture, small)
        mux(small, sound, video, "192k", phone=True)
    shutil.copyfile(HERE/"phone.en.srt", captions)
    print(video.name, video.stat().st_size, "bytes")


def package(picture, sound, cover, dest):
    dest.mkdir(parents=True, exist_ok=True)
    products = [dest/(TITLE + suffix) for suffix in
                (".mp4", " - Share.mp4", ".en.srt", ".jpg")]
    for item in products:
        if item.exists():
            raise FileExistsError(item)
    for item in (picture, sound, cover, HERE/"signals.en.srt"):
        if not item.is_file():
            raise FileNotFoundError(item)
    master, share, captions, poster = products
    mux(picture, sound, master, "256k")
    shutil.copyfile(HERE/"signals.en.srt", captions)
    ffmpeg("-i", cover, "-frames:v", "1", "-q:v", "1", "-pix_fmt", "yuvj444p", poster)
    with tempfile.TemporaryDirectory() as tmp:
        small = Path(tmp)/"release.mp4"
        screener(picture, small)
        mux(small, sound, share, "192k")
    with (dest/"History and credits.md").open("x") as credits:
        credits.write((HERE/"history.md").read_text())
    for item in products:
        print(item.name, item.stat().st_size, "bytes")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("picture", type=Path)
    cli.add_argument("sound", type=Path)
    cli.add_argument("cover", type=Path, nargs="?")
    cli.add_argument("dest", type=Path)
    cli.add_argument("--phone", action="store_true")
    args = cli.parse_args()
    if args.phone:
        phone_package(args.picture, args.sound, args.dest)
    elif args.cover:
        package(args.picture, args.sound, args.cover, args.dest)
    else:
        cli.error("Landscape release requires a cover image")
