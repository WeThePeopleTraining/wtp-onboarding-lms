# Inlines seed.js into app.html and writes ../index.html (the page GitHub Pages serves)
import os
d=os.path.dirname(os.path.abspath(__file__))
s=open(os.path.join(d,'app.html')).read(); seed=open(os.path.join(d,'seed.js')).read()
open(os.path.join(d,'..','index.html'),'w').write(s.replace('/*SEED*/', seed.replace('</','<\\/')))
