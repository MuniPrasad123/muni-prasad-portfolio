from PIL import Image,ImageDraw,ImageFont
import subprocess, wave, math, textwrap, pathlib, tempfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
scenes=[('Morning: cart works','Asha adds two items to her cart. In the morning it works. By evening the same action may time out.','Customer sees a spinner, not a memory leak.'),('The hidden problem','Every new cart creates a cached snapshot. Customers leave, but the application keeps their old snapshots in a long lived map.','Old carts stay in the heap.'),('Why GC cannot help','Garbage collection frees unreachable objects. These snapshots are still reachable through the map, so Java correctly keeps them alive.','Reachable does not mean useful.'),('Diagnose first','Check the live heap after collection, request latency and garbage collection activity. Use flight recordings and heap dumps to find the retaining references.','Prove the retention chain.'),('Bound the cache','Limit the number of cached entries, expire idle snapshots and invalidate after committed changes. Keep the actual cart in durable storage.','Size cap + expiry + durable store.'),('Customer returns','When Asha returns, reload her cart from storage on a cache miss. Never delete the real cart just because a cached copy was evicted.','Eviction is not cart deletion.'),('Validate the fix','Repeat the same workload and compare memory, errors and latency. The teaching model shows entry counts, not measured performance.','Measure before claiming improvement.')]
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def F(n,b=False):return ImageFont.truetype(bold if b else font,n)
def wrap(d,s,x,y,w,sz=20,b=False,color='#e5edf7',line=5):
 f=F(sz,b); lines=[]; cur=''
 for word in s.split():
  trial=(cur+' '+word).strip()
  if d.textlength(trial,font=f)>w and cur:lines.append(cur);cur=word
  else:cur=trial
 if cur:lines.append(cur)
 for l in lines:d.text((x,y),l,font=f,fill=color);y+=sz+line
 return y

def frame(i,t,duration,poster=False):
 im=Image.new('RGB',(540,960),'#091624');d=ImageDraw.Draw(im); teal='#55dfc5'; white='#eff7ff'; orange='#f5a17c'
 d.text((26,23),'ARCHITECTURE IN MOTION / 018',font=F(17,True),fill=teal)
 wrap(d,'JAVA MEMORY LEAKS',26,55,488,34,True,white)
 wrap(d,'The shopping cart that slowed down',26,100,488,23,False,'#b9cddd')
 d.rounded_rectangle((24,151,516,238),radius=13,fill='#152d44',outline=teal if i==0 else '#36506a',width=3)
 d.text((40,163),'CUSTOMER',font=F(15,True),fill=teal)
 wrap(d,'Cart page: '+('Loading...' if i in (2,3) else '2 items saved'),40,190,454,25,True)
 for idx,(x,label) in enumerate([(24,'API'),(196,'CACHE'),(368,'STORE')]):
  d.rounded_rectangle((x,270,x+148,320),radius=9,fill='#19364e',outline=teal if idx==min(2,max(0,i-4)) else '#48617a',width=2)
  d.text((x+74,295),label,anchor='mm',font=F(18,True),fill=white)
 for x in (175,347):d.line((x,295,x+17,295),fill='#86a9c0',width=3)
 px=32+(476*((t*0.65)%1));d.ellipse((px-5,329,px+5,339),fill=teal)
 d.rounded_rectangle((24,354,516,570),radius=14,fill='#12263b',outline=orange if i in (1,2,3) else teal,width=3)
 d.text((40,365),'HEAP / CACHE SNAPSHOTS (MODEL)',font=F(17,True),fill=white)
 progress=min(1,t/max(duration*.65,0.1));counts=[2,round(2+16*progress),round(18+12*progress),30,round(30-22*progress),8,8]; count=counts[i]
 for j in range(30):
  x=43+(j%10)*45;y=405+(j//10)*35
  d.rounded_rectangle((x,y,x+36,y+27),radius=4,fill=(teal if i>=4 else orange) if j<count else '#263d53')
 d.text((43,521),f'{count} cached copies',font=F(22,True),fill=teal if i>=4 else orange)
 d.text((43,548),'Original carts remain separate',font=F(15),fill='#b9cddd')
 d.rounded_rectangle((24,592,516,686),radius=12,fill='#142c40',outline='#476478',width=2)
 d.text((41,605),f'{i+1}/7  {scenes[i][0]}',font=F(22,True),fill=teal)
 wrap(d,scenes[i][2],41,639,455,19,False,white)
 d.rounded_rectangle((24,708,516,902),radius=12,fill='#102237')
 wrap(d,scenes[i][1],40,724,460,24,False,white,8)
 d.text((26,923),'muniprasad.in/blog  |  illustrative counts',font=F(15),fill='#a6bdce')
 return im

def stamp(s,comma=True):
 ms=round(s*1000);h,ms=divmod(ms,3600000);m,ms=divmod(ms,60000);sec,ms=divmod(ms,1000);return f'{h:02}:{m:02}:{sec:02}'+(',' if comma else '.')+f'{ms:03}'
with tempfile.TemporaryDirectory() as td:
 td=pathlib.Path(td); chunks=[]; times=[]; elapsed=0;fps=12
 for i,(_,line,_) in enumerate(scenes):
  path=td/f'{i}.wav';subprocess.run(['espeak','-v','en-us','-s','155','-w',str(path),line],check=True)
  with wave.open(str(path)) as w:params=w.getparams();audio=w.readframes(w.getnframes());seconds=w.getnframes()/w.getframerate()
  frames=math.ceil((seconds+.6)*fps);dur=frames/fps;pad=round(dur*params.framerate)-len(audio)//(params.sampwidth*params.nchannels);chunks.append(audio+b'\0'*(pad*params.sampwidth*params.nchannels));times.append((elapsed,elapsed+dur,frames));elapsed+=dur
 with wave.open(str(td/'voice.wav'),'wb') as w:w.setparams(params);w.writeframes(b''.join(chunks))
 p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pixel_format','rgb24','-video_size','540x960','-framerate',str(fps),'-i','-','-i',str(td/'voice.wav'),'-c:v','libx264','-preset','ultrafast','-crf','23','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart',str(ROOT/'lesson.mp4')],stdin=subprocess.PIPE)
 for i,(start,end,n) in enumerate(times):
  for j in range(n):p.stdin.write(frame(i,j/fps,end-start).tobytes())
 p.stdin.close();assert p.wait()==0
 (ROOT/'video/voiceover.txt').write_text('\n\n'.join(s[1] for s in scenes))
 (ROOT/'video/storyboard.md').write_text('# Timed storyboard\n'+ '\n'.join(f'- {a:.1f}–{b:.1f}s: {scenes[i][0]} — animate packet and heap occupancy; highlight active state; narration: {scenes[i][1]}' for i,(a,b,_) in enumerate(times)))
 for ext in ['srt','vtt']:
  (ROOT/f'video/captions.{ext}').write_text(('WEBVTT\n\n' if ext=='vtt' else '')+'\n\n'.join(f'{i+1}\n{stamp(a,ext=="srt")} --> {stamp(b,ext=="srt")}\n{scenes[i][1]}' for i,(a,b,_) in enumerate(times))+'\n')
 frame(2,8,8).save(ROOT/'poster.png'); frames=[frame(i,8,8) for i in range(7)];frames[0].save(ROOT/'highlights.gif',save_all=True,append_images=frames[1:],duration=1600,loop=0)
 print('Duration',elapsed)
