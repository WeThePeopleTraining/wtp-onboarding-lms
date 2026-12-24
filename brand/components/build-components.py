from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
C=lambda h:RGBColor.from_string(h.strip('#'))
INK,NAVY,GOLD,DGOLD,BURG,SLATE,MIST,CREAM,WHITE='081525','13243A','C6A15B','92713B','8B2834','526174','A8B6C5','F7F5F0','FFFFFF'
prs=Presentation(); prs.slide_width=Inches(13.333); prs.slide_height=Inches(7.5)
blank=prs.slide_layouts[6]
def page(bg):
    s=prs.slides.add_slide(blank); f=s.background.fill; f.solid(); f.fore_color.rgb=C(bg); return s
def box(sh,x,y,w,h,fill=None,line=None,lw=1,shape=MSO_SHAPE.RECTANGLE):
    b=sh.shapes.add_shape(shape,Inches(x),Inches(y),Inches(w),Inches(h))
    if fill: b.fill.solid(); b.fill.fore_color.rgb=C(fill)
    else: b.fill.background()
    if line: b.line.color.rgb=C(line); b.line.width=Pt(lw)
    else: b.line.fill.background()
    b.shadow.inherit=False
    return b
def text(sh,x,y,w,h,runs,size,font='Inter',align=PP_ALIGN.LEFT,anchor=MSO_ANCHOR.TOP,spacing=None):
    t=sh.shapes.add_textbox(Inches(x),Inches(y),Inches(w),Inches(h)); tf=t.text_frame; tf.word_wrap=True
    tf.margin_left=tf.margin_right=tf.margin_top=tf.margin_bottom=0; tf.vertical_anchor=anchor
    p=tf.paragraphs[0]; p.alignment=align
    for r in runs:
        if r=='\n': p=tf.add_paragraph(); p.alignment=align; continue
        txt,col=r[0],r[1]; o=r[2] if len(r)>2 else {}
        run=p.add_run(); run.text=txt; f=run.font; f.size=Pt(o.get('size',size)); f.name=o.get('font',font); f.color.rgb=C(col)
        f.bold=o.get('bold',False); f.italic=o.get('italic',False)
        if spacing:
            rPr=run._r.get_or_add_rPr(); rPr.set('spc',str(spacing))
    return t
def group(s,shapes):
    g=s.shapes.add_group_shape(shapes); return g
# 1 Buttons (on navy)
s=page(NAVY)
text(s,0.8,0.5,10,0.5,[('COMPONENT · BUTTONS',GOLD,{'bold':True})],12,spacing=300)
b1=box(s,0.8,1.5,3.6,0.75,fill=GOLD); t1=text(s,0.8,1.5,3.6,0.75,[('Find Your Next Mission  ↗',INK,{'bold':True})],15,align=PP_ALIGN.CENTER,anchor=MSO_ANCHOR.MIDDLE)
group(s,[b1,t1])
b2=box(s,4.8,1.5,3.6,0.75,line=WHITE,lw=1.25); t2=text(s,4.8,1.5,3.6,0.75,[('Explore the Ecosystem  ↓',WHITE,{'bold':True})],15,align=PP_ALIGN.CENTER,anchor=MSO_ANCHOR.MIDDLE)
group(s,[b2,t2])
b3=box(s,8.8,1.5,3.6,0.75,line=WHITE,lw=1.25); t3=text(s,8.8,1.5,3.6,0.75,[('Request a discovery call  ↗',WHITE,{'bold':True})],15,align=PP_ALIGN.CENTER,anchor=MSO_ANCHOR.MIDDLE)
group(s,[b3,t3])
# light-bg buttons
bg=box(s,0.8,3.3,11.6,3.2,fill=CREAM)
b4=box(s,1.3,4.4,3.6,0.75,fill=NAVY); t4=text(s,1.3,4.4,3.6,0.75,[('Get Started  ↗',WHITE,{'bold':True})],15,align=PP_ALIGN.CENTER,anchor=MSO_ANCHOR.MIDDLE)
group(s,[b4,t4])
t5=text(s,5.6,4.55,4,0.5,[('Plan my transition  →',BURG,{'bold':True})],15)
# 2 Pathway card (on cream)
s=page(CREAM)
text(s,0.8,0.5,10,0.5,[('COMPONENT · PATHWAY CARD',DGOLD,{'bold':True})],12,spacing=300)
card=box(s,0.8,1.3,4.6,5.4,fill=WHITE,line='DEDFDC',lw=0.75)
rule=box(s,1.3,1.8,1.6,0.03,fill=GOLD)
tag=text(s,1.3,2.0,3.8,0.4,[('01 / TRANSITION',DGOLD,{'font':'Georgia'})],14,spacing=150)
h=text(s,1.3,2.6,3.8,1.2,[("I'm transitioning from the military.",NAVY,{'font':'Georgia'})],24)
bd=text(s,1.3,3.9,3.8,1.4,[('Prepare for civilian life, explore career options, and learn about transition and SkillBridge resources.',SLATE)],13)
ln=text(s,1.3,5.9,3.8,0.4,[('Plan my transition  →',BURG,{'bold':True})],13)
group(s,[card,rule,tag,h,bd,ln])
# 3 Stat block + section header
s=page(WHITE)
text(s,0.8,0.5,10,0.5,[('COMPONENT · SECTION HEADER AND STATS',DGOLD,{'bold':True})],12,spacing=300)
er=box(s,0.8,1.45,0.6,0.025,fill=DGOLD); et=text(s,1.55,1.3,6,0.35,[('FIND YOUR PLACE',DGOLD,{'bold':True})],12,spacing=300)
hd=text(s,0.8,1.8,8,1.6,[('One community.',NAVY,{'font':'Georgia'}),'\n',('Multiple paths ',NAVY,{'font':'Georgia'}),('forward.',DGOLD,{'font':'Georgia','italic':True})],44)
sb=text(s,0.8,3.5,8,0.5,[('Wherever you are in your journey, start with the pathway that matters most to you.',SLATE)],14)
group(s,[er,et,hd,sb])
for i,(n,l) in enumerate([('5','PHASES TO SEPARATE READY'),('3','TRACKS: 90, 120, 180 DAYS'),('25','LESSONS IN 5 MODULES')]):
    x=0.8+i*4
    r=box(s,x,4.7,0.03,1.6,fill=GOLD); nn=text(s,x+0.3,4.6,3,1.0,[(n,NAVY,{'font':'Georgia'})],54); ll=text(s,x+0.3,5.75,3.4,0.4,[(l,SLATE,{'bold':True})],11,spacing=200)
    group(s,[r,nn,ll])
