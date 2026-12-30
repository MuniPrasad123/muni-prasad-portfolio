"""Episode 020: preserve the shared design and show distinct execution actors."""
import json
from render import ROOT, BG, GOLD, TEAL, RED, WHITE, Image, ImageDraw
from render import card, encode, label, packet, person, wrapped

PUBLIC = ROOT / 'public/blog/episodes/020/enhanced'


def frame(timeline, number):
    scene = next(scene for scene in timeline['scenes'] if scene['from'] <= number < scene['from']+scene['frames'])
    seconds = (number-scene['from'])/30
    incident = scene['time']
    image = Image.new('RGB',(540,960),BG)
    draw = ImageDraw.Draw(image)
    label(draw,24,22,'ARCHITECTURE IN MOTION  /  020',18,GOLD,True)
    wrapped(draw,24,63,scene['title'],35,490,bold=True)
    person(draw,72,205,seconds,'#337c82',incident<7)
    label(draw,42,315,'Neha',20,WHITE,True)
    wrapped(draw,155,184,'Gateway takes 6s. Java deadline is 2s.',26,345,GOLD,True)
    label(draw,155,280,f'Illustrative time: t={incident:g}s',23,TEAL)
    label(draw,184,355,'Traditional',20,RED,True)
    label(draw,357,355,'Improved',20,TEAL,True)
    expired = incident>=2
    verified = incident>=7
    rows = [
        ('Calling thread', 'Failure shown' if expired else 'Submit work',
         'Confirmed' if verified else '202 Pending' if expired else 'Submit work', GOLD),
        ('Executor worker', 'HTTP returns' if verified else 'HTTP wait',
         'HTTP returns' if verified else 'HTTP wait', '#9abdec'),
        ('Response future', 'TimeoutException' if expired else 'Incomplete',
         'TimeoutException' if expired else 'Incomplete', '#d3aae8'),
        ('Gateway', 'SUCCEEDED' if verified else 'Processing',
         'SUCCEEDED' if verified else 'Processing', TEAL),
        ('Database', 'FAILED' if expired else 'No attempt',
         'SUCCEEDED' if verified else 'UNKNOWN' if expired else 'PENDING saved', '#a2d4a6'),
    ]
    for index,(actor,before,after,color) in enumerate(rows):
        y=389+index*55
        card(draw,(22,y,518,y+51),border=color)
        label(draw,32,y+15,actor,17,color,True)
        wrapped(draw,181,y+10,before,16,160,WHITE)
        wrapped(draw,357,y+10,after,16,151,WHITE)
    draw.line((30,692,485,692),fill='#41657e',width=2)
    for second in (0,2,6,7):
        position = 30 + (second/7) * 455
        draw.ellipse((position-4,688,position+4,696),fill=TEAL if incident>=second else '#41657e')
        label(draw,position-8,703,f'{second}s',16)
    marker = 30 + (incident/7) * 455
    draw.ellipse((marker-6,686,marker+6,698),fill=TEAL)
    packet(draw,(180,487),(500,487),seconds,TEAL)
    card(draw,(20,749,520,899),'#081019','#4a687f')
    cue=next((cue for cue in scene['cues'] if cue['start']<=seconds<cue['end']),None)
    if cue:
        wrapped(draw,37,769,cue['text'],28,465)
    label(draw,24,921,'muniprasad.in/blog',17,GOLD)
    label(draw,296,921,'Illustrative timeline',16,'#bad3e5')
    return image


if __name__ == '__main__':
    timeline=json.loads((PUBLIC/'timeline.json').read_text(encoding='utf-8'))
    encode(PUBLIC,timeline,lambda number:frame(timeline,number))
    frame(timeline,45).save(PUBLIC/'poster.png')
