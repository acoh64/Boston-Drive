"""Fit smooth 30 fps jaw keys to a dry performance. No media is created."""
from pathlib import Path
import argparse
from scipy.signal import butter, sosfilt
from scipy.ndimage import gaussian_filter1d
from scipy.io import wavfile
import numpy as np

def keys(source):
    rate,b=wavfile.read(source)
    assert rate==48000 and b.shape==(5*rate,2)
    voice=b.astype(float).mean(1)/32768
    ph=sosfilt(butter(3,[170,1560],fs=rate,btype='bandpass',output='sos'),voice)
    energy=np.sqrt(np.mean(ph.reshape(-1,1600)**2,axis=1))
    values=(20*np.log10(energy+1e-6)+42)/25
    # Ease into the next vowel, leaving enough room to close the lips
    # for the B and P between stresses.
    cur=gaussian_filter1d(np.clip(values,0,1),.68)
    jaw=.41*cur[:126]+.59*cur[1:127]
    jaw[:8]=0
    jaw[54:62]=0
    jaw[116:]=0
    jaw[23:26]*=[.62,.15,.46]
    jaw[80:84]*=[.66,.17,.05,.5]
    return np.rint(100*jaw).astype(int)

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument("wav",type=Path)
    args=cli.parse_args()
    print("// Speech envelope from reaction/timing.py, 30 frames per second.")
    print("export const jaw=[")
    for row in keys(args.wav).reshape(7,18):
        print(" "+",".join(map(str,row))+",")
    print("].map(n=>n/100)")
