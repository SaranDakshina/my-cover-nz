# Draws the kaka mascot, banner scene and logo. Run: python3 tools/brand.py
# One set of shapes makes the SVGs, the React avatar and the Lottie banner.
import json, math, os, re
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
BR,DK,DK2,PALE,OR,RED,RD2,SL,SL2,SL3,INK,W='#8C6A45','#5C4430','#6B5038','#E4E0D6','#E58A2B','#C23F2C','#DD6B45','#46525F','#2E3944','#6C7986','#1D2935','#FFFFFF'
NAVY,BLUE,LB,GREEN,AMB='#0B2A4A','#1257C7','#D5E4FA','#12693F','#F2A91C'
p=lambda d,c:('p',d,c); s=lambda d,c,w:('s',d,c,w); e=lambda x,y,rx,ry,c:('e',x,y,rx,ry,c)
# --- body
TAIL=[p('M126 366 C96 388 74 402 50 410 L92 420 C124 416 146 402 156 388 Z','#4A3625')]
FEET=[s('M164 396 L148 411 M164 396 L165 414 M164 396 L181 411 M216 396 L199 411 M216 396 L215 414 M216 396 L232 411',SL,8)]
scale=lambda x,y:f'M{x-15} {y} C{x-10} {y+15} {x+10} {y+15} {x+15} {y}'
BODY=[p('M190 150 C120 150 96 230 98 300 C100 365 140 402 190 402 C240 402 280 365 282 300 C284 230 260 150 190 150 Z',BR),
 s(' '.join(scale(x,y) for y,xs in((226,(150,190,230)),(250,(130,170,210,250)),(274,(150,190,230))) for x in xs),DK2,4.5),
 p('M190 402 C240 402 275 368 281 314 C256 296 222 298 190 318 C158 298 124 296 99 314 C105 368 140 402 190 402 Z',RED),
 s(' '.join(scale(x,y) for y,xs in((338,(150,190,230)),(362,(170,210))) for x in xs),'#A33222',4.5)]
FOLD=[p('M116 196 C76 226 62 298 82 362 C94 370 114 352 122 328 C136 288 134 236 116 196 Z',DK),s('M92 262 C96 284 96 312 90 338 M108 256 C114 280 112 306 106 326',DK2,5)]
HEAD=[e(190,128,83,76,BR),
 p('M108 118 C110 74 146 50 176 50 L172 36 C182 40 188 46 191 50 L200 34 C206 40 207 46 206 51 C240 54 270 78 272 118 C252 98 222 94 190 106 C158 94 128 98 108 118 Z',PALE),
 e(124,164,19,14,OR),e(256,164,19,14,OR)]
LOWER=[p('M170 176 C172 202 208 202 210 176 Z',SL2)]
BEAK=[p('M190 116 C212 116 222 132 219 156 C216 180 201 192 190 210 C179 192 164 180 161 156 C158 132 168 116 190 116 Z',SL),
 p('M181 124 C172 132 170 150 174 164 C176 170 181 170 181 164 C180 150 181 138 186 128 Z',SL3),e(181,126,3,3,SL2),e(199,126,3,3,SL2)]
eye=lambda x:[e(x,130,21,21,W),e(x,131,14.5,14.5,INK),e(x+5,125,5,5,W)]
LID=lambda x:[e(x,130,22,22,BR),s(f'M{x-15} 133 C{x-8} 141 {x+8} 141 {x+15} 133',INK,4)]
# --- the covering wing
def bez(t,P=((248,208),(330,118),(476,74),(642,122))):
    u=1-t; return [u**3*P[0][i]+3*u*u*t*P[1][i]+3*u*t*t*P[2][i]+t**3*P[3][i] for i in(0,1)]
def feather(x,y,L,w,a):
    r=math.radians(a); T=lambda u,v:f'{x+u*math.cos(r)-v*math.sin(r):.1f} {y+u*math.sin(r)+v*math.cos(r):.1f}'
    return f'M{T(0,-w*.6)} C{T(L*.45,-w)} {T(L*.96,-w)} {T(L,0)} C{T(L*.96,w)} {T(L*.45,w)} {T(0,w*.6)} Z',T
N=11; FE=[]
for k in range(N):
    t=.06+.94*k/(N-1); x,y=bez(t); a=104-82*(t**1.15); L=96+34*math.sin(math.pi*min(1,t*.85+.1)); d,T=feather(x,y,L,19,a)
    bars=' '.join(f'M{T(L*q,-11)} L{T(L*q,11)}' for q in(.62,.76)); d2,_=feather(x,y,L*.5,17,a); d3,_=feather(x,y,L*.27,15,a)
    FE.append(((x,y),[p(d,DK if k%2 else DK2),s(bars,RD2,5)],[p(d2,RED if k%2 else '#B23726')],[p(d3,RD2 if k%2 else '#D25F3A')]))
