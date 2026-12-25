"""Cut and master the recorded stereo tracks against cut.js, at 48 kHz.

Run with Python 3.10+, NumPy, SciPy and FFmpeg. All inputs are reads.
The game audio below comes straight from the same game build as the camera takes.
"""
import argparse
from pathlib import Path
import re
import subprocess

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt

RATE = 48000
DIST = Path(__file__).resolve().parents[2] / "dist"


def tick(t):
    return round(RATE*t)


def amp(db):
    return 10**(np.asarray(db)/20)


def db(x):
    return 20*np.log10(np.maximum(1.e-6, x))


def plate(work, duration, role=None):
    if role:
        name = work / "score" / (role + ".wav")
    else:
        name, = (work/"score").glob(f"music-{duration}s-*.wav")
    rate, clip = wavfile.read(name)
    assert rate == RATE and clip.dtype == np.int16 and clip.shape == (tick(duration), 2)
    return clip.astype(float) / 32768


def game(name, start, end):
    with (DIST/(name+".bin")).open("rb") as data:
        data.seek(start)
        segment = data.read(end - start)
        assert len(segment) == end-start
    args = ["ffmpeg", "-v", "error", "-f", "mp3", "-i", "pipe:0",
            "-ar", str(RATE), "-ac", "2", "-f", "f32le", "pipe:1"]
    pcm = subprocess.check_output(args, input=segment)
    return np.frombuffer(pcm, dtype="<f4").reshape((-1, 2)).astype(float)


def fade(x, attack, release):
    for t, sample in ((attack, x), (release, x[::-1])):
        n = tick(t)
        if n:
            sample[:n] *= (.5-.5*np.cos(np.linspace(0, np.pi, n)))[:, None]
    return x


def ride(clip, target, maxgain, ratio=.85):
    # Use a short, linked volume ride to preserve breaths and level a soft read.
    # A running sum can land fractionally below zero on a silent tail.
    rms = np.sqrt(np.maximum(0, uniform_filter1d(np.mean(clip**2, axis=1), tick(.155))))
    gain = np.clip((target - db(rms)) * ratio, -4, maxgain)
    gain = uniform_filter1d(gain, tick(.085))
    return clip*amp(gain[:, None])


def filtered(clip, cutoff, kind="highpass"):
    eq = butter(2, cutoff, btype=kind, fs=RATE, output="sos")
    return sosfilt(eq, clip, axis=0)


def session(seconds):
    out = np.zeros((tick(seconds), 2))
    def lay(source, start, stop, at, gain, ramps=(.012, .06), pan=0):
        """Clip limits are in source seconds. 'at' is first frame on the master."""
        s = source[tick(start):tick(stop) if stop is not None else None].copy()
        assert len(s) and 0 <= tick(at) <= len(out)-len(s)
        fade(s, *ramps)
        s *= amp(gain)*np.sqrt([1-pan, 1+pan])
        out[tick(at):tick(at)+len(s)] += s
    return out, lay


def opening(folder, short=False):
    # Original Sound recording of the colonial march. Let the brass rise
    # between sentences and let the chord decay into the lamplight.
    source = plate(folder, 30, "colonial")
    start = 10 if short else 0
    track = source[tick(start):tick(23.98)].copy()
    marks = [(0, 4.3), (2.1, 4.6), (3, .5), (4.4, .6), (5, -1.3),
             (7.4, -2), (8.6, -1), (8.96, -4.7), (12.6, -4.7),
             (13.83, -6), (14.23, -8.5), (14.9, -4.8), (15.26, -8.6),
             (17.3, -7.5), (18.1, -9), (20.12, -8.7), (20.53, -3.4),
             (20.92, -7.9), (21.61, -8.5), (21.86, -5), (22.22, -9),
             (23.12, -8.7), (23.76, -8.1), (24.45, -11.8)]
    times, gains = zip(*marks)
    track *= amp(np.interp(np.arange(len(track))/RATE+start, times, gains))[:, None]
    # A raised-cosine tail starts in the outgoing shot. Keep a little
    # air before the horn so the final syllable of “signal” stays clear.
    return fade(track, .095, 1.34)


