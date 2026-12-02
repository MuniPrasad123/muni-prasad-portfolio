"""Encode verified speech-aligned frames with moving packets and narration."""
import json, os, subprocess, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'.cache/episode015/python'))
import imageio_ffmpeg
public=ROOT/'public/demo/helpcorner/story'
timeline=json.loads((public/'timeline.json').read_text())
folder=ROOT/'.cache/helpcorner/story-frames'
frames=json.loads((folder/'frames.json').read_text())
files=sorted(folder.glob('element-*.png'))
assert len(files)==len(frames)
sequence=ROOT/'.cache/helpcorner/story-sequence';sequence.mkdir(exist_ok=True)
cursor=0
for frame in range(timeline['durationInFrames']):
 while cursor+1<len(frames) and frames[cursor+1]<=frame:cursor+=1
 target=sequence/f'element-{frame:04d}.png'
 if not target.exists():os.link(files[cursor],target)
args=[imageio_ffmpeg.get_ffmpeg_exe(),'-y','-v','warning','-framerate','30','-i',str(sequence/'element-%04d.png')]
for scene in timeline['scenes']:args.extend(['-i',str(ROOT/'public'/scene['audio'])])
args.extend(['-f','lavfi','-i','color=c=0xe6c580:s=18x18:r=30'])
packet=len(timeline['scenes'])+1;duration=timeline['durationInFrames']/30
filters=[f"[0:v]format=yuv420p,drawbox=x=90:y=1013:w=1740:h=5:color=0x425c49:t=fill[base]",f"[base][{packet}:v]overlay=x='120+mod(t*155,1660)':y=736:shortest=1[packet]",f"[packet]drawbox=x=90:y=1013:w=1740:h=5:color=0xe6c580:t=fill:enable='gte(t,{duration})'[v]"]
# The clocked packet is a visual replay, not a live donation or backend event.
audio=[]
for i,scene in enumerate(timeline['scenes']):
 delay=round(scene['from']/30*1000);filters.append(f'[{i+1}:a]adelay={delay}|{delay}[a{i}]');audio.append(f'[a{i}]')
filters.append(''.join(audio)+f'amix=inputs={len(audio)}:normalize=0:duration=longest,apad,atrim=duration={duration}[a]')
args.extend(['-filter_complex',';'.join(filters),'-map','[v]','-map','[a]','-t',str(duration),'-c:v','libx264','-preset','ultrafast','-crf','18','-threads','2','-c:a','aac','-b:a','160k','-movflags','+faststart',str(public/'helpcorner-story.mp4')])
subprocess.run(args,check=True)
print('Encoded Indian English narrated HelpCorner story.')
