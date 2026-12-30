"""Verify real media streams, non-silent audio, script/caption alignment and preview frames."""
import array,json,math,re,subprocess,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];sys.path.insert(0,str(ROOT/'.cache/episode015/python'))
import imageio_ffmpeg
episode=sys.argv[1] if len(sys.argv)>1 else '019'
output=sys.argv[2] if len(sys.argv)>2 else 'redesign'
public=ROOT/f'public/blog/episodes/{episode}/{output}';video=public/'lesson.mp4'
timeline=json.loads((public/'timeline.json').read_text())
assert timeline['voice']=='en-IN-PrabhatNeural'
assert video.stat().st_mtime >= (public/'timeline.json').stat().st_mtime
probe=ROOT/'node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe';ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
probe_method='ffprobe'
try:
 metadata=json.loads(subprocess.check_output([str(probe),'-v','error','-show_streams','-show_format','-of','json',str(video)],text=True,stderr=subprocess.PIPE))
except subprocess.CalledProcessError:
 # Some Windows hosts reject the bundled native probe. Decode the actual file
 # with the working FFmpeg binary instead of relying on filename or old reports.
 result=subprocess.run([ffmpeg,'-hide_banner','-i',str(video),'-f','null','-'],capture_output=True,text=True,check=True)
 assert re.search(r'Video: h264.*1080x1920.*30 fps',result.stderr)
 assert re.search(r'Audio: aac',result.stderr)
 duration_match=re.search(r'Duration: (\d+):(\d+):([\d.]+)',result.stderr);assert duration_match
 h,m,s=map(float,duration_match.groups())
 metadata={'streams':[{'codec_type':'video','codec_name':'h264','width':1080,'height':1920},{'codec_type':'audio','codec_name':'aac'}],'format':{'duration':h*3600+m*60+s}}
 probe_method='full FFmpeg decode (native ffprobe unavailable)'
picture=next(s for s in metadata['streams'] if s['codec_type']=='video');assert (picture['width'],picture['height'])==(1080,1920)
assert picture['codec_name']=='h264';assert any(s['codec_name']=='aac' for s in metadata['streams'])
duration=float(metadata['format']['duration']);assert 45<=duration<=90
assert abs(duration-timeline['durationInFrames']/30)<.15
raw=subprocess.check_output([ffmpeg,'-v','error','-i',str(video),'-vn','-ac','1','-ar','16000','-f','s16le','-'])
samples=array.array('h',raw);rms=math.sqrt(sum((x/32768)**2 for x in samples)/len(samples));rms_db=20*math.log10(max(rms,1e-10));peak_db=20*math.log10(max(abs(x) for x in samples)/32768)
assert rms_db>-35,'Narration missing or too quiet';assert peak_db<-.1,'Clipped audio'
scene_levels=[]
for scene in timeline['scenes']:
 raw_scene=subprocess.check_output([ffmpeg,'-v','error','-ss',str(scene['from']/30),'-i',str(video),'-t',str(scene['frames']/30),'-vn','-ac','1','-ar','16000','-f','s16le','-'])
 part=array.array('h',raw_scene);level=20*math.log10(max(math.sqrt(sum((x/32768)**2 for x in part)/len(part)),1e-10));assert level>-35,scene['title']+' is silent';scene_levels.append(round(level,2))
for a,b in zip(timeline['cues'],timeline['cues'][1:]):assert a['start']<a['end']<=b['start']+.001
for s in timeline['scenes']:assert ' '.join(c['text'] for c in s['cues'])==s['voice']
suffix='' if output=='redesign' else '-'+output
review=ROOT/f'.cache/episode019/review-{episode}{suffix}';review.mkdir(exist_ok=True)
for i,scene in enumerate(timeline['scenes']):
 subprocess.run([ffmpeg,'-v','error','-y','-ss',str(scene['from']/30+2),'-i',str(video),'-frames:v','1',str(review/f'scene-{i+1}.png')],check=True)
subprocess.run([ffmpeg,'-v','error','-y','-ss','2','-i',str(video),'-frames:v','1',str(public/'poster.png')],check=True)
report={'duration':duration,'dimensions':[1080,1920],'probeMethod':probe_method,'voice':timeline['voice'],'rmsDb':round(rms_db,2),'peakDb':round(peak_db,2),'sceneRmsDb':scene_levels,'captionCues':len(timeline['cues']),'captionTiming':'speech word boundaries; exact-script alignment verified'}
(review/'media-qa.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