def commentary(folder):
    return ride(filtered(plate(folder, 35.5, "narrator"), 60), -18.1, 16.5)


def turn(lay, folder, short=False):
    # Keep the entire setup and the dry aside from one read. Signal ends at
    # 22.80, the line turns at 23.50 as the two lanterns become headlights.
    voice = ride(filtered(plate(folder, 4.8, "aside"), 60), -18.1, 16.5)
    lay(voice, .47, 4.18, 10.8 if short else 20.8, .3, (.045, .08))


def count_in(lay, voice, one):
    # The recorded attacks are at 24.97, 27.07 and 29.30 s. Leave 120 ms
    # of air in front of each. 81 frames per beat in either aspect ratio.
    for index, (source, stop, gain) in enumerate([
            (24.85, 26.81, .35), (26.95, 28.84, .1), (29.18, 29.87, .7)]):
        lay(voice, source, stop, one + index*2.7 - .12, gain)
    # Trim a long pause after “three” to match the breaths in “one” and “two”.
    lay(voice, 30.42, 31.93, one + 5.4 + .49, .7)


def counter(lay, reel, door, tray, hit, corner):
    lay(reel, 11.3, 14.91, door-.32, 25, (.39,.24), -.17)
    lay(reel, 4.38, 5.94, tray-.092, 3.5, (.015,.23), .2)
    lay(reel, .22, 1.45, hit-.148, 8.5, (.03,.26), -.15)
    lay(reel, 11.84, 14.98, corner-.35, 25, (.32,.57), .26)


def park_street(lay, at, short=False):
    """Leave the station voice alone on the title card."""
    pa = filtered(filtered(game("rapid", 200475, 250680), 235), 5300, "lowpass")
    for offset, gain, pan in [(0, .9, 0), (.062, -14, .36), (.124, -23, -.43)]:
        lay(pa, 1.451 if short else .075, 2.285, at+offset, gain, (.018,.11), pan)


def landing(lay, steel, at):
    # Match the clothing scrape, the lip of the slide, the first hip
    # contact and the quieter shoulder contact in the street-level take.
    lay(steel, 5.01, 6.31, at-.192, 5.75, (.225, .043), .15)
    lay(steel, 6.305, 7.57, at+1.084, .4, (.01,.28), -.19)
    lay(steel, 6.33, 6.94, at+1.394, -9., (.014,.254), -.25)


def roof(lay, steel, contact, short=False):
    # The first transient is 9.058 s into the location effects reel.
    lay(steel, 8.88, 10.74 if short else 11.94, contact-.178, 1.15, (.03, .69), .12)
    lay(steel, 8.956, 10.42, contact-.046, -13, (.035, .53), -.5)