bone='M248 210 C330 120 476 76 642 124'
BONE=[s(bone,BR,24),s('M262 190 C340 112 476 70 630 112',PALE,4)]
# --- what it covers
def man(x,h,w,c,skin='#C98F63',y=410): return [p(f'M{x-w/2} {y} L{x-w/2} {y-h+w/2} C{x-w/2} {y-h-2} {x+w/2} {y-h-2} {x+w/2} {y-h+w/2} L{x+w/2} {y} Z',c),e(x,y-h-w*.42,w*.42,w*.42,skin),p(f'M{x-w*.44} {y-h-w*.42} C{x-w*.44} {y-h-w} {x+w*.44} {y-h-w} {x+w*.44} {y-h-w*.42} C{x+w*.2} {y-h-w*.68} {x-w*.2} {y-h-w*.68} {x-w*.44} {y-h-w*.42} Z',INK)]
FAMILY=man(334,62,32,BLUE)+man(398,58,31,GREEN,'#E0AE86')+man(366,34,22,AMB,'#D49E74')
HOUSE=[p('M446 410 L446 322 L546 322 L546 410 Z',W),p('M522 262 L522 304 L538 316 L538 262 Z',NAVY),p('M430 328 L496 270 L562 328 Z',BLUE),p('M484 410 L484 364 L508 364 L508 410 Z',NAVY),p('M457 342 L475 342 L475 360 L457 360 Z',AMB),p('M517 342 L535 342 L535 360 L517 360 Z',AMB)]
CAR=[p('M596 376 L606 352 C608 348 611 347 615 347 L644 347 C648 347 651 348 653 352 L664 376 Z',RED),p('M607 374 L614 355 L627 355 L627 374 Z',W),p('M632 374 L632 355 L643 355 L652 374 Z',W),p('M584 384 C584 376 588 373 595 373 L676 373 C684 373 688 377 688 385 L688 400 L584 400 Z',RED),e(608,401,12,12,INK),e(663,401,12,12,INK),e(608,401,5,5,W),e(663,401,5,5,W)]
VW,VH=760,430
def svg1(o):
    if o[0]=='p': return f'<path d="{o[1]}" fill="{o[2]}"/>'
    if o[0]=='s': return f'<path d="{o[1]}" fill="none" stroke="{o[2]}" stroke-width="{o[3]}" stroke-linecap="round" stroke-linejoin="round"/>'
    return f'<ellipse cx="{o[1]}" cy="{o[2]}" rx="{o[3]}" ry="{o[4]}" fill="{o[5]}"/>'
svg=lambda l:''.join(map(svg1,l))
SHADOW=[('e',196,412,130,9,'#5E9E7C'),('e',500,412,200,8,'#5E9E7C')]
wing=[o for f in FE for o in f[1]]+[o for f in FE for o in f[2]]+[o for f in FE for o in f[3]]+BONE
FACE=HEAD+LOWER+BEAK+eye(146)+eye(234)
SCENE=SHADOW+HOUSE+CAR+FAMILY+wing+TAIL+BODY+FOLD+FEET+FACE
doc=lambda vb,b:f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{b}</svg>'
w=lambda f,t:open(os.path.join(ROOT,f),'w').write(t)
w('src/brand/scene.svg',doc(f'0 0 {VW} {VH}',svg(SCENE)))
w('public/brand/kaka.svg',doc('40 20 300 405',svg(TAIL+BODY+FOLD+[(('p',o[1],o[2])) for o in []]+FEET+FACE)+f'<g transform="translate(380 0) scale(-1 1)">{svg(FOLD)}</g>'))
w('src/brand/face.json',json.dumps({'head':svg(HEAD),'beak':svg(LOWER+BEAK),'eyeL':svg(eye(146)),'eyeR':svg(eye(234)),'lids':svg(LID(146)+LID(234))}))
# --- logo: the face as a shield
MARK=[p('M32 2 C47 2 60 7 60 23 C60 42 47 55 32 62 C17 55 4 42 4 23 C4 7 17 2 32 2 Z','#7C5B39'),
 p('M6.500 36 C10 47 20 56.500 32 62 C44 56.500 54 47 57.500 36 C50 44 41 46 32 46 C23 46 14 44 6.500 36 Z',RED),
 p('M4.500 19 C6.500 6 19 2 32 2 C45 2 57.500 6 59.500 19 C52 12.500 42 12 32 16.500 C22 12 12 12.500 4.500 19 Z',PALE),
 e(10.5,33,4.6,3.6,OR),e(53.5,33,4.6,3.6,OR),e(18.5,24.5,7,7,W),e(45.5,24.5,7,7,W),e(19,25,4.6,4.6,INK),e(45,25,4.6,4.6,INK),e(20.6,23.2,1.6,1.6,W),e(46.6,23.2,1.6,1.6,W),
 p('M32 19 C40 19 43 25 42 33 C41 42 36 46 32 53 C28 46 23 42 22 33 C21 25 24 19 32 19 Z','#34404C'),p('M29 22.500 C26 25.500 25.500 31 26.600 36 C27.200 38 29 38 29 36 C28.600 31 29 27 30.500 24 Z',SL3)]
