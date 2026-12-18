import os, re, sys, json, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def read(p):
    with open(os.path.join(ROOT,p),encoding='utf-8') as f: return f.read()
shell = read('src/shell.html')
slides = []
for i in range(1,31):
    p=f'src/slides/s{i:02d}.html'
    if not os.path.exists(os.path.join(ROOT,p)):
        sys.exit(f'Missing {p}')
    slides.append(read(p).strip())
map_svg = read('src/partials/map.svg').strip()
plan_svg = read('src/partials/plan.svg').strip()
for idx, s in enumerate(slides):
    if '<!-- MAP_SVG -->' in s:
        s = s.replace('<!-- MAP_SVG -->', map_svg)
    if '<!-- PLAN_SVG -->' in s:
        s = s.replace('<!-- PLAN_SVG -->', plan_svg)
    slides[idx] = s
# apply placeholders
html = '\n\n'.join(slides)
html = shell.replace('<!-- SLIDES -->', html)
with open(os.path.join(ROOT,'index.html'),'w',encoding='utf-8') as f:
    f.write(html)
# quick validation
count = len(re.findall(r'<section class="slide', html))
missing = []
for m in re.finditer(r'(?:src|data-thumb)="(assets/images/[^"#?]+)"', html):
    fn=m.group(1)
    if not os.path.exists(os.path.join(ROOT,fn)):
        missing.append(fn)
dups = sorted(set([x for x in missing]))
print(f'slides={count}, images_missing={len(dups)}')
for x in dups: print('  MISSING',x)
# check 30 tabs data? not
audio = re.findall(r'аудио', html, re.I)
print('words chars',len(html))