def compose(folder, close=True):
    music = plate(folder, 72)
    voice = commentary(folder)
    street = plate(folder, 50)
    prop = plate(folder, 26)
    driver = ride(filtered(plate(folder, 5, "southie"), 92), -17.1, 12.5)
    arrival = game("rapid", 163470, 200475)
    wheels = game("rapid", 707640, 814005)
    curve = game("rapid", 814005, 856290)
    brake = game("rapid", 856290, 909855)
    foley = plate(folder, 19, "locations")
    steel = plate(folder, 15, "steel")
    out, lay = session(91)
    bed = opening(folder)
    out[:len(bed)] += bed
    # Reprise eight bars of the recorded band under the neighborhood run.
    # The crossfade stays between the snare pickup and the downbeat.
    band = np.concatenate([music[tick(24.9):tick(49.45)],
                           music[tick(33.45):tick(70.8)]])
    join = tick(49.45 - 24.9)
    u = np.linspace(0, 1, tick(.06))[:, None]
    band[join-tick(.03):join+tick(.03)] = (
        music[tick(49.42):tick(49.48)]*np.cos(np.pi*u*.5) +
        music[tick(33.42):tick(33.48)]*np.sin(np.pi*u*.5))
    levels = [
        (25.9, -5), (26, -4.8), (27.17, -2.6),
        (27.55, -4.8), (29.72, -3.5), (29.92, -10.8), (31.5, -10.8),
        (31.79, -5), (32.25, -5), (32.55, -11.6), (34.18, -11.6),
        (34.50, -4.8), (34.9, -4.6), (35.23, -10.8), (37.05, -10.8),
        (37.55, -4.8), (39.15, -3.9), (39.52, -10), (42.46, -10), (42.98, -3), (46.8, -2), (47.38, -5),
        (47.73, -4.5), (48.8, -2.2), (50.28, -1.6), (50.65, -3),
        (54.57, -3), (55, -5), (57.5, -5), (57.81, -3),
        (60.32, -3), (60.64, -10), (61.41, -8.5), (62.2, -2.5),
        (65, -2), (66.67, -1.3), (67.14, -4), (67.55, -7), (69.5, -5)]
    levels = ([(x,y) for x,y in levels if x<=42.98] + [
        (45.9, -1.5), (50.6, -2.8), (52.22,-3.4), (53.47,-4.1),
        (54, -4.9), (55.8,-3.7), (58.4,-2.5), (59.1,-2.0)
    ] + [(x+16,y) for x,y in levels if x>=46.8])
    ts, gains = zip(*levels)
    band *= amp(np.interp(np.arange(len(band))/RATE+26.1, ts, gains))[:, None]
    lay(band, 0, None, 29.1, 0, (.035, .75))

    # Narration and short call-and-response with traffic and train dispatch.
    lay(voice, .0, 20.55, .0, 0)
    turn(lay, folder)
    # Hit the horn just after the aside. The sustained note lets go
    # before "Use", with only the street reflection under the first word.
    rate, horn = wavfile.read(Path(__file__).with_name("traffic-horn.wav"))
    assert rate == RATE and horn.dtype == np.int16 and horn.shape[1] == 2
    lay(horn.astype(float)/32768, 0, None, 24.552, -1, (.006, .060), -.12)
    lay(driver, .03, 4.12, 24.83, .6, (.03, .08), -.06)
    lay(driver, .03, 4.12, 24.888, -20, (.03, .08), .51)
    lay(street, .22, 2.31, 24.15, 17.2, (.47, .27))
    lay(street, 3.12, 5.63, 26.11, 15.1, (.24, .4))
    count_in(lay, voice, 32.9)
    # The first session has the cleaner end consonant on the game title.
    tag = ride(filtered(plate(folder, 35.5, "title"), 60), -18.1, 16.5)
    lay(tag, 32.93, 34.96, 86.15, .62, (.018, .075))
    pa = filtered(filtered(arrival, 210), 6000, "lowpass")
    lay(pa, 0, None, 42.48, 1.0)
    lay(pa, 0, None, 42.53, -16, pan=.44)

    # Harbor, lids and water. The bell over the steeple rings across the map.
    lay(street, 0, 7.025, .05, 25, (.48, .22))
    lay(street, 7.07, 9.29, 7.42, -3, (.025, .28), .24)
    lay(prop, 19, 21.98, 7.58, 2, (.35, .59), .13)
    lay(street, 10.21, 14.9, 8.85, 8.5, (.05, .63))
    lay(street, 19.03, 22.49, 15.72, 14.1, (.03, .5), -.2)

    # The indicator relay bridges the reverse cut back to the car.
    for at, p, gain in [(29, 47.712, 4), (29+11/30, 47.959, 8),
                        (29+22/30, 48.688, 3), (29+34/30, 48.911, 3)]:
        lay(street, p-.057, p+.094, at-.057, gain, (.006, .025), .15)
    lay(street, 25.95, 31.43, 29.32, -1.5, (.27, .64))
    lay(prop, 18.92, 22.16, 34.98, 7.3, (.3, .45))
    lay(street, 1.24, 4.16, 35.33, 25, (.57, .53))

    # The Green Line at Amory, racing the Red Line, then the view from the cab.
    lay(curve, .15, 3.8, 38.21, -8.5, (.36, .6), .36)
    lay(brake, 1, 3.95, 38.18, -10.5, (.27, .39), .25)
    lay(wheels, .74, 6.61, 40.56, -8.9, (.16, .85), -.15)
    # Cross Beacon and Copley on the drum break. A motorist passes at
    # the beginning and end of the landmark sequence.
    lay(foley, 7.26, 10.64, 45.29, 10.6, (.19, .53), .25)
    lay(street, 38.59, 41.87, 48.26, -13, (.62, .56))
    lay(foley, 15.44, 18.86, 50.78, 16, (.58,.46), -.26)
    lay(street, 27.12, 29.94, 53.29, -4, (.41,.42))
    counter(lay, foley, 55.2, 56.7, 57.7+(40-22)/30, 59.2)
    # The Red Line goes by again as we pull up to Fenway.
    lay(curve, 1.82, 4.29, 61.33, -15, (.25, .56), -.28)
    lay(street, 38.39, 41.94, 63.5, -8.3, (.6, .58))
    lay(prop, .63, 1.36, 66.222, -2.6, (.015, .12))
    lay(street, 37.75, 41.1, 66.398, 3.6, (.027, 1.24))

    # The gag on each beat is a real activity from the game.
    lay(street, 33.95, 36.44, 69.59, 7, (.07, .25), .2)
    lay(prop, 3.02, 3.95, 71.998, 1.3, (.024, .08), -.19)
    lay(street, 42.28, 43.48, 73.55, 4, (.19, .16))
    landing(lay, steel, 73.7)
    lay(prop, 10.15, 12.36, 76.42, 29, (.27, .35))
    lay(prop, 13.67, 17.38, 77.913, .5, (.36, .3))
    roof(lay, steel, 79.7)
    lay(street, 42.98, 44.85, 78.979, 6, (.51, .31), .15)
    lay(street, 25.9, 31.88, 80.53, .1, (.33, .59))
    lay(wheels, 1.69, 5.37, 82.79, -8.7, (.52, 1.08), -.46)
    # Return across the harbor to the closing station call.
    lay(street, .25, 2.27, 84.39, 24, (.85, .39))
    lay(street, 3.14, 5.31, 85.98, 23, (.4, .63))
    if close:
        park_street(lay, 88.42)
    return out