w('src/brand/mark.json',json.dumps(svg(MARK))); w('public/icon.svg',doc('0 0 64 64',svg(MARK))); w('public/brand/mark.svg',doc('0 0 64 64',svg(MARK)))
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
ft=instantiateVariableFont(TTFont(os.path.join(ROOT,'node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2')),{'wght':800})
gs,cm,um=ft.getGlyphSet(),ft.getBestCmap(),ft['head'].unitsPerEm
def words(t,x,y,size,tr=-.022):
    k=size/um; pen=SVGPathPen(gs,lambda v:f'{v:.2f}'.rstrip('0').rstrip('.'))
    for ch in t: g=cm[ord(ch)]; gs[g].draw(TransformPen(pen,(k,0,0,-k,x,y))); x+=gs[g].width*k+tr*size
    return pen.getCommands(),x
d1,x1=words('My Cover',76,45,37); d2,x2=words('NZ',x1+9,45,37)
for n,c,c2 in(('logo',NAVY,BLUE),('logo-white',W,'#A9C8F5')): w(f'public/brand/{n}.svg',doc(f'0 0 {x2+4:.0f} 64',svg(MARK)+f'<path d="{d1}" fill="{c}"/><path d="{d2}" fill="{c2}"/>'))
w('src/brand/wordmark.json',json.dumps({'w':round(x2+4),'a':d1,'b':d2}))
# --- Android launch icon and launch screen, from the same shapes
def vec(size,sc,off,shapes,tint=None):
    def one(o):
        d=o[1] if o[0]=='p' else f'M{o[1]-o[3]},{o[2]} a{o[3]},{o[4]} 0 1,0 {2*o[3]},0 a{o[3]},{o[4]} 0 1,0 {-2*o[3]},0'
        return f'<path android:pathData="{d}" android:fillColor="{tint or o[-1]}"/>'
    return f'<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="{size}dp" android:height="{size}dp" android:viewportWidth="{size}" android:viewportHeight="{size}"><group android:scaleX="{sc}" android:scaleY="{sc}" android:translateX="{off}" android:translateY="{off}">'+''.join(map(one,shapes))+'</group></vector>'
if os.path.isdir(os.path.join(ROOT,'android/res/drawable')):
    w('android/res/drawable/ic_fg.xml',vec(108,.98,22.6,MARK)); w('android/res/drawable/splash_icon.xml',vec(288,2.5,64,MARK))
    MONO='M32 2 C47 2 60 7 60 23 C60 42 47 55 32 62 C17 55 4 42 4 23 C4 7 17 2 32 2 Z M18.5 17.5 a7,7 0 1,0 .01,0 Z M45.5 17.5 a7,7 0 1,0 .01,0 Z M32 22 C38 22 40 27 39 33 C38 41 35 44 32 50 C29 44 26 41 25 33 C24 27 26 22 32 22 Z'
    w('android/res/drawable/ic_mono.xml',vec(108,.98,22.6,[('p',MONO,'#000000')]).replace('android:fillColor','android:fillType="evenOdd" android:fillColor'))
# --- Lottie
hx=lambda c:[int(c[i:i+2],16)/255 for i in(1,3,5)]+[1]
st=lambda v:{'a':0,'k':v}
def an(*kf):
    out=[]
    for i,(t,v) in enumerate(kf):
        v=v if isinstance(v,list) else [v]; k={'t':t,'s':v}
        if i<len(kf)-1: k.update({'i':{'x':[.4]*len(v),'y':[1]*len(v)},'o':{'x':[.6]*len(v),'y':[0]*len(v)}})
        out.append(k)
    return {'a':1,'k':out}
def subs(d):
    out=[]; cur=None
    for c,a in re.findall(r'([MLCZ])([^MLCZ]*)',d):
        n=[float(q) for q in a.replace(',',' ').split()]
        if c=='M': cur={'v':[n],'i':[[0,0]],'o':[[0,0]],'c':False}; out.append(cur)
        elif c=='L': cur['v'].append(n); cur['i'].append([0,0]); cur['o'].append([0,0])
        elif c=='C':
            for j in range(0,len(n),6):
                a1,b1,a2,b2,x,y=n[j:j+6]; l=cur['v'][-1]; cur['o'][-1]=[round(a1-l[0],2),round(b1-l[1],2)]; cur['v'].append([x,y]); cur['i'].append([round(a2-x,2),round(b2-y,2)]); cur['o'].append([0,0])
        else:
            if cur['v'][0]==cur['v'][-1] and len(cur['v'])>2: cur['i'][0]=cur['i'].pop(); cur['v'].pop(); cur['o'].pop()
            cur['c']=True
    return out