# 4 Quote card (navy)
s=page(INK)
text(s,0.8,0.5,10,0.5,[('COMPONENT · QUOTE CARD',GOLD,{'bold':True})],12,spacing=300)
qc=box(s,0.8,1.3,11.7,5.4,fill=NAVY)
qm=text(s,1.5,1.5,2,1.6,[('\u201c',GOLD,{'font':'Georgia'})],120)
qt=text(s,1.5,3.0,10.3,2.0,[('The uniform changes. The mission ',WHITE,{'font':'Georgia'}),('continues.',GOLD,{'font':'Georgia','italic':True})],38)
qr=box(s,1.5,5.55,0.6,0.025,fill=GOLD); qa=text(s,2.25,5.4,8,0.35,[('WE THE PEOPLE, VETERAN ADVISOR GROUP',MIST,{'bold':True})],12,spacing=300)
group(s,[qc,qm,qt,qr,qa])
# 5 CTA banner
s=page(WHITE)
text(s,0.8,0.5,10,0.5,[('COMPONENT · CTA BANNER',DGOLD,{'bold':True})],12,spacing=300)
cb=box(s,0.8,1.3,11.7,3.2,fill=NAVY)
ce=text(s,1.4,1.75,8,0.35,[('FOR THOSE WHO SERVED. FOR WHAT COMES NEXT.',GOLD,{'bold':True})],12,spacing=300)
ch=text(s,1.4,2.2,7.2,1.5,[('Your service was just the ',WHITE,{'font':'Georgia'}),('beginning.',GOLD,{'font':'Georgia','italic':True})],36)
cbb=box(s,8.9,2.5,3.0,0.7,fill=GOLD); cbt=text(s,8.9,2.5,3.0,0.7,[('Get Started  ↗',INK,{'bold':True})],15,align=PP_ALIGN.CENTER,anchor=MSO_ANCHOR.MIDDLE)
group(s,[cb,ce,ch,cbb,cbt])
# 6 Team card
s=page(CREAM)
text(s,0.8,0.5,10,0.5,[('COMPONENT · TEAM CARD',DGOLD,{'bold':True})],12,spacing=300)
tc=box(s,0.8,1.3,4.0,5.4,fill=WHITE,line='DEDFDC',lw=0.75)
av=box(s,2.05,1.8,1.5,1.5,fill=NAVY,shape=MSO_SHAPE.OVAL); ai=text(s,2.05,1.8,1.5,1.5,[('WTP',GOLD,{'font':'Georgia'})],34,align=PP_ALIGN.CENTER,anchor=MSO_ANCHOR.MIDDLE)
tn=text(s,1.1,3.6,3.4,0.6,[('Full Name',NAVY,{'font':'Georgia'})],24,align=PP_ALIGN.CENTER)
tb=text(s,1.1,4.25,3.4,0.4,[('U.S. BRANCH VETERAN',DGOLD,{'bold':True})],11,align=PP_ALIGN.CENTER,spacing=250)
tr=box(s,2.45,4.85,0.7,0.025,fill=GOLD)
tx=text(s,1.2,5.1,3.2,1.2,[('Role at We The People, Veteran Advisor Group and a one-line focus.',SLATE)],12,align=PP_ALIGN.CENTER)
group(s,[tc,av,ai,tn,tb,tr,tx])
prs.save('/mnt/project-files/brand-kit/components/wtp-brand-components.pptx')