def phone_edit(folder):
    # The short cuts the narration to a faster sequence and brings the
    # last refrain forward. The lantern-to-headlight joke plays intact.
    track = compose(folder, close=False)
    steel = plate(folder, 15, "steel")
    music = plate(folder, 72)
    voice = commentary(folder)
    street = plate(folder, 50)
    prop = plate(folder, 26)
    out, lay = session(52)
    bed = opening(folder, short=True)
    out[:len(bed)] += bed
    lay(voice, 0, 2.77, 0, 0)
    lay(voice, 4.57, 8.65, 2.53, 0)
    lay(voice, 8.82, 10.25, 6.58, 0)
    lay(voice, 17.67, 20.48, 7.97, .5)
    lay(street, 0, 6.71, .05, 25, (.45, .28))
    lay(street, 7.07, 9.29, 5.32, -3, (.025, .28), .24)
    lay(street, 10.21, 13.38, 6.61, 8, (.04, .3))
    lay(street, 19.1, 21.89, 8.13, 12, (.025, .2), -.23)
    turn(lay, folder, short=True)
    lay(track, 24.515, 29.04, 14.515, 0, (.021, .014))
    # Rejoin the full mix just after the last band hit.
    cue = music[tick(36.72):tick(65.78)].copy()
    ts, gains = zip(*[(15.92,-5),(17.06,-5),(17.55,-10.8),(19.29,-10.8),(19.62,-4.8),
                      (20.24,-10.8),(21.96,-10.8),(22.32,-5),(22.91,-10.8),
                      (24.96,-10.8),(25.28,-3.5),(29.05,-3.7),(30,-5),
                      (32.85,-4.2),(34,-3.2),(36.87,-3.4),(38,-5.8),
                      (40.25,-5.4),(41,-10),(41.88,-7),(42.7,-2.8),(44.55,-1.9)])
    cue *= amp(np.interp(np.arange(len(cue))/RATE+15.92, ts, gains))[:, None]
    lay(cue, .07, None, 18.99, 0, (.09, .16))
    count_in(lay, voice, 20.9)
    lay(street, 25.95, 29.73, 19.13, -1.5, (.27, .54))
    lay(prop, 18.92, 21.66, 23.31, 6.9, (.35, .48))
    lay(game("rapid", 814005, 856290), .15, 2.46, 26.17, -9.5, (.18, .35), .36)
    lay(game("rapid", 707640, 814005), 1.1, 2.98, 27.55, -8.6, (.18, .47), -.17)
    reel = plate(folder, 19, "locations")
    lay(reel, 7.5, 10.53, 28.97, 10.5, (.16,.53), .22)
    counter(lay, reel, 32.2, 33.2, 34.2+(40-26)/30, 35.2)
    lay(prop, .63, 1.36, 38.593, -3.3, (.015, .12))
    lay(street, 37.75, 40.04, 38.77, 2.9, (.026, .81))
    lay(street, 42.28, 43.48, 40.55, 4, (.19, .16))
    landing(lay, steel, 40.7)
    lay(prop, 14.43, 17.22, 43.173, .2, (.26, .3))
    roof(lay, steel, 44.2, short=True)
    lay(street, 42.98, 44.85, 43.479, 5.8, (.51, .31), .15)
    lay(street, 27.01, 29.4, 44.66, -.7, (.57, .43))
    lay(track, 85.82, 88.56, 47.82, 0, (.16, .14))
    park_street(lay, 50.56, short=True)
    return out