TR={'ty':'tr','p':st([0,0]),'a':st([0,0]),'s':st([100,100]),'r':st(0),'o':st(100)}
def shp(o):
    fl=lambda c:{'ty':'fl','c':st(hx(c)),'o':st(100),'r':1}
    if o[0]=='e': it=[{'ty':'el','p':st([o[1],o[2]]),'s':st([o[3]*2,o[4]*2])},fl(o[5])]
    else: it=[{'ty':'sh','ks':st(q)} for q in subs(o[1])]+([fl(o[2])] if o[0]=='p' else [{'ty':'st','c':st(hx(o[2])),'o':st(100),'w':st(o[3]),'lc':2,'lj':2}])
    return {'ty':'gr','it':it+[TR]}
END=240
def lay(nm,l,anchor=(0,0),r=None,sc=None,o=None,par=None,pos=None):
    a=[*anchor,0]; return {'ddd':0,'ty':4,'nm':nm,'sr':1,'ks':{'o':o or st(100),'r':r or st(0),'p':pos or st(a),'a':st(a),'s':sc or st([100,100,100])},'ao':0,'shapes':[shp(q) for q in l][::-1],'ip':0,'op':END,'st':0,'bm':0,'_par':par}
blink=lambda *ts:an((0,0),*[q for t in ts for q in((t,0),(t+2,100),(t+6,100),(t+8,0))],(END,0))
hop=lambda t,x,y,h=14:{'a':1,'k':an((0,[x,y,0]),(t,[x,y,0]),(t+8,[x,y-h,0]),(t+16,[x,y,0]),(t+22,[x,y-h*.35,0]),(t+28,[x,y,0]),(END,[x,y,0]))['k']}
for q in(1,):pass
def scalarpos(v):
    for k in v['k']:
        if 'i' in k: k['i']={'x':.4,'y':1}; k['o']={'x':.6,'y':0}
    return v
SW=an((0,0),(26,7),(44,-4),(58,0),(130,2.5),(190,-1),(END,0))
L=[lay('shadow',SHADOW),lay('house',HOUSE,(496,410),pos=scalarpos(hop(40,496,410,10))),lay('car',CAR,(636,412),pos=scalarpos(hop(48,636,412))),lay('family',FAMILY,(366,410),pos=scalarpos(hop(34,366,410,12))),
 lay('wing',[],(248,208),r=SW)]
for g in(1,2,3):
    for k,f in enumerate(FE):
        dl=k*1.5; amp=(3+k*.9)*(1 if g==1 else .6)
        L.append(lay(f'f{g}{k}',f[g],f[0],r=an((0,0),(14+dl,amp),(38+dl,-amp*.7),(62+dl,0),(130+dl,amp*.35),(190+dl,-amp*.2),(END,0)),par='wing'))
L+=[lay('bone',BONE,(0,0),par='wing'),lay('tail',TAIL,(140,376),r=an((0,0),(30,5),(60,0),(150,3),(END,0))),lay('body',BODY,(190,402),sc=an((0,[100,100,100]),(60,[101.5,99,100]),(120,[100,100,100]),(180,[101.5,99,100]),(END,[100,100,100]))),lay('fold',FOLD,(112,200),r=an((0,0),(20,5),(44,0),(140,2),(END,0))),lay('feet',FEET),
 lay('head',HEAD,(190,196),r=an((0,0),(30,6),(84,6),(104,-5),(160,-5),(184,0),(END,0))),lay('low',LOWER,(190,176),par='head',pos=scalarpos(an((0,[190,176,0]),(112,[190,176,0]),(118,[190,183,0]),(124,[190,176,0]),(130,[190,183,0]),(138,[190,176,0]),(END,[190,176,0])))),lay('beak',BEAK,par='head'),
 lay('eyes',eye(146)+eye(234),par='head'),lay('lids',LID(146)+LID(234),par='head',o=blink(18,96,102,200))]
L=L[::-1]
for i,l in enumerate(L): l['ind']=i+1
ids={l['nm']:l['ind'] for l in L}
for l in L:
    q=l.pop('_par')
    if q: l['parent']=ids[q]
w('src/brand/scene.json',json.dumps({'v':'5.7.0','fr':30,'ip':0,'op':END,'w':VW,'h':VH,'nm':'kaka','ddd':0,'assets':[],'layers':L},separators=(',',':')))
