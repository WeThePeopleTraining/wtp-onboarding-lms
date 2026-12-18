import re,os
s=open('/mnt/project-files/brand-kit/monogram/wtp-monogram-gold.svg').read()
vb=re.search(r'viewBox="([^"]+)"',s).group(1)
d=re.search(r' d="([^"]+)"',s).group(1)
subs=['M'+x for x in d.split('M') if x.strip()]
layers=[('flourish-left',[1]),('flourish-center',[2]),('flourish-tail',[0]),('letter-w',[5]),('letter-t',[3]),('letter-P',[4,6,7])]
cols={'gold':'#C6A15B','navy':'#13243A','cream':'#F7F5F0','white':'#FFFFFF','black':'#000000'}
bgs={'on-navy':('#13243A','#C6A15B'),'on-ink':('#081525','#C6A15B'),'on-cream':('#F7F5F0','#13243A'),'on-white':('#FFFFFF','#13243A')}
x,y,w,h=map(float,vb.split())
out='/mnt/project-files/brand-kit/logos/monogram/'
os.makedirs(out+'svg',exist_ok=True); os.makedirs(out+'png',exist_ok=True)
def svg(fill,bg=None):
    g=''
    if bg:
        p=0.18*w
        g+=f'<g id="background" inkscape:groupmode="layer" inkscape:label="background"><rect x="{x-p}" y="{y-p}" width="{w+2*p}" height="{h+2*p}" fill="{bg}"/></g>'
    g+='<g id="monogram" inkscape:groupmode="layer" inkscape:label="monogram">'
    for name,idx in layers:
        g+=f'<g id="{name}" inkscape:label="{name}"><path fill="{fill}" fill-rule="evenodd" d="{"".join(subs[i] for i in idx)}"/></g>'
    g+='</g>'
    v=vb if not bg else f'{x-0.18*w} {y-0.18*w} {w*1.36} {h+0.36*w}'
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="{v}"><title>We The People Advisor Group monogram</title>{g}</svg>'
for n,c in cols.items(): open(out+f'svg/wtp-monogram-{n}.svg','w').write(svg(c))
for n,(b,c) in bgs.items(): open(out+f'svg/wtp-monogram-{n}.svg','w').write(svg(c,b))
print(sorted(os.listdir(out+'svg')))
