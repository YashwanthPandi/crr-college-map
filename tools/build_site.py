"""Copies both maps into site/ for the website and adds the site menu. The Windows app keeps its own tabs."""
from pathlib import Path
root = Path(__file__).resolve().parent.parent
PLACE = '''const place=()=>{const w=stage.clientWidth,h=stage.clientHeight,put=[],hit=(r,me)=>put.some(o=>o!==me&&r[0]<o.r[2]-4&&r[2]>o.r[0]+4&&r[1]<o.r[3]-4&&r[3]>o.r[1]+4);
 // every number first, then its name wherever there is room beside it
 [...tags.values()].sort((a,b)=>b.p-a.p).forEach(t=>{const m=M(t.b.c),nm=t.k.querySelector('.nm');v3.set(m[0],tall(t.b),-m[1]).project(cam);const x=(v3.x+1)/2*w,y=(1-v3.y)/2*h;t.nm=nm;t.s??=nm?t.w-nm.offsetWidth+3:t.w;t.r=[x-t.s/2,y-t.h/2,x+t.s/2,y+t.h/2];const hide=v3.z>1||x<0||y<0||x>w||y>h||hit(t.r,t);t.k.style.visibility=hide?'hidden':'visible';if(!hide){put.push(t);t.k.style.transform=`translate(${t.r[0].toFixed(1)}px,${t.r[1].toFixed(1)}px)`}});
 put.forEach(t=>{if(!t.nm)return;const r=[t.r[0],t.r[1],t.r[0]+t.w,t.r[3]],ok=t.p===3||!t.k.classList.contains('no')&&!hit(r,t);t.nm.style.visibility=ok?'inherit':'hidden';if(ok)t.r=r})};'''
LINKS = [('./', 'Home'), ('map.html', 'College map'), ('make.html', 'Make your own map'), ('campus-map-poster.pdf', 'Poster (PDF)'), ('./#download', 'Windows app')]
CSS = '''<style>
#site{grid-column:1/-1;display:flex;gap:4px;overflow-x:auto;background:#1f4a24;padding:6px max(1.2vw,10px) 0}
#site a{flex:none;color:#fff;text-decoration:none;font:600 16px/1.2 Mukta,system-ui,sans-serif;padding:11px 15px;border-radius:8px 8px 0 0}
#site a:hover{background:#ffffff2b}#site a[aria-current]{background:#2f6b34}#site a:focus-visible{outline:3px solid #ffd92e;outline-offset:-3px}
%s</style>'''
GRID = 'html>body{grid-template-rows:auto auto minmax(0,1fr)}@media(max-width:820px){html>body{grid-template-rows:auto auto auto 68vh auto}}'

def once(s, a, b):
    assert s.count(a) == 1, (a[:60], s.count(a))
    return s.replace(a, b)

def page(name):
    s = (root / 'app' / name).read_text(encoding='utf-8')
    nav = '<nav id="site" aria-label="Site">' + ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == name else ""}>{t}</a>' for h, t in LINKS) + '</nav>'
    s = once(s, '</head><body>', '</head><body>\n' + CSS % (GRID if name == 'make.html' else '') + nav)
    s = s.replace('<title>', '<link rel="icon" href="icon.png"><title>', 1)
    if name == 'map.html':
        s = s.replace('Changes are saved in this app', 'Changes are saved in this browser')
        s = once(s, '<button id="ad" aria-pressed="false">', '<button id="names" type="button">List of names</button><button id="ad" aria-pressed="false">')
        i = s.index('const place=()=>{const w=stage.clientWidth')
        s = s[:i] + PLACE + s[s.index('\n', i):]
        # after the map has started: names on where there is room, and a button that goes to the key
        end = s.rindex('</body>')
        s = s[:end] + '''<script>{const g=i=>document.getElementById(i);g('names').onclick=()=>g('key').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});if(innerWidth>900&&!g('stage').hidden)g('nv').click()}</script>''' + s[end:]
    (root / 'site' / name).write_text(s, encoding='utf-8')

for n in ('map.html', 'make.html'):
    page(n)
