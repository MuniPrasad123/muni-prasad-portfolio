"""Render the character-driven checkout story from the speech-derived timeline."""
import json
import math
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / '.cache/episode019/python'), str(ROOT / '.cache/episode015/python')]
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

PUBLIC = ROOT / 'public/blog/episodes/019/redesign'
BG, PANEL, WHITE = '#0b1729', '#142d43', '#f3f7fb'
GOLD, TEAL, RED = '#f5cf84', '#82ebce', '#ffa78c'


@lru_cache
def font(size, bold=False):
    return ImageFont.truetype('C:/Windows/Fonts/' + ('arialbd.ttf' if bold else 'arial.ttf'), size)


def label(draw, x, y, value, size=21, color=WHITE, bold=False):
    draw.text((x, y), value, font=font(size, bold), fill=color)


def wrapped(draw, x, y, value, size, width, color=WHITE, bold=False):
    current = ''
    for word in value.split():
        trial = (current + ' ' + word).strip()
        if current and draw.textlength(trial, font=font(size, bold)) > width:
            label(draw, x, y, current, size, color, bold)
            y += size + 8
            current = word
        else:
            current = trial
    label(draw, x, y, current, size, color, bold)


def card(d, box, color=PANEL, border='#41657e'):
    d.rounded_rectangle(box, radius=12, fill=color, outline=border, width=2)


def person(d, x, y, t, coat, worried=False):
    y += round(5 * math.sin(t * 4 + x))
    d.rounded_rectangle((x-47, y+15, x+47, y+101), 24, fill=coat)
    d.ellipse((x-39,y-52,x+39,y+27), fill='#b66d51')
    d.pieslice((x-40,y-55,x+40,y+4),180,360,fill='#232131')
    for dx in (-14,14):
        if t % 3.4 < .09:
            d.line((x+dx-4,y-12,x+dx+4,y-12),fill=BG,width=3)
        else:
            d.ellipse((x+dx-3,y-15,x+dx+3,y-9),fill=BG)
    d.arc((x-12,y+1,x+12,y+21),190 if worried else 12,350 if worried else 168, fill=BG,width=3)


def key(d, x, y, color):
    d.ellipse((x-14,y-14,x+14,y+14),outline=color,width=5)
    d.line((x+13,y,x+47,y),fill=color,width=5)
    d.line((x+36,y,x+36,y+10),fill=color,width=5)


def packet(d, start, end, t, color):
    d.line((*start,*end), fill=color, width=2)
    p=(t*0.85)%1
    x,y=(a+(b-a)*p for a,b in zip(start,end))
    d.rounded_rectangle((x-9,y-7,x+9,y+7),4,fill=color)
    d.ellipse((x-4,y-3,x-2,y-1),fill=BG)
    d.ellipse((x+2,y-3,x+4,y-1),fill=BG)


