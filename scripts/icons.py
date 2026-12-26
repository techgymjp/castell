#!/usr/bin/env python3
"""アイコンの元絵（SVG）を書き出す。使い方: python3 scripts/icons.py → resources/icon-*.svg。画像への変換は scripts/icons.cjs"""
import math, os
here = os.path.join(os.path.dirname(__file__), '..', 'resources')
P, INK, SKIN, SHIRT = '#5a2f4f', '#43222f', '#f0b98f', '#fff6e4'
rays = ''.join(f'<path d="M216 236L{216+500*math.cos(a-.13):.0f} {236+500*math.sin(a-.13):.0f}L{216+500*math.cos(a+.13):.0f} {236+500*math.sin(a+.13):.0f}z"/>' for a in [i*math.pi/6+.26 for i in range(12)])
back = f'<defs><radialGradient id="g" cx=".5" cy=".5" r=".72"><stop offset="0" stop-color="#ffcf4a"/><stop offset="1" stop-color="#f08a2c"/></radialGradient></defs><rect width="432" height="432" fill="url(#g)"/><g fill="#fff" opacity=".2">{rays}</g>'

def mate(x, shirt, skin, hair, flip):
    return f'''<g transform="translate({x} 0) scale({flip} 1)"><path d="M-52 440v-70c0-30 22-44 52-44s52 14 52 44v70z" fill="{shirt}" stroke="{INK}" stroke-width="8"/>
<circle cy="296" r="35" fill="{skin}" stroke="{INK}" stroke-width="8"/><path d="M-35 292c-2-28 16-39 35-39s37 11 35 39c-14-14-56-14-70 0z" fill="{hair}" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
<circle cx="-11" cy="302" r="4.500" fill="{INK}"/><circle cx="13" cy="302" r="4.500" fill="{INK}"/><path d="M-8 313q9 8 18 0" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/></g>'''.replace('4.500', '4.5')

climber = f'''<g stroke="{INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">
<path d="M176 266h80l10 130h-34l-16-84-16 84h-34z" fill="#3b6b7a"/>
<path d="M166 254c-4-40 14-62 50-62s54 22 50 62z" fill="{SHIRT}"/>
<path d="M170 246h92l2 26h-96z" fill="#c43d38"/></g>
<path d="M248 214L284 122" stroke="{INK}" stroke-width="42" stroke-linecap="round"/><path d="M184 214L152 252" stroke="{INK}" stroke-width="40" stroke-linecap="round"/>
<path d="M285 119L290 106" stroke="{INK}" stroke-width="42" stroke-linecap="round"/>
<path d="M284 122L291 104" stroke="{SKIN}" stroke-width="27" stroke-linecap="round"/><path d="M246 216L280 132" stroke="{SHIRT}" stroke-width="27" stroke-linecap="round"/>
<path d="M160 243L153 251" stroke="{SKIN}" stroke-width="25" stroke-linecap="round"/><path d="M186 212L166 236" stroke="{SHIRT}" stroke-width="25" stroke-linecap="round"/>
<circle cx="212" cy="158" r="43" fill="{SKIN}" stroke="{INK}" stroke-width="8"/>
<path d="M166 156c-3-36 20-54 46-54s49 18 46 54c-20-13-72-13-92 0z" fill="#ffb91f" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/><path d="M203 104h18v40h-18z" fill="#fff"/>
<circle cx="197" cy="165" r="5" fill="{INK}"/><circle cx="227" cy="165" r="5" fill="{INK}"/><path d="M196 177h32c-1 13-8 18-16 18s-15-5-16-18z" fill="#fff" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'''
front = mate(142, '#2f6f9f', '#c98a62', '#24384f', 1) + mate(290, '#d2573a', '#8a5a3c', '#2c1e1a', -1) + climber
def svg(name, body, box='0 0 432 432'):
    with open(os.path.join(here, name), 'w') as f: f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}">{body}</svg>\n')
svg('icon-background.svg', back); svg('icon-foreground.svg', f'<g transform="translate(17 27) scale(.9)">{front}</g>')  # 丸く切り抜かれても収まる大きさ
svg('icon-only.svg', back + front, '44 44 344 344')  # ストア・古い端末用：まわりを切りつめて、絵を大きく見せる
svg('../icon.svg', f'<clipPath id="r"><rect x="44" y="44" width="344" height="344" rx="78"/></clipPath><g clip-path="url(#r)">{back + front}</g>', '44 44 344 344')  # Web 版のタブの絵
