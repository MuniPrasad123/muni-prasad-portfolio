"""Attach a rendered, validated lesson to its existing article."""

import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
CONFIG = json.loads((ROOT / 'video/missing-episodes/scenes.json').read_text(encoding='utf-8-sig'))


def attach(episode):
    prefix = f'/blog/episodes/{episode}/redesign'
    public = ROOT / 'public' / prefix.lstrip('/')
    verified = ROOT / f'.cache/episode019/review-{episode}/media-qa.json'
    for name in ('lesson.mp4', 'poster.png', 'captions.vtt', 'highlights.gif'):
        assert (public / name).stat().st_size > 0, name
    assert verified.stat().st_mtime >= (public / 'lesson.mp4').stat().st_mtime
    timeline = json.loads((public / 'timeline.json').read_text(encoding='utf-8'))
    article, = (ROOT / f'content/lessons/episode-{episode}').glob('*.md')
    _, original, body = article.read_text(encoding='utf-8').split('---', 2)
    preceding = [line for line in original.strip().splitlines() if not line.startswith(('video', 'updated:'))]
    metadata = '\n'.join(preceding).replace(' · narrated video pending', '').replace('; no rendered MP4 supplied', '')
    chapters = [{'time': round(scene['from'] / timeline['fps'], 3), 'label': scene['title']} for scene in timeline['scenes']]
    fields = {
        'updated': '2026-12-18', 'video': prefix + '/lesson.mp4', 'videoPoster': prefix + '/poster.png',
        'videoCaptions': prefix + '/captions.vtt', 'videoCaption': 'Character animation with synthetic Indian male English narration.',
        'videoSummary': CONFIG[episode]['summary'], 'videoChapters': chapters,
    }
    scenario = CONFIG[episode]['scenario']
    practice = (
        f'[Watch the walkthrough](#lesson-video), then [open the lab](#interactive-lab) and choose **{scenario}** '
        f'to replay the same incident. You can also [open the full animated infographic]({prefix}/highlights.gif).'
    )
    old = 'Use Auto-play in the interactive lab to follow the failure and recovery, or advance one event at a time. A narrated video is not available for this episode.'
    if old in body:
        body = body.replace(old, practice)
    elif practice not in body:
        body = body.replace('## 5. Follow the nine-step journey\n', '## 5. Follow the nine-step journey\n\n'+practice+'\n', 1)
    media = '\n'.join(f'{key}: {json.dumps(value, ensure_ascii=False)}' for key, value in fields.items())
    article.write_text(f'---\n{metadata}\n{media}\n---{body}', encoding='utf-8')


if __name__ == '__main__':
    for requested_episode in sys.argv[1:]:
        attach(requested_episode)