def loudness(x):
    proc = subprocess.run(["ffmpeg", "-nostats", "-f", "f32le", "-ar", str(RATE),
                           "-ac", "2", "-i", "pipe:0", "-af", "ebur128=peak=true",
                           "-f", "null", "-"], check=True, input=x.astype("<f4").tobytes(),
                          stderr=subprocess.PIPE)
    report = proc.stderr.decode().rsplit("Summary:", 1)[-1]
    return tuple(float(re.search(k+r":\s*(-?[\d.]+)", report).group(1)) for k in ("I", "Peak"))


def master(mix, target=-15.5):
    # Linked look-ahead peak envelope with leading and trailing handles.
    initial, _ = loudness(mix)
    makeup = target - initial
    for _ in range(3):
        result = mix * amp(makeup)
        edge = maximum_filter1d(np.max(abs(result), axis=1), tick(.047))
        atten = np.minimum(1., amp(-2.1)/np.maximum(.001, edge))
        result *= uniform_filter1d(atten, tick(.021))[:, None]
        lu, tp = loudness(result)
        print(f"Mix {lu:.1f} LUFS, {tp:.1f} dBTP, maximum reduction {-db(atten.min()):.2f} dB")
        if abs(target - lu) < .2:
            break
        makeup += target - lu
    if tp > -1.7:
        result *= amp(-1.7-tp)
    if np.max(abs(result)) >= 1.0 or not np.all(np.isfinite(result)):
        raise ValueError("Invalid or clipped mix")
    return result


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path)
    cli.add_argument("wav", type=Path)
    cli.add_argument("--phone", action="store_true")
    args = cli.parse_args()
    # Match Signals VI's limiter input after the louder horn changes the
    # integrated reading by 0.1 LU in the long mix. All other cues null.
    mix = master((phone_edit if args.phone else compose)(args.folder),
                 target=-15.5 if args.phone else -15.4)
    with args.wav.open("xb") as output:
        wavfile.write(output, RATE, mix.astype("<f4"))
