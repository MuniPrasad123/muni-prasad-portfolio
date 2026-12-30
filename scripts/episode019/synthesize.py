"""Generate neural narration and word-timed captions; dependencies live in .cache, not the app."""
import argparse, asyncio, json, math, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / '.cache/episode015/python'))
import edge_tts

PROBE = ROOT / 'node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe'

def stamp(value, separator='.'):
    ms = round(value * 1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}{separator}{ms%1000:03}'

async def main(episode, source_override=None, output='redesign'):
    relative = f'blog/episodes/{episode}/{output}'
    public = ROOT / 'public' / relative
    source = Path(source_override) if source_override else ROOT / 'video' / ('episode019' if episode == '019' else 'missing-episodes') / 'scenes.json'
    scenes_source = json.loads(source.read_text(encoding='utf-8-sig'))
    if episode != '019' and not source_override:
        scenes_source = scenes_source[episode]['scenes']
    speech = public / 'speech'
    speech.mkdir(parents=True, exist_ok=True)
    start = 0
    cues = []
    scenes = []
    for index, scene in enumerate(scenes_source):
        target = speech / f'scene-{index+1}.mp3'
        boundaries = target.with_suffix('.json')
        if not target.exists() or not boundaries.exists():
            pending = target.with_suffix('.partial')
            for attempt in range(4):
                words = []
                rate = '-8%' if int(episode) >= 22 else '+3%'
                voice = edge_tts.Communicate(scene['voice'], 'en-IN-PrabhatNeural', rate=rate, boundary='WordBoundary')
                try:
                    with pending.open('wb') as audio:
                        async for chunk in voice.stream():
                            if chunk['type'] == 'audio':
                                audio.write(chunk['data'])
                            elif chunk['type'] == 'WordBoundary':
                                words.append({'start':chunk['offset']/1e7,'end':(chunk['offset']+chunk['duration'])/1e7,'text':chunk['text']})
                    if not words:
                        raise edge_tts.exceptions.NoAudioReceived('No speech timing metadata received')
                    break
                except edge_tts.exceptions.NoAudioReceived:
                    pending.unlink(missing_ok=True)
                    if attempt == 3:
                        raise
                    await asyncio.sleep(2 ** attempt)
            pending.replace(target)
            boundaries.write_text(json.dumps(words, indent=2), encoding='utf-8')
        words = json.loads(boundaries.read_text(encoding='utf-8'))
        # The speech service omits punctuation from WordBoundary text. Restore it from
        # the exact spoken script, validating alignment rather than inventing timings.
        tokens = scene['voice'].split()
        normalize = lambda text: ''.join(c.lower() for c in text if c.isalnum())
        if len(tokens) != len(words) or any(normalize(t)!=normalize(w['text']) for t,w in zip(tokens,words)):
            raise RuntimeError(f'Scene {index+1}: inspect script/word alignment before rendering')
        words = [{**word,'text':token} for word,token in zip(words,tokens)]
        try:
            duration = float(subprocess.check_output([str(PROBE),'-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(target)], text=True,stderr=subprocess.PIPE).strip())
        except subprocess.CalledProcessError:
            import imageio_ffmpeg
            info = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-i',str(target),'-f','null','-'],capture_output=True,text=True,check=True).stderr
            match = re.search(r'Duration: (\d+):(\d+):([\d.]+)',info)
            if not match: raise RuntimeError('Audio duration could not be decoded')
            h,m,sec=map(float,match.groups());duration=h*3600+m*60+sec
        frames = max(round(scene['seconds']*30), math.ceil((duration+0.5)*30))
        group = []
        local_cues = []
        for word in words:
            if group and (len(' '.join(w['text'] for w in group))+len(word['text'])>58 or len(group)>=8 or group[-1]['text'].endswith(('.', '!', '?'))):
                local_cues.append({'start':group[0]['start'],'end':group[-1]['end'],'text':' '.join(w['text'] for w in group)})
                group = []
            group.append(word)
        if group: local_cues.append({'start':group[0]['start'],'end':group[-1]['end'],'text':' '.join(w['text'] for w in group)})
        for current, following in zip(local_cues, local_cues[1:]):
            current['end'] = min(current['end'], following['start'])
        for cue in local_cues: cues.append({**cue,'start':cue['start']+start/30,'end':cue['end']+start/30})
        scenes.append({**scene,'from':start,'frames':frames,'audio':f'{relative}/speech/scene-{index+1}.mp3','cues':local_cues})
        start += frames
        print(f'Scene {index+1}: {duration:.2f}s narration / {frames/30:.2f}s scene', flush=True)
    assert 45 <= start/30 <= 90, f'Video must be 45–90 seconds; actual {start/30:.2f}'
    timeline = {'fps':30,'durationInFrames':start,'voice':'en-IN-PrabhatNeural','scenes':scenes,'cues':cues}
    (public/'timeline.json').write_text(json.dumps(timeline,indent=2),encoding='utf-8')
    vtt = ['WEBVTT','']
    srt = []
    for i,cue in enumerate(cues):
        vtt += [f'{stamp(cue["start"])} --> {stamp(cue["end"])}',cue['text'],'']
        srt += [str(i+1),f'{stamp(cue["start"],",")} --> {stamp(cue["end"],",")}',cue['text'],'']
    (public/'captions.vtt').write_text('\n'.join(vtt),encoding='utf-8')
    (public/'captions.srt').write_text('\n'.join(srt),encoding='utf-8')
    print(f'Generated {start/30:.2f}s timeline and {len(cues)} speech-boundary caption cues.',flush=True)

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('episodes', nargs='*', default=['019'])
    parser.add_argument('--source')
    parser.add_argument('--output', default='redesign')
    args = parser.parse_args()
    for episode in args.episodes:
        asyncio.run(main(episode, args.source, args.output))
