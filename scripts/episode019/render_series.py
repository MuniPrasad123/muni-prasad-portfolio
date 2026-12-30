"""Render the missing lesson videos with a shared animation style."""

import json
import math
import sys

from render import BG, GOLD, RED, ROOT, TEAL, WHITE, Image, ImageDraw
from render import card, encode, label, packet, person, wrapped

CUSTOMER_NAMES = json.loads((ROOT / 'video/customer-names.json').read_text(encoding='utf-8-sig'))


def database(draw, x, y, color, time):
    glow = 3 + round(2 * math.sin(time * 3))
    draw.rounded_rectangle((x-50, y-35, x+50, y+45), 18, fill='#1e4157', outline=color, width=glow)
    draw.ellipse((x-50, y-46, x+50, y-9), fill='#244f66', outline=color, width=2)
    for eye in (x-16, x+16):
        draw.ellipse((eye-3, y+6, eye+3, y+12), fill=color)
    draw.arc((x-14, y+11, x+14, y+31), 12, 168, fill=color, width=3)


def envelope(draw, x, y, color):
    card(draw, (x-42, y-28, x+42, y+28), '#23475a', color)
    draw.line((x-36, y-19, x, y+3, x+36, y-19), fill=color, width=3)
    draw.line((x-36, y+20, x-13, y+2), fill=color, width=2)
    draw.line((x+36, y+20, x+13, y+2), fill=color, width=2)


def title_frame(episode, title, progress):
    image = Image.new('RGB', (540, 960), BG)
    draw = ImageDraw.Draw(image)
    label(draw, 25, 24, f'ARCHITECTURE IN MOTION  /  {episode}', 18, GOLD, True)
    wrapped(draw, 25, 64, title, 40, 494, bold=True)
    draw.line((25, 172, 515, 172), fill='#304e66', width=3)
    draw.line((25, 172, 25 + 490 * progress, 172), fill=TEAL, width=3)
    label(draw, 25, 921, 'muniprasad.in/blog', 17, GOLD)
    label(draw, 316, 921, 'Illustrative incident', 17, '#bad3e5')
    return image, draw


def customer(draw, episode, scene, time, resolved):
    shade = TEAL if resolved else RED
    x = 112 - round(30 * math.exp(-time * 3))
    name, heading = {
        '024': ('Ravi', 'YOUR TRANSFER'),
        '026': ('Meera', 'YOUR APPOINTMENT'),
    }.get(episode, ('Asha', 'YOUR ORDER'))
    name = CUSTOMER_NAMES.get(episode, name)
    person(draw, x, 335, time, '#337c82', not resolved)
    label(draw, x-29, 454, name, 24, WHITE, True)
    card(draw, (223, 236, 510, 506), '#183849', shade)
    label(draw, 247, 260, heading, 19, GOLD, True)
    card(draw, (244, 311, 488, 382), '#0b1729', shade)
    wrapped(draw, 256, 328, scene['left'], 23, 221, shade, True)
    wrapped(draw, 247, 410, scene['right'], 25, 214)
    packet(draw, (x+50, 394), (221, 394), time, shade)
    card(draw, (25, 571, 515, 675), border=shade)
    wrapped(draw, 45, 604, scene['status'], 28, 451, shade, True)


def architecture(draw, episode, scene, time):
    kind = scene['kind']
    paused_or_rejected = kind == 'repair' and episode in ('014', '021')
    accent = RED if paused_or_rejected else TEAL
    origin_x = 132 - round(20 * math.exp(-time * 3))
    target_x = 408 + round(20 * math.exp(-time * 3))
    person(draw, origin_x, 279, time, '#37668d')
    if kind == 'analogy':
        person(draw, target_x, 279, time+.6, '#6b5688', True)
        envelope(draw, origin_x, 442, GOLD)
        envelope(draw, target_x, 442, RED)
    else:
        database(draw, target_x, 325, accent, time)
        envelope(draw, origin_x, 440, GOLD)
    packet(draw, (origin_x+46, 439), (target_x-50, 439), time, accent)
    if paused_or_rejected:
        draw.line((target_x-47, 419, target_x-47, 462), fill=RED, width=5)
    for x, status, border in [(25, scene['left'], GOLD), (271, scene['right'], accent)]:
        card(draw, (x, 499, x+244, 595), border=border)
        wrapped(draw, x+15, 520, status, 23, 212, border, True)
    card(draw, (25, 620, 515, 716))
    wrapped(draw, 42, 640, scene['status'], 24, 453, WHITE, True)


def frame(episode, timeline, number):
    scene = next(part for part in timeline['scenes'] if part['from'] <= number < part['from']+part['frames'])
    time = (number - scene['from']) / timeline['fps']
    image, draw = title_frame(episode, scene['title'], number / timeline['durationInFrames'])
    if scene['kind'] in ('customer', 'result'):
        customer(draw, episode, scene, time, scene['kind'] == 'result')
    else:
        architecture(draw, episode, scene, time)
    card(draw, (20, 750, 520, 899), '#081019', '#4a687f')
    cue = next((cue for cue in scene['cues'] if cue['start'] <= time < cue['end']), None)
    if cue:
        wrapped(draw, 38, 773, cue['text'], 29, 463)
    return image


def infographic(episode, timeline, output):
    frames = []
    for active in range(len(timeline['scenes'])):
        image, draw = title_frame(episode, 'From incident to recovery', (active+1)/len(timeline['scenes']))
        for index, scene in enumerate(timeline['scenes']):
            y = 204 + index * 140
            accent = GOLD if active == index else '#41657e'
            card(draw, (25, y, 515, y+110), border=accent)
            wrapped(draw, 43, y+13, scene['title'], 22, 445, GOLD if active == index else WHITE, True)
            wrapped(draw, 43, y+68, scene['status'], 19, 445)
        frames.append(image)
    frames[0].save(output, save_all=True, append_images=frames[1:], duration=1500, loop=0)


def main(episode):
    public = ROOT / f'public/blog/episodes/{episode}/redesign'
    timeline = json.loads((public / 'timeline.json').read_text(encoding='utf-8'))
    encode(public, timeline, lambda number: frame(episode, timeline, number))
    frame(episode, timeline, 45).save(public / 'poster.png')
    infographic(episode, timeline, public / 'highlights.gif')
    print(f'Episode {episode}: video, poster and full-canvas animation rendered.', flush=True)


if __name__ == '__main__':
    for requested_episode in sys.argv[1:]:
        main(requested_episode)