def frame(n):
    i,s = next((i,s) for i,s in enumerate(TIMELINE['scenes']) if s['from'] <= n < s['from']+s['frames'])
    t=(n-s['from'])/FPS
    p=t/(s['frames']/FPS)
    im=Image.new('RGB',(540,960),BG)
    d=ImageDraw.Draw(im)
    label(d,25,23,'ARCHITECTURE IN MOTION  /  019',18,GOLD,True)
    wrapped(d,25,67,s['title'],39,490,bold=True)
    d.line((25,172,515,172),fill='#304e66',width=3)
    d.line((25,172,25+490*n/TIMELINE['durationInFrames'],172),fill=TEAL,width=3)
    if i in (0,4):
        person(d,110,307,t,'#32678a',i==0)
        label(d,86,431,'Asha',22,WHITE,True)
        card(d,(225,214,505,479), '#193748',TEAL if i==4 else GOLD)
        label(d,246,239,'YOUR ORDER',17,GOLD,True)
        label(d,246,278,'Place Order',28,WHITE,True)
        d.rounded_rectangle((246,327,482,402),9,fill='#0b1729')
        if i==0:
            d.arc((256,350,280,374),int(t*270),int(t*270)+254,fill=GOLD,width=4)
            label(d,292,346,'Checking…',21)
            wrapped(d,246,417,'Confirmation pending',17,240,RED)
        else:
            label(d,258,346,'Verify original payment',18,TEAL)
            wrapped(d,246,417,'Confirm only when verified',17,230,TEAL)
        packet(d,(160,363),(222,363),t,TEAL)
        card(d,(25,531,515,697))
        wrapped(d,43,554, 'A spinner leaves the shopper unsure whether the order or payment went through.' if i==0 else 'Reserve in a short transaction. Call payment outside locks. Reconcile using the original operation ID.',27,449)
    else:
        a=126+round(13*math.sin(t*.8)); b=413-round(13*math.sin(t*.8))
        progress=min(2,int(p*3)) if i==3 else 0
        person(d,a,270,t,'#345e86',i==2)
        person(d,b,270,t+.8,'#397267',i==2 or i==3 and progress==0)
        label(d,47,386,'Checkout worker',20,WHITE,True)
        label(d,335,386,'Callback worker',20,WHITE,True)
        if i==1:
            key(d,a-25,356,GOLD); key(d,b-25,356,TEAL)
            wrapped(d,30,436,'A key lets one worker enter a protected room. A Java monitor works the same way for a block of code.',24,480)
        else:
            packet(d,(a,419),(402 if i==2 else 125,524),t,RED if i==2 else TEAL)
            packet(d,(b,419),(125,524),t+.3,RED if i==2 else GOLD)
        for x,title,owner,color in [(28,'INVENTORY','A owns key' if i<3 else ['A owns key','B owns key','Released'][progress],GOLD),(283,'PAYMENT','B owns key' if i<3 else ['Free','B owns key','Released'][progress],TEAL)]:
            card(d,(x,527,x+229,620),border=color)
            label(d,x+13,541,title,17,color,True)
            label(d,x+13,574,owner,23)
        if i==2:
            wrapped(d,30,645,'A waits for B  /  B waits for A',26,480,RED,True)
            label(d,31,690,'Completed workers  0 / 2',22)
        elif i==3:
            label(d,30,645,'Always inventory → payment',26,TEAL,True)
            label(d,30,690,f'Completed workers  {progress} / 2',22)
    card(d,(20,745,520,899),'#081019','#4a687f')
    cue=next((c for c in s['cues'] if c['start']<=t<c['end']),None)
    if cue:
        wrapped(d,37,765,cue['text'],29,466)
    label(d,25,921,'muniprasad.in/blog',17,GOLD)
    label(d,288,921,'Illustrative animation',16,'#bad3e5')
    return im


def encode(public, timeline, draw_frame):
    fps = timeline['fps']
    args=[imageio_ffmpeg.get_ffmpeg_exe(),'-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','540x960','-r',str(fps),'-i','-']
    filters=[]
    for i,s in enumerate(timeline['scenes']):
        args += ['-i',str(ROOT/'public'/s['audio'])]
        filters.append(f"[{i+1}:a]adelay={round(s['from']/fps*1000)}:all=1[a{i}]")
    filters.append(''.join(f'[a{i}]' for i in range(len(filters)))+f"amix=inputs={len(filters)}:normalize=0,apad[a]")
    args += ['-filter_complex',';'.join(filters),'-map','0:v','-map','[a]','-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-threads','2','-c:a','aac','-t',str(timeline['durationInFrames']/fps),'-movflags','+faststart',str(public/'lesson.mp4')]
    with subprocess.Popen(args,stdin=subprocess.PIPE) as ffmpeg:
        for n in range(timeline['durationInFrames']):
            ffmpeg.stdin.write(draw_frame(n).tobytes())
        ffmpeg.stdin.close()
        if ffmpeg.wait(): raise RuntimeError('Video encode failed')


def main():
    global TIMELINE, FPS
    TIMELINE = json.loads((PUBLIC / 'timeline.json').read_text(encoding='utf8'))
    FPS = TIMELINE['fps']
    encode(PUBLIC, TIMELINE, frame)
    frames=[]
    for active in range(5):
        im=Image.new('RGB',(540,960),BG)
        d=ImageDraw.Draw(im)
        label(d,26,23,'ARCHITECTURE IN MOTION  /  019',19,GOLD,True)
        wrapped(d,26,65,'Two workers. Two locks. Zero progress.',42,485,bold=True)
        for index,(title,detail) in enumerate([
            ('Customer','Order confirmation stays pending.'),('Opposite order','Checkout has inventory. Callback has payment.'),('Evidence','Each worker needs the key the other holds.'),('One lock order','Both take inventory first. Both finish.'),('Customer protection','Verify the original payment before retrying.')]):
            top=215+index*132
            card(d,(26,top,514,top+110),border=GOLD if index==active else '#41657e')
            label(d,43,top+13,title,23,GOLD if index==active else TEAL,True)
            wrapped(d,43,top+47,detail,20,450)
        label(d,26,914,'muniprasad.in/blog  ·  Illustrated example',17,GOLD)
        frames.append(im)
    frames[0].save(PUBLIC/'highlights.gif',save_all=True,append_images=frames[1:],duration=1450,loop=0)


if __name__=='__main__':
    main()
