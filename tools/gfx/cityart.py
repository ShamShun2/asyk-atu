"""the things of the night city (levels 313-412) under the light of the asyks. usage: cityart.py OUTDIR NAME...   (no names: all; sizes.txt for pack.py is written too)"""
import sys, numpy as np
from march import *
from things import W,mixc,pick
from trialart import R2,ang,capsm
from mats import chrome
from gameart import rev
LIT=norm(V(-.50,.30,.80)); SK=dict(relax=.85,sun=LIT,sky=(.46,.47,.56),ground=(.30,.27,.36))
PINK=(1,.24,.70); BLUE=(.22,.78,1); GOLD=(1,.70,.28)
# ---------- shapes. A box stands on the ground at (x, y), its half sizes are a, b and its height is h
def bx(x,y,z,a,b,h,r=.3): return lambda p:rbox(p,(x,y,z+h/2),(a,b,h/2),r)
def cy(x,y,z,R,h,r=.2):
    def d(p): q=np.hypot(p[:,0]-x,p[:,1]-y)-(R-r); w=np.abs(p[:,2]-z-h/2)-(h/2-r); return np.hypot(np.maximum(q,0),np.maximum(w,0))+np.minimum(np.maximum(q,w),0)-r
    return d
def cyl(c,ax,R,L,r=.15):
    """a disc or a rod with its axis along x or y"""
    o=[1,2] if ax==0 else [0,2]
    def d(p): q=p-V(*c); s=np.hypot(q[:,o[0]],q[:,o[1]])-(R-r); w=np.abs(q[:,ax])-(L-r); return np.hypot(np.maximum(s,0),np.maximum(w,0))+np.minimum(np.maximum(s,w),0)-r
    return d
def tor(c,ax,R,r):
    o=[i for i in (0,1,2) if i!=ax]
    return lambda p:(lambda q:np.hypot(np.hypot(q[:,o[0]],q[:,o[1]])-R,q[:,ax])-r)(p-V(*c))
def rods(*S): return lambda p:capsm(p,S)
def eg(c,r): return lambda p:ell(p,c,r)
def cone(x,y,z,r0,r1,h): return lambda p:np.maximum(np.hypot(p[:,0]-x,p[:,1]-y)-np.interp(p[:,2],[z,z+h],[r0,r1]),np.maximum(z-p[:,2],p[:,2]-z-h))*.8
def cut(f,g): return lambda p:np.maximum(f(p),-g(p))
def turned(f,a,c=(0,0,0)):
    R=rotz(a); C=V(*c); return lambda p:f((p-C)@R+C)
def lean(f,a,c=(0,0,0)):
    """leans to the right by a"""
    s,k=np.sin(a),np.cos(a); R=np.array([[k,0,s],[0,1,0],[-s,0,k]],F).T; C=V(*c); return lambda p:f((p-C)@R.T+C)
# ---------- what things are made of: colour, shine, how sharp, own light
def fl(c): return W(c)
def tone(c,f,k=.36): return W(c)*(1-k/2+k*f)[:,None]
def paint(c,wear=.60,sp=.8):
    def m(p,N,ao): f=fbm(p*.55+3,3); a=tone(c,f); w=ss(wear,wear+.07,fbm(p*1.5+11,4)+.10*(1-ao)); a=mixc(a,mixc(W((.34,.22,.16)),W((.66,.62,.60)),f),w*.85); a=a*(1-.45*ss(1.1,.1,p[:,2]))[:,None]; return a,sp*(1-w),44,0*a
    return m
def steel(c=(.72,.74,.82),sp=1.3):
    def m(p,N,ao): f=fbm(p*V(1.2,1.2,4),3); a=tone(c,f,.3)*.62; return a,sp,60,chrome(N,FV,V(*c),(0,0,0))*.30*ao[:,None]
    return m
def rubber(c=(.15,.145,.18)):
    def m(p,N,ao): f=fbm(p*1.6,4); a=tone(c,f,.7); a=mixc(a,W((.42,.38,.36)),ss(.62,.80,f)*.5); return a,.45,16,0*a
    return m
def wood(c,ax=0,lay=0.):
    k=[V(.22,2.2,2.2),V(2.2,.22,2.2),V(2.2,2.2,.22)][ax]
    def m(p,N,ao): f=fbm(p*k+lay,4); g=fbm(p*k*3+5,3); a=mixc(W(tuple(.50*x for x in c)),W(tuple(min(1,1.22*x) for x in c)),ss(.25,.75,f)); a=a*(.78+.40*g)[:,None]; return a,.14,18,0*a
    return m
def plain(c,sp=.5,gl=36,k=.24,own=0.):
    def m(p,N,ao): a=tone(c,fbm(p*.7,3),k); return a,sp,gl,a*own
    return m
def cloth(c):
    def m(p,N,ao): f=fbm(p*.8,3); a=tone(c,f,.3)*(.88+.24*vnoise(p*6))[:,None]; return a,.10,10,0*a
    return m
def stone(c):
    def m(p,N,ao): f=fbm(p*.7+2,4); a=tone(c,f,.5); a=a*(1-.22*ss(.70,.76,vnoise(p*3.4)))[:,None]; a=mixc(a,W((.20,.19,.22)),ss(1.4,.1,p[:,2])*.5); return a,.08,12,0*a
    return m
def glow(c,k=1.0): return lambda p,N,ao:(np.zeros((len(p),3),F)+W(c)*.5,.6,40,np.zeros((len(p),3),F)+W(c)*k)
def leaf(c0,c1):
    def m(p,N,ao): f=fbm(p*1.3,4); a=mixc(W(c0),W(c1),ss(.28,.72,f*.6+.4*np.clip(N[:,2],0,1))); return a*(.55+.45*ao)[:,None],.22,20,0*a
    return m
def deco(base,*D):
    """paints over a part: each D is (where(p,N), colour) or (where, colour, own light)"""
    def m(p,N,ao):
        a,s,g,e=base(p,N,ao); e=e+0*a; s=np.broadcast_to(np.asarray(s,F),(len(p),))
        for d in D: w=d[0](p,N); a=np.where(w[:,None],W(d[1])*(.84+.32*fbm(p*.9+7,3))[:,None],a); e=np.where(w[:,None],W(d[1])*(d[2] if len(d)>2 else 0),e)
        return a,s,g,e
    return m
ROUGH={"wood":lambda p:.10*(fbm(p*V(1.2,1.2,1.2),3)-.5),"stone":lambda p:.24*(fbm(p*1.3,4)-.5)+.07*(vnoise(p*4)-.5),"dent":lambda p:.10*(fbm(p*.9+4,3)-.5),"leaf":lambda p:.75*(fbm(p*1.25,3)-.5)+.35*(vnoise(p*2.8)-.5),"rubber":lambda p:.10*(vnoise(p*3)-.5),"cloth":lambda p:.045*(vnoise(p*5)-.5)+.05*(fbm(p*1.1,2)-.5)}
FV=None
def make(P,w,h,span,oy,se=.62,glim=None,**K):
    """P: list of (shape, material[, roughness]); glim: a coloured lamp of the street beside it"""
    global FV
    FV=V(0,-(1-se*se)**.5,-se); fs=[q[0] for q in P]; r=[ROUGH.get(q[2]) if len(q)>2 else None for q in P]
    D=lambda p:np.minimum.reduce([f(p) for f in fs])
    def bump(p):
        i=pick(fs,p); o=np.zeros(len(p),F)
        for j,b in enumerate(r):
            if b is not None: m=i==j; o[m]=b(p[m])
        return o
    def mat(p,N,ao):
        i=pick(fs,p); a=np.zeros((len(p),3),F); e=np.zeros((len(p),3),F); s=np.zeros(len(p),F); g=np.ones(len(p),F)*20
        for j,q in enumerate(P):
            m=i==j
            if m.any(): a[m],s[m],g[m],e[m]=q[1](p[m],N[m],ao[m])
        return a,s,g,e
    pt=[((11,5,7),PINK,1.0),((-11,6,3),BLUE,.55)] if glim is None else glim
    return render(D,mat,w,h,span,se=se,off=(0,oy),bump=bump if any(r) else None,point=pt,**{**SK,**K})
SIZE={}; JOBS={}
def job(name,w,span,oy,h=None,yaw=0,**K):
    """name, width in dots, how many units it is wide, how far its middle is above the foot; yaw: a box stands a little askew, so that its side shows"""
    def d(f):
        SIZE[name]=(span,0,oy,w); JOBS[name]=lambda:make(turned_all(f(),yaw) if yaw else f(),w,h or w,span,oy,**K); return f
    return d
def turned_all(P,a):
    R=rotz(a)
    def m(f): return lambda p,N,ao:f(p@R,N@R,ao)
    return [(turned(q[0],a),m(q[1]))+tuple(q[2:]) for q in P]
# ---------- yards and streets
def scooter(c):
    dk=paint(c,.66); bl=rubber(); st=steel()
    return [(bx(-.6,0,1.5,3.9,1.1,.7,.3),dk),(bx(-.6,0,2.15,3.4,.85,.12,.05),rubber((.16,.15,.18))),(cyl((-4.6,0,1.5),1,1.5,.5,.3),bl,"rubber"),(cyl((4.7,0,1.5),1,1.5,.5,.3),bl,"rubber"),(cyl((-4.6,0,1.5),1,.7,.62),st),(cyl((4.7,0,1.5),1,.7,.62),st),(rods(((4.5,0,1.7),(3.3,0,11.6),.42)),st),(rods(((3.3,-2.6,11.7),(3.3,2.6,11.7),.34)),bl),(rods(((3.3,-2.9,11.7),(3.3,-1.7,11.7),.5),((3.3,1.7,11.7),(3.3,2.9,11.7),.5)),dk),(rods(((-4.8,0,3.0),(-3.4,0,2.0),.35)),dk),(rods(((3.9,.1,10.0),(4.2,.1,10.0),.66)),glow((1,.95,.75))),(rods(((-3.6,1.15,1.7),(2.6,1.15,1.7),.17)),glow(tuple(.4+.6*x for x in c),.9))]
job("scoot0",140,16,5.0,150,se=.45)(lambda:scooter((.10,.62,.78))); job("scoot1",140,16,5.0,150,se=.45)(lambda:scooter((.78,.80,.16)))
def seat(c,ir):
    P=[]
    for i,y in enumerate((-1.2,.3,1.8)): P.append((bx(0,y,3.0,6.4,.62,.55,.16),wood(c,0,i*7.),"wood"))
    for i,z in enumerate((4.9,6.5)): P.append((bx(0,-2.1,z,6.4,.28,1.15,.16),wood(c,0,30+i*7.),"wood"))
    P.append((rods(*[q for x in (-5,5) for q in (((x,2.0,0),(x,1.8,3.0),.42),((x,-2.2,0),(x,-2.5,7.7),.42),((x,-2.2,2.9),(x,1.9,2.9),.36))]),ir)); return P
job("bench0",130,14.6,3.0,102,se=.5)(lambda:seat((.62,.36,.18),paint((.13,.12,.20),.66)))
job("bench1",130,14.6,3.0,102,se=.5)(lambda:seat((.70,.48,.32),paint((.24,.18,.24),.66)))
@job("bed0",120,12.6,3.4,136)
def bed():
    g=np.random.RandomState(3); P=[(cut(cy(0,0,0,4.7,3.4,.4),cy(0,0,2.7,4.0,3,.1)),stone((.66,.62,.70)),"stone"),(lambda p:np.minimum(ell(p,(0,0,3.4),(4.2,4.2,2.9)),ell(p,(.6,-.6,5.0),(2.6,2.6,2.1))),leaf((.07,.25,.20),(.35,.62,.36)),"leaf")]
    for c,n in (((1,.48,.76),7),((1,.80,.26),5),((.96,.94,1),5)):
        S=[]
        for _ in range(n): a=g.uniform(0,6.28); r=g.uniform(.4,3.5); z=3.4+2.9*np.sqrt(max(0,1-(r/4.2)**2))+(.9 if r<1.7 else .15); S.append((r*np.cos(a),r*np.sin(a),z))
        P.append((lambda p,S=S:np.minimum.reduce([np.linalg.norm((p-V(*s))*V(1,1,1.3),axis=1)-.62 for s in S]),plain(c,.2,14,.5,.12)))
    return P
def tyres(cs,edge):
    P=[]
    for i,c in enumerate(cs):
        x,y=[(.0,.0),(.35,-.2),(-.25,.15),(.1,0)][i]
        P.append((lambda p,z=1.15+i*2.15,x=x,y=y:(lambda q:np.linalg.norm(np.stack([np.maximum(np.abs(np.hypot(q[:,0],q[:,1])-3.35)-.85,0),np.maximum(np.abs(q[:,2])-.55,0)],1),axis=1)-.52)(p-V(x,y,z)),deco(rubber(c),(lambda p,N,z=1.15+i*2.15:(np.abs(((ang(p)/(2*np.pi)*26)%1)-.5)<.12)&(R2(p)>4.35),(.05,.05,.06) if sum(c)<1 else (.55,.50,.54))),"rubber"))
    return P
job("tyres",116,12.2,3.0,112)(lambda:tyres([(.19,.18,.23)]*3,0))
job("tyresr",116,12.2,3.0,112)(lambda:tyres([(.86,.12,.18),(.90,.88,.94),(.86,.12,.18)],1))
@job("odrum",92,9.8,3.6,116)
def odrum():
    c=(.80,.22,.12); rib=lambda p:cy(0,0,0,3.7,9.0,.25)(p)-.20*np.maximum(np.exp(-((p[:,2]-3)/.26)**2),np.exp(-((p[:,2]-6)/.26)**2)); return [(cut(rib,cy(0,0,8.55,3.35,1,.05)),deco(paint(c,.52),(lambda p,N:(np.abs(p[:,2]-4.5)<.62)&(N[:,2]<.5),(.95,.84,.62))),"dent"),(cy(1.7,.6,8.4,.7,.42,.1),steel()),(cy(-1.6,-.9,8.4,.4,.35,.1),steel())]
SPR=[(1,.22,.66),(.16,.78,.95),(1,.78,.16),(.45,.92,.32),(.60,.38,1),(1,.44,.16)]
def can(i):
    c=SPR[i]; return [(cy(0,0,.3,2.3,6.2,.3),deco(steel((.80,.80,.88),1.0),(lambda p,N:(p[:,2]>1.1)&(p[:,2]<5.7)&(N[:,2]<.6),c),(lambda p,N:(np.abs(p[:,2]-3.3-.55*np.sin(ang(p)*3))<.42)&(N[:,2]<.6),(.98,.96,.92)),(lambda p,N:(np.abs(p[:,2]-1.3)<.2)&(N[:,2]<.6),(.12,.10,.18)))),(tor((0,0,.4),2,2.15,.28),steel()),(rev_(((6.4,2.3),(7.0,2.0),(7.4,1.3))),steel()),(cy(0,0,7.2,1.45,1.9,.35),plain(c,.8,50)),(cy(.1,.9,8.9,.5,.5,.12),plain((.93,.92,.96),.6)),(rods(((.1,1.2,9.15),(.1,1.55,9.15),.16)),plain((.1,.1,.14)))]
def rev_(pts): return lambda p:rev(p,pts)
for _i in range(6): job(f"can{_i}",60,6.3,3.6,104)(lambda i=_i:can(i))
@job("cone",96,10,3.3,110)
def tcone():
    t=lambda p:np.maximum(R2(p)-np.interp(p[:,2],[.6,9.6],[2.75,.62]),np.maximum(.4-p[:,2],p[:,2]-9.7))*.85-.1; return [(bx(0,0,0,3.9,3.9,.75,.3),rubber((.15,.12,.14)),"rubber"),(t,deco(paint((1,.38,.10),.70),(lambda p,N:(np.abs(p[:,2]-3.6)<.85)|(np.abs(p[:,2]-6.6)<.62),(.97,.95,.93),.10)),"dent")]
def rsign(c): return [(rods(((0,0,0),(0,0,10.6),.36)),steel()),(cy(0,0,0,1.9,.7,.25),stone((.55,.53,.60))),(cyl((0,.35,10.6),1,3.6,.28,.12),deco(plain((.95,.95,1),.7),(lambda p,N:np.hypot(p[:,0],p[:,2]-10.6)<3.0,c,.28),(lambda p,N:(lambda x,z:(np.hypot(x,z)<3)&((z<1.7-1.35*x)&(z>.2)|((x<.55)&(z<.4)&(z>-1.9))))(np.abs(p[:,0]),p[:,2]-10.6),(1,1,1),.25)))]
for _i,_c in enumerate([(.12,.42,.92),(.88,.14,.14),(1,.76,.16)]): job(f"rsign{_i}",84,8.8,6.4,148,se=.45)(lambda c=_c:rsign(c))
def skate(c):
    dk=lambda p:rbox(p*V(1,1,1)-V(0,0,1.0)*(ss(3.6,5.8,np.abs(p[:,0])))[:,None],(0,0,2.1),(5.9,1.75,.26),.24)*.8
    return [(dk,deco(wood((.80,.56,.32),0),(lambda p,N:N[:,2]>.45,(.14,.13,.17)),(lambda p,N:(N[:,2]>.45)&(np.abs(np.abs(p[:,0]+.9*np.sin(p[:,1]*1.3))-1.5)<.62),c,.12),(lambda p,N:(N[:,2]<.45)&(N[:,2]>-.3),c,.12)),"wood"),(rods(((-3.4,-1.2,1.2),(-3.4,1.2,1.2),.36),((3.4,-1.2,1.2),(3.4,1.2,1.2),.36)),steel()),(lambda p:np.minimum.reduce([cyl((x,y,.85),1,.85,.45,.2)(p) for x in (-3.4,3.4) for y in (-1.6,1.6)]),plain((.95,.92,1),.6))]
for _i,_c in enumerate([(1,.24,.66),(.20,.85,.62),(1,.66,.16)]): job(f"skate{_i}",124,13.4,1.4,62)(lambda c=_c:turned_all(skate(c),-.28))
@job("ledge",124,13.2,2.4,112,yaw=-.30)
def ledge(): return [(bx(0,0,0,4.6,3.7,4.6,.35),deco(stone((.56,.52,.74)),(lambda p,N:(N[:,1]>.6)&(np.abs(np.hypot(np.abs(p[:,0])-1.35,(p[:,2]-2.1)*1.1)-.95)<.30),(1,.30,.70),.35)),"stone"),(rods(((-4.6,3.6,4.55),(4.6,3.6,4.55),.36)),deco(steel((1,.80,.30)),))]
@job("ac",122,13,3.2,118,yaw=-.32,se=.5)
def ac(): return [(cut(bx(0,0,.7,4.9,2.7,7.4,.4),cyl((-.7,2.9,4.4),1,3.0,.7)),paint((.70,.71,.86),.66),"dent"),(cyl((-.7,2.0,4.4),1,3.0,.2),plain((.06,.06,.12),.3)),(lambda p:np.minimum.reduce([rods(((-.7,2.75,4.4),(-.7+2.9*np.cos(a),2.75,4.4+2.9*np.sin(a)),.10))(p) for a in np.arange(8)*np.pi/4+.2]),steel()),(tor((-.7,2.85,4.4),1,3.0,.16),steel()),(tor((-.7,2.85,4.4),1,1.6,.10),steel()),(cyl((-.7,2.8,4.4),1,.55,.2),steel()),(lambda p:np.minimum.reduce([bx(3.7,2.7,1.8+i*1.0,.75,.12,.4,.08)(p) for i in range(5)]),plain((.24,.24,.38))),(rods(((-3.6,0,0),(-3.6,0,1),.6),((3.6,0,0),(3.6,0,1),.6)),rubber())]
def satdish(k,s=1.):
    """a dish on a stand that looks up and to the side"""
    n=norm(V(.42*k,.62,.66)); c=V(0,0,5.6)*s; R=4.3*s
    def bowl(p): q=p-c; h=q@n; r=np.sqrt(np.maximum((q*q).sum(1)-h*h,0)); return np.maximum(np.abs(h-.115*r*r/s+.9*s)-.20,r-R)*.62
    rim=lambda p:(lambda q,h:np.hypot(np.sqrt(np.maximum((q*q).sum(1)-h*h,0))-R,h-.115*R*R/s+.9*s)-.24)(p-c,(p-c)@n)
    t=c+n*3.6*s; u=norm(np.cross(n,V(0,0,1))); v=np.cross(u,n); a=[c+(u*np.cos(g)+v*np.sin(g))*R*.97+n*1.2*s for g in (.52,2.62,4.71)]
    return [(bowl,deco(paint((.86,.88,.97),.70),(lambda p,N:(lambda q:np.abs(((np.arctan2(q@v,q@u)/(2*np.pi)*8)%1)-.5)<.035)(p-c),(.56,.60,.80)))),(rim,steel()),(rods(*[(tuple(x),tuple(t),.13) for x in a]),steel()),(lambda p:np.linalg.norm(p-t,axis=1)-.72*s,plain((.93,.22,.30),1.1,50,.1,.55)),(rods(((0,0,0),(0,0,5.0*s),.55)),paint((.30,.32,.52),.66)),(rods(*[((0,0,1.6),(3*np.cos(g),3*np.sin(g),.25),.3) for g in (.5,2.6,4.7)]),paint((.30,.32,.52),.66))]
job("dishl",120,13,5.4,130,se=.5)(lambda:satdish(-1)); job("dishr",120,13,5.4,130,se=.5)(lambda:satdish(1))
# ---------- the studio, the dance floor, the show
@job("ringl",96,11.4,8.4,184,se=.40)
def ringl(): return [(tor((0,0,15.4),1,3.9,.78),glow((1,.93,.86),.95)),(tor((0,-.45,15.4),1,3.9,.86),plain((.10,.09,.14),.8)),(rods(((0,0,4.4),(0,-.4,11.0),.30)),steel((.5,.5,.6))),(rods(*[((0,0,5.2),(3.9*np.cos(g),3.4*np.sin(g),.3),.34) for g in (.55,2.6,4.71)]),plain((.11,.10,.15),.7)),(bx(0,.1,13.9,.8,.22,2.9,.15),deco(plain((.06,.06,.09),1),(lambda p,N:(N[:,1]>.6)&(np.abs(p[:,0])<.62)&(np.abs(p[:,2]-15.35)<1.2),(.45,.60,.95),.4)))]
def case(c,heart):
    x0=5.0; al=steel((.80,.80,.90)); E=[((sx*x0,sy*3.2,.3),(sx*x0,sy*3.2,6.6),.30) for sx in (-1,1) for sy in (-1,1)]+[((-x0,sy*3.2,z),(x0,sy*3.2,z),.28) for sy in (-1,1) for z in (.35,4.6,6.6)]+[((sx*x0,-3.2,z),(sx*x0,3.2,z),.28) for sx in (-1,1) for z in (.35,4.6,6.6)]
    lg=(lambda p,N:(N[:,1]>.6)&(((p[:,0]/1.25)**2+((p[:,2]-2.6)/1.15-.62*np.sqrt(np.abs(p[:,0]/1.25)))**2)<1.0)) if heart else (lambda p,N:(N[:,1]>.6)&(np.abs(p[:,2]-2.4-.55*p[:,0]+np.round((.55*p[:,0]-0)/1.5)*0)<.42)&(np.abs(p[:,0])<3.4))
    return [(bx(0,0,.1,5.0,3.2,6.6,.2),deco(paint(c,.68,.5),(lg,(1,.26,.56) if heart else (1,.72,.22),.35 if heart else .15)),"dent"),(rods(*E),al),(lambda p:np.minimum.reduce([np.linalg.norm(p-V(sx*x0,sy*3.2,z),axis=1)-.62 for sx in (-1,1) for sy in (-1,1) for z in (.6,6.5)]),al),(bx(-2.7,3.25,4.2,.6,.22,.9,.1),al),(bx(2.7,3.25,4.2,.6,.22,.9,.1),al)]
job("case0",130,14,2.7,112,yaw=-.30)(lambda:case((.24,.20,.42),1)); job("case1",130,14,2.7,112,yaw=.30)(lambda:case((.12,.11,.17),0))
def spk(c,l):
    con=lambda z,R:(cut(cyl((0,3.3,z),1,R,.35),lambda p,R=R,z=z:ell(p,(0,3.9,z),(R*.84,1.3,R*.84))),plain((.17,.15,.24),.6,20)); ri=lambda z,R:(tor((0,3.6,z),1,R,.20),steel())
    return [(cut(cut(bx(0,0,0,4.3,3.4,11.6,.35),cyl((0,4,3.9),1,2.9,1.2)),cyl((0,4,9.0),1,1.5,1.0)),paint(c,.70,.4),"dent"),con(3.9,3.0),con(9.0,1.6),ri(3.9,2.95),ri(9.0,1.55),(eg((0,2.9,3.9),(1.1,.8,1.1)),glow(l,.55)),(eg((0,3.0,9.0),(.62,.5,.62)),glow(l,.55))]
job("spk0",110,11.8,4.8,140,yaw=-.34,se=.5)(lambda:spk((.17,.14,.30),(.68,.48,1))); job("spk1",110,11.8,4.8,140,yaw=.34,se=.5)(lambda:spk((.12,.22,.30),(.35,.85,1)))
@job("phones",104,11.6,4.6,118,se=.45)
def phones():
    A=[(4.0*np.cos(t),0,5.6+5.4*np.sin(t)) for t in np.linspace(0,np.pi,13)]; q=[(A[i],A[i+1],.62) for i in range(12)]; q2=[((A[i][0]*.90,0,A[i][2]-.62),(A[i+1][0]*.90,0,A[i+1][2]-.62),.5) for i in range(3,9)]
    return [(rods(*q),plain((.13,.11,.20),1,46)),(rods(*q2),cloth((.55,.32,.95))),(lambda p:np.minimum(cyl((-4.3,0,3.2),0,2.7,.9,.5)(p),cyl((4.3,0,3.2),0,2.7,.9,.5)(p)),plain((.13,.11,.20),1,46)),(lambda p:np.minimum(cyl((-3.3,0,3.2),0,2.5,.7,.6)(p),cyl((3.3,0,3.2),0,2.5,.7,.6)(p)),cloth((.32,.26,.44))),(lambda p:np.minimum(tor((-5.25,0,3.2),0,1.7,.20)(p),tor((5.25,0,3.2),0,1.7,.20)(p)),glow((.25,.85,1),.9))]
@job("jersey",130,14,2.5,104,yaw=-.22)
def jersey():
    pf=lambda p:np.interp(p[:,2],[0,1.0,2.2,6.2],[3.2,3.0,1.7,1.1]); D=lambda p:np.maximum(np.maximum(np.abs(p[:,1])-pf(p),np.abs(p[:,0])-5.1),np.maximum(-p[:,2],p[:,2]-6.2))*.72-.18; return [(D,deco(paint((.86,.16,.20),.62,.4),(lambda p,N:((p[:,0]/3.4+.12*p[:,2])%1)<.48,(.95,.94,.97))),"dent")]
@job("fence",130,14.4,3.2,96,se=.45)
def fence(): return [(rods(*([((-6,0,.3),(-6,0,8),.42),((6,0,.3),(6,0,8),.42),((-6,0,8),(6,0,8),.42),((-6,0,1.6),(6,0,1.6),.36)]+[((x,0,1.6),(x,0,8),.17) for x in np.linspace(-4.8,4.8,8)]+[((x,-1.9,.25),(x,1.9,.25),.36) for x in (-5.2,5.2)])),steel()),(bx(0,.2,3.4,2.3,.14,2.5,.1),deco(plain((.96,.80,.20),.4),(lambda p,N:(N[:,1]>.5)&(((p[:,0]+p[:,2])/1.7)%1<.45),(.10,.09,.13))))]
def spot(c): return [(rods(((-3,1.4,.3),(0,0,4.6),.36),((3,1.4,.3),(0,0,4.6),.36),((0,-2.4,.3),(0,0,4.6),.36)),plain((.12,.11,.17),.7)),(rods(((-3.5,0,8.0),(-2.4,0,4.6),.3),((3.5,0,8.0),(2.4,0,4.6),.3),((-2.4,0,4.6),(2.4,0,4.6),.3)),steel((.5,.5,.6))),(cyl((0,-.6,8.0),1,3.0,2.5,.6),plain((.13,.12,.19),.8)),(cyl((0,2.0,8.0),1,3.3,.35,.2),steel()),(eg((0,2.0,8.0),(2.75,.75,2.75)),glow(c,1.0)),(bx(-3.9,1.4,6.2,.18,1.1,3.4,.08),plain((.13,.12,.19),.8)),(bx(3.9,1.4,6.2,.18,1.1,3.4,.08),plain((.13,.12,.19),.8))]
job("spot0",104,11.6,4.9,118,se=.42)(lambda:spot((1,.95,.78))); job("spot1",104,11.6,4.9,118,se=.42)(lambda:spot((1,.80,.94)))
def magn(c):
    A=[(3.4*np.cos(t),0,7.2+3.4*np.sin(t)) for t in np.linspace(0,np.pi,13)]; S=[(A[i],A[i+1],1.35) for i in range(12)]; return [(rods(*(S+[((-3.4,0,7.2),(-3.4,0,1.4),1.35),((3.4,0,7.2),(3.4,0,1.4),1.35)])),deco(paint(c,.62),(lambda p,N:p[:,2]<3.4,(.86,.88,.95))),"dent"),(rods(((-1.6,.2,1.5),(1.6,.2,2.6),.12),((-1.6,.2,2.6),(1.6,.2,1.3),.12)),glow((.75,.90,1),1.1))]
job("magn0",92,10.4,5.0,108,se=.42)(lambda:magn((.92,.18,.24))); job("magn1",92,10.4,5.0,108,se=.42)(lambda:magn((.14,.44,.92)))
@job("coil",104,11.6,4.9,140)
def coil(): return [(cy(0,0,0,4.6,1.5,.35),plain((.16,.17,.34),.6)),(lambda p:cy(0,0,1.3,3.0,7.4,.3)(p)*.8-.26*np.abs(np.sin((p[:,2]+ang(p)/(2*np.pi)*.86)*np.pi/.86)),deco(steel((1,.56,.28),1.5),)),(tor((0,0,9.6),2,2.5,1.25),steel((.84,.86,.98),1.6)),(eg((0,0,9.7),(2.2,2.2,.9)),steel((.84,.86,.98),1.6)),(eg((0,0,11.0),(.9,.9,.9)),glow((.65,.88,1),1.0))]
# ---------- the show-case, the tower, the metro, the dark yard
@job("vitr",124,13.2,4.9,150,yaw=-.28,se=.5,glim=[((0,2,8),GOLD,.8),((11,5,7),PINK,.8)])
def vitr():
    P=[(bx(0,0,0,4.5,3.6,4.6,.25),stone((.80,.78,.90)),"stone"),(bx(0,0,4.4,4.8,3.9,.6,.15),steel((1,.80,.36))),(rods(*[((sx*4.3,sy*3.4,5),(sx*4.3,sy*3.4,11.4),.17) for sx in (-1,1) for sy in (-1,1)]+[((-4.3,sy*3.4,11.4),(4.3,sy*3.4,11.4),.17) for sy in (-1,1)]+[((sx*4.3,-3.4,11.4),(sx*4.3,3.4,11.4),.17) for sx in (-1,1)]),steel((1,.80,.36))),(eg((0,0,5.5),(2.4,2.0,.8)),cloth((.55,.08,.24)))]
    P+=[(rods(((-1.7,.2,8.6),(-1.2,.2,7.2),1.0),((1.7,.2,8.6),(1.2,.2,7.2),1.0),((-1.0,.2,7.9),(1.0,.2,7.9),1.15)),steel((1,.74,.24),1.8))]; return P
@job("rope",144,17.4,4.6,100,se=.42)
def rope():
    g=steel((1,.76,.34),1.6); R=[(x,0,8.8-4.0*(1-(x/5.6)**2)) for x in np.linspace(-5.6,5.6,10)]
    return [(lambda p:np.minimum(cy(-6.2,0,0,2.2,.8,.3)(p),cy(6.2,0,0,2.0,.8,.3)(p)),g),(rods(((-6.2,0,.5),(-6.2,0,8.8),.44),((6.2,0,.5),(6.2,0,8.8),.44)),g),(lambda p:np.minimum(ell(p,(-6.2,0,9.6),(1.1,1.1,1.1)),ell(p,(6.2,0,9.6),(1.1,1.1,1.1))),g),(rods(*[((R[i][0],0,R[i][2]),(R[i+1][0],0,R[i+1][2]),.62) for i in range(9)]),cloth((.76,.08,.24)),"cloth")]
@job("vase",84,9.4,5.4,136,se=.5)
def vase():
    v=lambda p:rev(p-V(0,0,4.6),((0,1.5),(.5,1.4),(2.6,2.9),(4.4,2.5),(6.0,1.1),(7.2,1.3),(7.6,1.7)))-.1; o=lambda p,N:(np.abs(np.hypot((((ang(p)/(2*np.pi)*6)%1)-.5)*2.6,(p[:,2]-7.6)*.9)-.72)<.17)|(np.abs(p[:,2]-9.5)<.14)|(np.abs(p[:,2]-5.7)<.14); return [(bx(0,0,0,3.3,3.0,4.0,.25),stone((.80,.78,.90)),"stone"),(bx(0,0,3.9,3.6,3.3,.6,.15),stone((.92,.90,1)),"stone"),(v,deco(plain((.10,.46,.62),1.5,70,.4),(o,(1,.84,.52))))]
@job("palm",112,13.6,7.6,164,se=.42)
def palm():
    S=[]
    for k,(a,l,h) in enumerate([(0,5.6,3.2),(.9,5.0,5.0),(1.9,5.4,4.2),(2.7,5.8,3.0),(3.6,5.4,3.6),(4.4,4.4,5.2),(5.3,5.0,4.2),(1.4,2.2,7.4),(4.0,2.0,7.6)]): S.append((a,l,h))
    def lv(p):
        m=np.full(len(p),9.,F)
        for a,l,h in S:
            q=p-V(0,0,5.0); u=q[:,0]*np.cos(a)+q[:,1]*np.sin(a); v=-q[:,0]*np.sin(a)+q[:,1]*np.cos(a); t=np.clip(u/l,0,1); z=h*(1.9*t-1.05*t*t)+2.2*t; wd=1.05*np.sin(np.pi*np.clip(t*.92+.08,0,1))**.7; m=np.minimum(m,np.maximum(np.hypot(np.maximum(np.abs(v)-wd,0),np.maximum(np.abs(q[:,2]-z-.35*np.abs(v))-.04,0)),np.maximum(-u,u-l)))
        return m*.52-.07
    return [(cut(cone(0,0,0,2.7,3.6,5.2),cy(0,0,4.7,3.2,2,.1)),deco(plain((.90,.68,.26),1.0,50),(lambda p,N:(np.abs(p[:,2]-4.2)<.2)|(np.abs(p[:,2]-1.0)<.2),(.99,.92,.70))),"dent"),(cy(0,0,4.0,3.1,.6,.1),stone((.22,.15,.12)),"stone"),(lv,leaf((.05,.28,.18),(.42,.78,.44)))]
@job("boxbush",126,13.4,4.0,134,yaw=-.26)
def boxbush(): return [(cut(bx(0,0,0,4.7,3.9,4.2,.3),bx(0,0,3.6,4.2,3.4,2,.1)),deco(plain((.88,.66,.24),1.0,50),(lambda p,N:(N[:,1]>.5)&(np.abs(np.hypot((np.abs(p[:,0])-1.6),(p[:,2]-2.0))-1.0)<.2),(1,.94,.74))),"dent"),(lambda p:smin(ell(p,(-1.6,.2,6.0),(3.0,3.0,3.1)),smin(ell(p,(1.9,-.4,5.8),(2.9,3.0,2.8)),ell(p,(.2,-.6,7.6),(2.6,2.6,2.3)),.8),.8),leaf((.05,.24,.18),(.34,.66,.42)),"leaf")]
@job("prize",96,10.6,5.0,130,yaw=-.24,se=.5,glim=[((0,6,10),GOLD,.7)])
def prize(): return [(bx(0,0,0,3.5,3.0,4.6,.25),stone((.82,.80,.92)),"stone"),(bx(0,0,4.4,3.8,3.3,.6,.15),steel((1,.80,.36))),(lean(lambda p:smin(smin(ell(p,(-2.2,0,8.6),(1.7,1.5,2.1)),ell(p,(2.2,0,8.6),(1.7,1.5,2.1)),.3),ell(p,(0,0,8.7),(2.7,1.3,1.35)),.9),-.5,(0,0,8.6)),steel((1,.74,.22),1.9)),(rods(((0,0,4.8),(0,0,7.6),.36)),steel((1,.80,.36)))]
@job("colum",96,10.8,5.4,164,se=.55)
def colum(): return [(cy(0,0,0,4.4,1.2,.3),stone((.60,.58,.70)),"stone"),(cy(0,0,1.0,3.5,9.6,.1),deco(stone((.88,.86,.94)),(lambda p,N:np.abs(p[:,2]-3.4)<.75,(1,.58,.18),.12),(lambda p,N:np.abs(p[:,2]-8.2)<.75,(1,.58,.18),.12),(lambda p,N:(np.abs(((ang(p)/(2*np.pi)*16)%1)-.5)<.03),(.56,.54,.66)))),(cy(0,0,10.4,4.4,1.3,.3),stone((.92,.90,.98)),"stone")]
@job("atm",96,10.6,5.2,142,yaw=-.36,se=.45)
def atm():
    return [(bx(0,0,0,3.7,2.6,12.4,.4),paint((.18,.32,.54),.70),"dent"),(bx(0,2.4,6.6,2.8,.4,4.4,.2),deco(plain((.07,.09,.14),.9),(lambda p,N:(N[:,1]>.5)&(np.abs(p[:,0])<2.35)&(np.abs(p[:,2]-8.8)<1.7),(.42,.86,1),.75),(lambda p,N:(N[:,1]>.5)&(np.abs(p[:,0]+.4)<1.5)&(np.abs(((p[:,2]-7.4)/.8)%1-.5)<.16)&(np.abs(p[:,2]-8.7)<1.3),(.94,1,1),.8))),(bx(0,2.9,4.9,2.7,1.0,.6,.15),steel()),(lambda p:np.minimum.reduce([bx(-1.5+i*1.0,3.2-j*.62,5.4,.34,.2,.28,.08)(p) for i in range(4) for j in range(2)]),glow((1,.80,.25),.6)),(bx(0,2.6,2.2,1.9,.2,.9,.08),plain((.05,.05,.08)))]
@job("candle",100,11.4,2.6,108,glim=[((-3.2,.6,6.4),GOLD,.9),((3.2,.8,5.4),GOLD,.9),((.2,-.4,8.8),GOLD,.9)])
def candles():
    C=[(-3.2,.6,4.0),(.2,-.6,6.2),(3.2,.8,3.0)]; P=[(cy(0,.1,0,5.0,.6,.2),plain((.55,.40,.24),.7))]
    P.append((lambda p:np.minimum.reduce([cy(x,y,.4,1.25,h,.3)(p)-.12*vnoise(p*V(2,2,.5)) for x,y,h in C]),plain((.97,.91,.80),.5,24,.2,.10))); P.append((lambda p:np.minimum.reduce([ell(p,(x,y,h+1.7),(.50,.50,1.15)) for x,y,h in C]),glow((1,.74,.32),1.0))); return P
@job("elbox",122,13.2,3.8,122,yaw=-.30,se=.5)
def elbox(): return [(bx(0,0,.4,4.6,2.8,8.0,.3),deco(paint((.26,.42,.36),.62),(lambda p,N:(N[:,1]>.6)&(np.abs(p[:,0])<.09),(.07,.11,.10)),(lambda p,N:(N[:,1]>.6)&(np.abs(p[:,0])>2.9)&(np.abs(((p[:,2]/.7)%1)-.5)<.2)&(p[:,2]>5.6)&(p[:,2]<7.6)&(np.abs(p[:,0])<4.1),(.07,.11,.10)),(lambda p,N:(lambda x,z:(N[:,1]>.6)&(z>-1.5)&(np.abs(x)<(1.6-z)*.62)&(z<1.6))(p[:,0]+2.3,p[:,2]-3.8),(1,.80,.16),.12),(lambda p,N:(lambda x,z:(N[:,1]>.6)&(np.abs(x+.30*z*np.where(np.abs(z)<.25,-1,1)-.1)<.20)&(np.abs(z+.35)<.85))(p[:,0]+2.3,p[:,2]-3.8),(.08,.07,.08))),"dent"),(bx(0,0,8.2,5.0,3.2,.7,.25),paint((.34,.52,.44),.62)),(bx(0,0,0,4.8,3.0,.6,.15),stone((.5,.48,.54)),"stone"),(rods(((.7,2.95,4.0),(.7,2.95,5.0),.22)),steel())]
# ---------- the cable way, the building site, the market, the yard as it was
def crate(c,n):
    P=[(bx(0,0,.3,4.3,3.5,7.4,.1),wood(tuple(.66*x for x in c),0,3.*n),"wood")]; P+=[(lambda p,i=i:np.minimum(bx(0,3.55,.6+i*1.8,4.3,.16,1.55,.12)(p),bx(4.35,0,.6+i*1.8,.16,3.5,1.55,.12)(p)),wood(c,0,i*9.+n),"wood") for i in range(4)]
    P.append((lambda p:np.minimum.reduce([bx(sx*4.0,3.9,0,.62,.26,8.0,.1)(p) for sx in (-1,1)]+[bx(0,3.9,z,4.6,.24,1.1,.1)(p) for z in (0,6.9)]),wood(tuple(1.12*x for x in c),0,50),"wood")); P.append((rods(((-3.5,3.95,1.3),(3.5,3.95,6.7),.42)),wood(tuple(1.08*x for x in c),0,60),"wood"))
    P.append((lambda p:np.minimum.reduce([bx(0,-2.8+i*1.4,7.6,4.6,.62,.5,.1)(p) for i in range(5)]),wood(tuple(1.1*x for x in c),0,70),"wood")); P.append((lambda p:np.minimum.reduce([np.linalg.norm(p-V(sx*4.0,4.15,z),axis=1)-.2 for sx in (-1,1) for z in (.6,7.4)]),steel())); return P
job("crate0",122,13,3.2,124,yaw=-.34)(lambda:crate((.74,.48,.24),0)); job("crate1",122,13,3.2,124,yaw=-.22)(lambda:crate((.60,.42,.58),1))
@job("cabin",150,14,6.0,150,se=.30)
def cabin():
    c=(.90,.20,.24); body=lambda p:rbox(p,(0,0,5.0),(5.9,3.4,4.9),2.2); win=lambda p:np.minimum.reduce([rbox(p,(x,3.4,6.2),(1.45,1.2,2.0),.5) for x in (-3.7,0,3.7)])
    return [(cut(body,win),deco(paint(c,.70,1.1),(lambda p,N:np.abs(p[:,2]-3.0)<.34,(.98,.94,.90)),(lambda p,N:np.abs(p[:,2]-2.2)<.16,(1,.80,.30))),"dent"),(lambda p:np.minimum.reduce([rbox(p,(x,2.5,6.2),(1.6,.12,2.15),.1) for x in (-3.7,0,3.7)]),glow((1,.86,.54),.75)),(lambda p:rbox(p,(0,0,10.0),(3.2,2.0,.5),.3),steel()),(rods(((0,0,10),(0,0,13.0),.5)),steel((.5,.5,.6)))]
@job("bricks",132,14.2,2.6,110,yaw=-.16)
def bricks():
    P=[]; cs=[(.80,.36,.24),(.88,.44,.28),(.70,.29,.19)]; g=np.random.RandomState(5); S=[[],[],[]]
    for j,(n,off) in enumerate([(3,0),(3,.7),(2,0)]):
        for i in range(n):
            for y in (-1.5,1.5): S[(i+j+(y>0))%3].append((bx((i-(n-1)/2)*3.7+off+g.uniform(-.2,.2),y+g.uniform(-.15,.15),.05+j*2.35,1.72,1.35,2.2,.16),g.uniform(-.06,.06)))
    for k in range(3): P.append((lambda p,k=k:np.minimum.reduce([turned(f,a)(p) for f,a in S[k]]),stone(cs[k]),"stone"))
    return P
@job("bucket",104,11.8,5.0,142,se=.55)
def bucket(): return [(cut(cone(0,0,0,3.1,4.4,7.4),cone(0,0,.8,2.7,4.1,7.4)),paint((.24,.50,.80),.58),"dent"),(cy(0,0,6.0,3.95,.6,.2),stone((.62,.61,.66)),"stone"),(tor((0,0,7.4),2,4.4,.28),steel()),(rods(((1.4,-.4,6.0),(4.6,-1.6,13.0),.42)),wood((.72,.46,.24),2),"wood"),(rods(((.4,.0,5.0),(1.5,-.4,6.9),.9)),steel())]
FR=[(1,.36,.20),(1,.66,.14),(.90,.16,.18),(.50,.78,.26)]
def heap(z0,nx,ny,r,g,x1,y1):
    S=[[],[],[],[]]
    for l in range(2):
        for i in range(nx-l):
            for j in range(ny-l): S[g.randint(0,4)].append((-x1+(i+.5*l)*2*x1/(nx-1)+g.uniform(-.2,.2),-y1+(j+.5*l)*2*y1/(ny-1)+g.uniform(-.2,.2),z0+l*r*1.35))
    return [(lambda p,s=s:np.minimum.reduce([np.linalg.norm(p-V(*q),axis=1)-r for q in s]),deco(plain(FR[k],1.0,46,.4,.06),(lambda p,N,s=s:np.minimum.reduce([np.hypot(p[:,0]-q[0],p[:,1]-q[1]-.2)+10*(p[:,2]<q[2]+r*.8) for q in s])<.22,(.24,.20,.08)))) for k,s in enumerate(S) if s]
@job("fruit",126,13.4,3.0,122,yaw=-.20)
def fruit():
    c=(.70,.44,.22); P=[(lambda p:np.minimum.reduce([bx(0,sy*3.6,.3+i*1.7,4.9,.2,1.4,.1)(p) for sy in (-1,1) for i in range(3)]+[bx(sx*4.7,0,.3+i*1.7,.2,3.6,1.4,.1)(p) for sx in (-1,1) for i in range(3)]),wood(c,0),"wood"),(bx(0,0,.2,4.6,3.4,3.4,.1),wood((.30,.18,.10),0)),(lambda p:np.minimum.reduce([bx(sx*4.6,sy*3.6,0,.42,.42,5.6,.1)(p) for sx in (-1,1) for sy in (-1,1)]),wood(tuple(1.15*x for x in c),2),"wood")]
    return P+heap(5.0,5,4,1.15,np.random.RandomState(2),3.5,2.4)
@job("grill",128,14,4.0,108,se=.55,glim=[((-2.5,0,5.6),(1,.42,.12),1.4),((2.5,0,5.6),(1,.42,.12),1.4)])
def grill():
    g=np.random.RandomState(4); sk=[(-4.4+i*1.76) for i in range(6)]; M_=[(x,-1.7+j*1.15,6.15) for x in sk for j in range(4)]
    return [(cut(bx(0,0,3.0,6.0,2.9,2.9,.2),bx(0,0,3.8,5.6,2.5,4,.1)),paint((.20,.19,.23),.56),"dent"),(rods(*[((sx*5.2,sy*2.2,0),(sx*5.0,sy*2.0,3.2),.32) for sx in (-1,1) for sy in (-1,1)]),plain((.16,.15,.19),.6)),(lambda p:rbox(p,(0,0,4.4),(5.5,2.4,.55),.2)-.55*(fbm(p*1.3,3)-.5),lambda p,N,ao:(lambda f:(mixc(W((.10,.06,.06)),W((.5,.12,.04)),f),.1,10,mixc(W((.02,0,0)),W((1,.40,.08)),f)))(ss(.45,.62,fbm(p*1.1+3,3))),"stone"),(rods(*[((x,-3.4,6.15),(x,4.2,6.15),.14) for x in sk]),steel()),(lambda p:np.minimum.reduce([ell(p,q,(.72,.62,.62)) for q in M_]),deco(plain((.58,.27,.13),.7,26,.7),(lambda p,N:fbm(p*1.6,2)>.60,(.26,.10,.05))),"stone")]
@job("melon",104,12,3.2,96)
def melon():
    s=lambda p,N:(lambda a:np.abs(((a/(2*np.pi)*11+.25*(fbm(p*1.1,3)-.5))%1)-.5)<.17)(np.arctan2(p[:,2]-3.9,p[:,1])); return [(eg((0,0,3.9),(5.1,4.0,3.9)),deco(plain((.38,.68,.30),1.1,46,.4),(s,(.08,.27,.12)))),(rods(((5.0,0,4.4),(5.8,.2,5.2),.24)),plain((.45,.40,.18)))]
@job("cart",150,15.4,6.6,164,se=.42)
def cart():
    c=(.72,.42,.20); aw=lambda p:np.maximum(np.abs(p[:,2]-12.4-.36*(3.6-np.abs(p[:,1]))+.0)-.18,np.maximum(np.abs(p[:,0])-6.4,np.abs(p[:,1])-4.2))*.75; fr=lambda p:np.maximum(np.abs(np.abs(p[:,1])-4.2)-.16,np.maximum(np.abs(p[:,0])-6.4,np.maximum(p[:,2]-12.3,10.9+.55*np.abs(np.cos(p[:,0]/12.8*2*np.pi*3.5))-p[:,2])))*.7
    st=(lambda p,N:((p[:,0]+6.4)/12.8*7%1)<.5,(.97,.95,.96)); P=[(cut(bx(0,0,2.4,5.8,3.4,3.6,.2),bx(0,0,5.0,5.4,3.0,3,.1)),wood(c,0),"wood"),(bx(0,3.45,5.4,6.0,.22,.7,.1),wood((.90,.62,.32),0)),(lambda p:np.minimum(cyl((-3.4,3.8,1.9),1,1.9,.3,.15)(p),cyl((3.4,3.8,1.9),1,1.9,.3,.15)(p)),deco(rubber(),(lambda p,N:(lambda x:np.hypot(x,p[:,2]-1.9)<1.45)(np.abs(p[:,0])-3.4),(.80,.56,.30)),(lambda p,N:(lambda x,z:(np.hypot(x,z)<1.3)&(np.abs(((np.arctan2(z,x)/(2*np.pi)*8)%1)-.5)<.36))(np.abs(p[:,0])-3.4,p[:,2]-1.9),(.20,.12,.08)))),(rods(*[((sx*5.6,sy*3.2,5),(sx*5.6,sy*3.2,12.4),.26) for sx in (-1,1) for sy in (-1,1)]),wood((.55,.32,.16),2)),(lambda p:np.minimum(aw(p),fr(p)),deco(cloth((.92,.24,.30)),st),"cloth")]
    return P+heap(5.6,6,3,1.05,np.random.RandomState(8),4.2,1.8)
@job("swing",120,13.6,5.2,130,se=.42)
def swing(): return [(rods(*[q for sx in (-5,5) for q in (((sx-.6,2.2,0),(sx,0,11.8),.42),((sx-.6,-2.2,0),(sx,0,11.8),.42))]),paint((.24,.52,.84),.58)),(rods(((-5.2,0,11.8),(5.2,0,11.8),.5)),paint((1,.74,.22),.58)),(rods(((-2.0,0,11.6),(-2.2,.5,3.6),.16),((2.0,0,11.6),(1.8,.5,3.6),.16)),steel()),(bx(-.2,.5,3.1,2.8,1.1,.55,.2),wood((.86,.42,.30),0),"wood")]
@job("sofa",124,14.4,3.2,104,se=.55)
def sofa():
    c=(.80,.24,.50); q=cloth(c); return [(lambda p:np.minimum(rbox(p,(-2.4,.8,3.2),(2.45,2.7,1.2),.75),rbox(p,(2.4,.8,3.2),(2.45,2.7,1.2),.75)),cloth((.90,.34,.60)),"cloth"),(bx(0,.3,.8,5.8,3.0,2.2,.5),q,"cloth"),(lambda p:np.minimum(rbox(p,(-2.4,-2.0,6.0),(2.5,1.0,2.3),.8),rbox(p,(2.4,-2.0,6.0),(2.5,1.0,2.3),.8)),q,"cloth"),(lambda p:np.minimum(rbox(p,(-5.7,.3,3.2),(1.0,3.2,2.4),.9),rbox(p,(5.7,.3,3.2),(1.0,3.2,2.4),.9)),q,"cloth"),(turned(lambda p:rbox(p,(3.4,-.6,5.4),(1.3,.6,1.3),.5),.25,(3.4,0,0)),cloth((.96,.80,.28)),"cloth"),(rods(*[((sx*5,sy*2.6,0),(sx*5,sy*2.6,1.2),.36) for sx in (-1,1) for sy in (-1,1)]),wood((.4,.24,.14),2))]
@job("amp",122,13,3.8,130,yaw=-.30,se=.55)
def amp():
    h=[]; 
    for m in (-1,1):
        pts=[(0,0),(.25*m,1.3),(1.1*m,2.0),(2.1*m,1.7),(2.4*m,.8),(1.9*m,.2),(1.4*m,.6)]; h+=[((a[0],3.75,4.6+a[1]),(b[0],3.75,4.6+b[1]),.28) for a,b in zip(pts,pts[1:])]
    h.append(((0,3.75,2.0),(0,3.75,4.6),.28)); return [(bx(0,0,0,4.6,3.6,9.0,.35),paint((.14,.44,.56),.64,.6),"dent"),(rods(*h),glow((1,.80,.24),.62)),(rods(*[((sx*4.5,sy*3.5,.4),(sx*4.5,sy*3.5,8.7),.34) for sx in (-1,1) for sy in (-1,1)]),steel()),(rods(((-1.8,0,9.4),(1.8,0,9.4),.32),((-1.8,0,8.9),(-1.8,0,9.4),.32),((1.8,0,8.9),(1.8,0,9.4),.32)),rubber())]
# ---------- the track, the tower of lights, backstage, the arena
@job("chflag",120,14,6.4,140,se=.42)
def chflag():
    w=lambda p:.55*np.sin(p[:,0]*.95+.5); return [(rods(((-5.0,0,0),(-5.0,0,14.6),.36)),steel()),(cy(-5.0,0,0,1.6,.8,.25),rubber()),(lambda p:np.maximum(np.abs(p[:,1]-w(p))-.14,np.maximum(np.abs(p[:,0]+.3)-4.6,np.abs(p[:,2]-11.2-.3*np.sin(p[:,0]*.7))-3.0))*.7,deco(cloth((.94,.93,.97)),(lambda p,N:(np.floor((p[:,0]+4.9)/1.533)+np.floor((p[:,2]-8.2-.3*np.sin(p[:,0]*.7))/1.5))%2<1,(.08,.07,.12))),"cloth")]
@job("rack",118,12.6,4.7,146,yaw=-.32,se=.5)
def rack():
    P=[(bx(0,0,0,4.5,3.6,11.0,.3),paint((.32,.36,.58),.70),"dent")]; P.append((lambda p:np.minimum.reduce([bx(0,3.45,1.1+i*2.4,3.8,.32,1.9,.12)(p) for i in range(4)]),deco(plain((.08,.10,.22),.9),(lambda p,N:(N[:,1]>.5)&(p[:,0]<1.4)&(np.abs(((p[:,2]/.5)%1)-.5)<.2)&(p[:,0]>-3.3),(.22,.26,.46)))))
    P.append((lambda p:np.minimum.reduce([np.linalg.norm(p-V(2.0+k*.75,3.85,2.1+i*2.4),axis=1)-.24 for i in range(4) for k in (0,2)]),glow((.35,1,.62),.9))); P.append((lambda p:np.minimum.reduce([np.linalg.norm(p-V(2.75,3.85,2.1+i*2.4),axis=1)-.24 for i in range(4)]),glow((1,.80,.25),.9))); return P
def filmcam(d):
    P=[(rods(*[((0,0,5.0),(4.0*np.cos(g),3.4*np.sin(g),.5),.34) for g in (.5,2.64,4.71)]),plain((.14,.13,.19),.7)),(lambda p:np.minimum.reduce([ell(p,(4.0*np.cos(g),3.4*np.sin(g),.55),(.62,.62,.55)) for g in (.5,2.64,4.71)]),rubber()),(bx(-.4*d,0,5.4,3.5,1.9,4.2,.45),paint((.22,.19,.36),.70,.8),"dent"),(cyl((4.0*d,0,7.4),0,1.35,1.4,.2),plain((.12,.11,.16),.9)),(cyl((5.4*d,0,7.4),0,1.8,.5,.15),steel((.5,.5,.6))),(eg((5.6*d,0,7.4),(.55,1.45,1.45)),glow((.45,.85,1),.55)),(lambda p:np.minimum(cyl((-2.2*d,0,11.0),1,1.75,.5,.2)(p),cyl((1.4*d,0,11.0),1,1.75,.5,.2)(p)),deco(plain((.20,.18,.30),.9),(lambda p,N:(lambda x:np.hypot(x,p[:,2]-11.0)<.5)(np.abs(p[:,0]+.4*d)-1.8),(.86,.84,.95)))),(eg((-2.8*d,1.95,8.6),(.36,.3,.36)),glow((1,.2,.26),1.1))]; return P
job("cam",128,14,6.0,140,se=.45)(lambda:filmcam(1))
@job("cable",110,12.4,.9,86)
def cable():
    return [(lambda p:np.minimum.reduce([tor((.2*np.sin(i*2),.2*np.cos(i*2.4),.5+i*.85),2,4.2-.28*i,.48)(p) for i in range(4)]),deco(rubber((.14,.12,.18)),(lambda p,N:np.abs(p[:,2]-1.35)<.5,(1,.66,.22)))),(rods(((3.8,1.6,.5),(5.0,3.0,.4),.46)),rubber((.14,.12,.18))),(rods(((5.0,3.0,.45),(5.4,3.5,.45),.62)),steel())]
@job("mike",84,9.6,6.6,148,se=.40)
def mike(): return [(cy(0,0,0,2.8,.8,.3),plain((.15,.14,.2),.8)),(rods(((0,0,.6),(0,0,11.4),.34)),steel()),(lean(lambda p:np.minimum(ell(p,(0,0,13.6),(1.35,1.35,1.55)),9),.35,(0,0,11.4)),deco(steel((.80,.80,.90),1.2),(lambda p,N:((p[:,0]*1.9+p[:,2]*1.9)%1<.2)|((p[:,0]*1.9-p[:,2]*1.9)%1<.2),(.30,.29,.36)))),(lean(rods(((0,0,10.6),(0,0,12.5),.78)),.35,(0,0,11.4)),plain((.12,.11,.16),.9))]
@job("neoncube",126,13.4,3.0,120,yaw=-.30,glim=[((0,7,4),PINK,1.0),((-9,5,8),BLUE,.6)])
def neoncube():
    e=4.55; f=3.75; return [(bx(0,0,0,4.6,3.8,7.6,.3),deco(plain((.12,.10,.20),1.1,60),(lambda p,N:(N[:,1]>.5)&(np.abs(np.hypot(p[:,0],p[:,2]-3.7)-1.5)<.2),(1,.80,.28),.6)),"dent"),(rods(((-e,f,.7),(e,f,.7),.24),((-e,f,7.2),(e,f,7.2),.24),((-e,f,.7),(-e,f,7.2),.24),((e,f,.7),(e,f,7.2),.24),((e,-f,7.3),(e,f,7.3),.2),((-e,-f,7.3),(-e,f,7.3),.2)),glow((1,.46,.80),1.05))]
@job("bowl",100,10.6,2.8,92,glim=[((0,0,6.5),(1,.48,.14),1.6)])
def firebowl(): return [(cut(cone(0,0,1.8,2.2,4.2,3.4),cone(0,0,2.6,2.0,4.0,3.2)),deco(steel((.62,.46,.34),1.0),(lambda p,N:np.abs(p[:,2]-4.7)<.22,(1,.74,.30))),"dent"),(cy(0,0,0,2.9,.7,.25),plain((.24,.18,.22),.6)),(cy(0,0,.4,1.0,2.0,.1),plain((.24,.18,.22),.6)),(lambda p:cy(0,0,3.2,3.3,1.0,.2)(p)-.5*(fbm(p*1.2,3)-.5),glow((1,.50,.12),.8),"stone")]
# ---------- what moves
def kart(c):
    st=(lambda p,N:(np.abs(p[:,1])<.55)&(N[:,2]>.3),(.98,.96,.95)); body=lambda p:smin(rbox(p,(0,0,2.2),(6.0,2.5,1.1),.8),ell(p,(2.6,0,2.6),(3.4,2.3,1.4)),.5)
    return [(body,deco(paint(c,.74,1.3),st)),(lambda p:rbox(p,(-1.2,0,3.9),(2.3,1.9,1.5),1.0),deco(plain((.55,.86,1),1.6,80,.2,.12),(lambda p,N:(N[:,2]>.75),c),(lambda p,N:np.abs(p[:,0]+1.2)<.24,c))),(lambda p:np.minimum.reduce([cyl((x,y,1.45),1,1.55,.62,.35)(p) for x in (-3.7,3.7) for y in (-2.5,2.5)]),deco(rubber(),(lambda p,N:(np.hypot(np.abs(p[:,0])-3.7,p[:,2]-1.45)<.82)&(np.abs(p[:,1])>2.9),(.86,.86,.95)))),(lambda p:np.minimum.reduce([ell(p,(5.9,y,2.5),(.35,.55,.42)) for y in (-1.5,1.5)]),glow((1,.96,.78),1.0)),(bx(-5.6,0,3.5,.45,2.4,.4,.15),paint(c,.74,1.2)),(rods(((-5.6,-1.6,2.8),(-5.6,-1.6,3.6),.2),((-5.6,1.6,2.8),(-5.6,1.6,3.6),.2)),steel())]
job("kart0",134,14.6,2.0,80,se=.5)(lambda:kart((.92,.20,.26))); job("kart1",134,14.6,2.0,80,se=.5)(lambda:kart((1,.72,.12)))
@job("bolid",160,18,2.2,78,se=.5)
def bolid():
    c=(.95,.20,.62); st=(lambda p,N:(np.abs(p[:,1])<.42)&(N[:,2]>.3),(1,.92,.40)); return [(lambda p:smin(ell(p,(1.0,0,1.9),(6.8,1.35,1.15)),rbox(p,(-2.6,0,2.0),(3.0,2.2,1.0),.7),.8),deco(paint(c,.76,1.4),st)),(eg((-.8,0,3.0),(1.9,1.15,1.1)),plain((.40,.82,1),1.8,80,.2,.16)),(lambda p:np.minimum.reduce([cyl((x,y,1.7),1,1.75,.85,.4)(p) for x in (-4.2,3.6) for y in (-3.1,3.1)]),deco(rubber(),(lambda p,N:(np.minimum(np.hypot(p[:,0]+4.2,p[:,2]-1.7),np.hypot(p[:,0]-3.6,p[:,2]-1.7))<.9)&(np.abs(p[:,1])>3.6),(.45,.88,1),.4))),(rods(((3.6,-2.8,1.7),(3.6,2.8,1.7),.24),((-4.2,-2.8,1.7),(-4.2,2.8,1.7),.24)),steel()),(bx(7.0,0,.7,.75,3.4,.3,.12),paint(c,.76,1.2)),(bx(-6.4,0,4.3,.8,3.0,.35,.15),paint((1,.80,.22),.76,1.2)),(rods(((-6.0,-1.2,2.4),(-6.4,-1.2,4.4),.2),((-6.0,1.2,2.4),(-6.4,1.2,4.4),.2)),steel())]
@job("wheel",112,10.6,0,112,se=.02)
def wheel():
    r=lambda p:np.hypot(p[:,0],p[:,2]); a=lambda p:np.arctan2(p[:,2],p[:,0]); tr=lambda p:cyl((0,0,0),1,4.7,1.6,.7)(p)-.10*(np.abs(((a(p)/(2*np.pi)*30)%1)-.5)<.32)*(r(p)>4.2)
    return [(cut(tr,cyl((0,2,0),1,2.9,1.2,.1)),rubber(),"rubber"),(cyl((0,.9,0),1,2.85,.25,.1),plain((.10,.10,.14),.7)),(lambda p:np.maximum(np.maximum(np.abs(((a(p)/(2*np.pi)*5+.5)%1)-.5)*2*np.pi/5*r(p)-.52,r(p)-2.7),np.abs(p[:,1]-1.2)-.35)*.7,steel()),(tor((0,1.45,0),1,2.72,.26),steel()),(cyl((0,1.4,0),1,.85,.35,.2),steel((1,.78,.34)))]
def cat(k):
    """a black cat that walks; k: which of the eight steps"""
    t=k/8*2*np.pi; L=[]; 
    for x,y,ph in ((-2.6,.65,0),(-2.4,-.65,np.pi),(2.4,.65,np.pi*1.25),(2.5,-.65,np.pi*.25)):
        s=np.sin(t+ph); u=max(0,np.cos(t+ph)); foot=(x+1.7*s,y,.45+1.0*u); knee=(x+.75*s+(.35 if x>0 else -.55)*(.6+u*.6),y,2.1+.35*u); L+=[((x,y,3.9),knee,.62),(knee,foot,.42),(foot,(foot[0]+.45,y,foot[2]-.05),.42)]
    b=.18*np.sin(2*t); hd=(5.0,.1,6.3+b); w=.5*np.sin(t); T=[(-3.6,0,4.8+b),(-5.2,.1*w,5.0+b),(-6.2,.5*w,6.2),(-6.4,.9*w,7.8),(-5.8,1.2*w,9.0)]
    fur=lambda p,N,ao:(lambda f:(tone((.20,.18,.30),f,.6),.7,16,W((.62,.20,.62))*((1-np.clip(N@(-FV),0,1))**2.2)[:,None]+W((.03,.03,.06))))(fbm(p*V(1.2,3,3),3))
    body=lambda p:smin(smin(ell(p,(-2.0,0,4.4+b),(2.3,1.35,1.55)),ell(p,(1.9,0,4.5+b),(2.4,1.3,1.6)),.9),smin(capsule(p,(2.8,0,4.9+b),(4.4,0,5.9+b),1.0,.95),smin(ell(p,hd,(1.45,1.3,1.25)),ell(p,(hd[0]+1.1,.15,hd[2]-.42),(.75,.7,.55)),.3),.5),.6)
    ear=lambda p:np.minimum.reduce([np.maximum(capsule(p,(hd[0]-.1,y,hd[2]+.8),(hd[0]+.05,y*1.25,hd[2]+2.05),.62,.08),0*p[:,0]-9) for y in (-.72,.72)])
    return [(lambda p:smin(smin(body(p),capsm(p,L),.45),smin(ear(p),capsm(p,[(T[i],T[i+1],.44-.03*i) for i in range(4)]),.05),.25)*.85,fur,"cloth"),(lambda p:np.minimum(ell(p,(hd[0]+.95,.86,hd[2]+.22),(.30,.26,.34)),ell(p,(hd[0]+1.22,-.45,hd[2]+.22),(.26,.26,.32))),glow((1,.86,.26),1.0)),(tor((hd[0]-1.15,0,hd[2]-.75),0,1.05,.20),glow((1,.28,.66),.7))]
for _i in range(8): job(f"cat{_i}",108,15.6,4.2,82,se=.30)(lambda i=_i:cat(i))
@job("tlight",92,11.4,15.4,280,se=.30)
def tlight(): return [(cy(0,0,0,3.0,1.0,.4),paint((.20,.19,.30),.66),"dent"),(rods(((0,0,.8),(0,0,16),.72)),paint((.26,.25,.38),.66),"dent"),(cut(cut(bx(0,0,15.2,4.3,2.4,16.6,1.3),cyl((0,2.6,27.6),1,2.9,.7)),cyl((0,2.6,19.4),1,2.9,.7)),paint((.17,.15,.27),.72,.9),"dent"),(eg((0,1.7,27.6),(2.8,.8,2.8)),plain((.34,.08,.12),1.6,70,.2,.05)),(eg((0,1.7,19.4),(2.8,.8,2.8)),plain((.07,.28,.18),1.6,70,.2,.05))]+[(lambda p,z=z:np.maximum(np.abs(np.hypot(p[:,0],p[:,2]-z)-3.15)-.16,np.maximum(np.maximum(z+.2-p[:,2],2.0-p[:,1]),p[:,1]-4.4))*.8,paint((.17,.15,.27),.72,.9)) for z in (27.6,19.4)]
@job("beamer",78,8.4,4.4,112,se=.45)
def beamer(): return [(cy(0,0,0,3.0,1.0,.35),paint((.20,.18,.32),.68),"dent"),(cy(0,0,.8,1.7,5.0,.2),steel((.66,.66,.80))),(lambda p:ell(p,(0,0,7.2),(2.5,2.3,2.1)),paint((.20,.18,.32),.72,1.0),"dent"),(tor((0,0,7.2),2,2.4,.26),steel()),(eg((0,1.6,7.4),(1.2,1.0,1.0)),glow((1,.24,.30),1.0))]
@job("mcart",270,32.5,6.6,152,se=.42)
def mcart():
    """the cart on the rails that takes the asyks away"""
    c=(.80,.17,.22); from_=[(-10.5,-.8,.5),(-5.6,.9,-.4),(-.6,-.7,.3),(4.6,.8,-.6),(9.6,-.6,.4)]
    tub=lambda p:np.maximum(np.maximum(np.abs(p[:,0])-np.interp(p[:,2],[3.4,11.6],[11.6,14.6]),np.abs(p[:,1])-np.interp(p[:,2],[3.4,11.6],[3.6,4.8])),np.maximum(3.4-p[:,2],p[:,2]-11.6))*.78-.2
    hole=lambda p:np.maximum(np.maximum(np.abs(p[:,0])-np.interp(p[:,2],[3.4,11.6],[11.0,14.0]),np.abs(p[:,1])-np.interp(p[:,2],[3.4,11.6],[3.0,4.2])),4.4-p[:,2])*.78
    def bones(p):
        d=np.full(len(p),99.,F)
        for x,y,a in from_: q=(p-V(x,y,11.6))@rotz(a); d=np.minimum(d,smin(smin(ell(q,(-1.9,0,0),(1.5,1.35,1.5)),ell(q,(1.9,0,0),(1.5,1.35,1.5)),.3),ell(q,(0,0,0),(2.3,1.05,1.0)),.8))
        return d
    return [(cut(tub,hole),deco(paint(c,.60,.9),(lambda p,N:(np.abs(p[:,2]-7.4)<.6)&(N[:,1]>.4),(.97,.80,.34))),"dent"),(rods(*[((sx*14.7,sy*4.9,11.7),(-sx*14.7,sy*4.9,11.7),.42) for sx in (1,) for sy in (-1,1)]+[((sx*14.7,-4.9,11.7),(sx*14.7,4.9,11.7),.42) for sx in (-1,1)]),steel()),(bx(0,0,8.8,13.0,3.2,1.2,.2),wood((.28,.18,.12),0)),(bones,lambda p,N,ao:(tone((.95,.88,.70),fbm(p*.9,3),.3),.35,30,0*p),"wood"),(lambda p:np.minimum(cyl((-8.4,3.6,2.5),1,2.5,.5,.2)(p),cyl((8.4,3.6,2.5),1,2.5,.5,.2)(p)),steel((.52,.54,.66))),(lambda p:np.minimum(cyl((-8.4,4.1,2.5),1,1.0,.35,.2)(p),cyl((8.4,4.1,2.5),1,1.0,.35,.2)(p)),steel((1,.78,.34))),(bx(0,0,2.6,12.2,2.6,1.2,.2),plain((.16,.14,.24),.5)),(eg((14.4,2.6,7.4),(1.0,1.3,1.3)),glow((1,.95,.75)))]
@job("sub",230,27,0,200,se=.84)
def sub():
    """a loudspeaker sunk into the dance floor"""
    r=R2; ring=lambda p:np.hypot(np.maximum(np.abs(r(p)-11.7)-.9,0),p[:,2]-.1)-.55; cone_=lambda p:np.abs(p[:,2]+.4-(-2.6+2.4*ss(2.5,10.8,r(p))+.5*np.exp(-((r(p)-10.0)/.5)**2)))*.8+np.maximum(r(p)-11.2,0)-.12; dome=eg((0,0,-2.4),(3.6,3.6,2.2))
    return [(ring,deco(paint((.27,.22,.44),.68,1.0),(lambda p,N:np.abs(r(p)-11.0)<.2,(.70,.55,1),.6)),"dent"),(cone_,deco(plain((.15,.13,.23),.7,24,.4),(lambda p,N:np.abs(((r(p)-3.6)%1.9)-.95)<.12,(.24,.20,.38)))),(dome,plain((.52,.40,.86),1.3,60,.3,.18)),(lambda p:np.minimum.reduce([ell(p,(11.7*np.cos(a),11.7*np.sin(a),.6),(.42,.42,.3)) for a in np.arange(8)*np.pi/4+.2]),steel())]
# ---------- the river in spring (265-268) and the shields of the guards (273-276): redrawn, they live here with the rest
def floe(k):
    """a sheet of ice seen from above: snow on it, clear blue ice along the edge; k=3: a broken one"""
    g=np.random.RandomState(20+k); m=7+k%2; a=np.sort((np.arange(m)+g.uniform(-.28,.28,m))/m*2*np.pi); r=9.15*g.uniform(.90,1.06,m); X=np.stack([np.cos(a)*r,np.sin(a)*r],1).astype(F)
    def edge(p):
        d=np.full(len(p),-99.,F); w=.5*(fbm(p*V(.55,.55,0)+k*5,3)-.5)*2.2
        for i in range(m): A=X[i]; B=X[(i+1)%m]; t=(B-A)/np.linalg.norm(B-A); d=np.maximum(d,(p[:,0]-A[0])*t[1]-(p[:,1]-A[1])*t[0])
        return d+w
    crk=lambda p:np.minimum.reduce([np.abs((p[:,0]-c)*np.sin(t)-p[:,1]*np.cos(t)+2.2*(vnoise(p*V(.45,.45,0)+t*3)-.5)) for t,c in ((.35,.5),(1.5,-1.0),(2.5,1.2))])
    top=lambda p:.9+.5*ss(.6,3.4,-edge(p))
    D=(lambda p:np.maximum.reduce([edge(p),p[:,2]-top(p),-1.4-p[:,2]])*.62) if k<3 else (lambda p:np.maximum.reduce([edge(p),p[:,2]-top(p),.62-crk(p),-1.4-p[:,2]])*.55)
    bump=lambda p:.42*(fbm(p*.42+3*k,2)-.5)*ss(1.0,2.6,-edge(p))+.035*(vnoise(p*3.2)-.5)*ss(1.4,3,-edge(p))
    def mat(p,N,ao):
        e=-edge(p); f=fbm(p*.45+4*k,4); ice=mixc(W((.34,.66,.82)),W((.66,.90,.97)),ss(.2,.8,f)); sn=mixc(W((.84,.91,.97)),W((1,1,1)),ss(.3,.7,f)); q=ss(1.1,2.3,e+1.6*(f-.5)); a=mixc(ice,sn,q); vein=ss(.05,.0,np.abs(fbm(p*V(.26,.26,0)+9+k,3)-.5))*q; a=mixc(a,W((.50,.78,.90)),vein*.75); return a,.25+.95*(1-q),54,a*.07
    return render(D,mat,176,152,21.,se=.84,off=(0,0),bump=bump,relax=.8,sun=LIT,sky=(.52,.60,.74),ground=(.40,.52,.66))
for _i in range(4): SIZE[f"float{_i}"]=(21,0,0,160); JOBS[f"float{_i}"]=lambda i=_i:floe(i)
def shield(i):
    """a curved shield of leather and bronze, 16 ways to look; it stands on the arc that the rules know"""
    m=2*np.pi*i/16; h=.82; Rm=rotz(m)
    q=lambda p:p@Rm; an=lambda q:np.arctan2(q[:,1],q[:,0])
    def D(p): c=q(p); r=np.hypot(c[:,0],c[:,1]); t=an(c); hh=6.3-1.9*np.clip(t/h,-1.05,1.05)**4; return np.maximum(np.maximum(np.abs(r-7.1)-.30,(np.abs(t)-h)*r*.9),np.maximum(p[:,2]-hh,-p[:,2]))*.8-.16-.55*np.exp(-((np.hypot(t*7.1,p[:,2]-3.1))/1.05)**2)*(r>7.1)-.16*(np.minimum(np.abs(p[:,2]-hh),np.abs(p[:,2]-.3))<.42)
    bump=lambda p:.12*(fbm(p*1.4,4)-.5)
    def mat(p,N,ao):
        c=q(p); r=np.hypot(c[:,0],c[:,1]); t=an(c); hh=6.3-1.9*np.clip(t/h,-1.05,1.05)**4; f=fbm(p*.8,4); a=mixc(W((.40,.19,.08)),W((.74,.42,.19)),f); rim=(np.minimum(np.abs(p[:,2]-hh)-.12,np.abs(p[:,2]-.3))<.42)|(np.abs(np.abs(t)-h)*r<.45); bo=(np.hypot(t*7.1,p[:,2]-3.1)<1.15)&(r>7.0); st=(np.hypot(np.abs(t)*7.1-3.4,p[:,2]-3.1)<.52)&(r>7.0); ri=(np.abs(np.hypot(t*7.1,p[:,2]-3.1)-1.85)<.20)&(r>7.0)
        me=rim|bo|st|ri; b=tone((1,.74,.30),f,.4); a=np.where(me[:,None],b*.72,a); return a,np.where(me,1.4,.12),40,chrome(N,V(0,-(1-.84**2)**.5,-.84),V(1,.76,.36),(0,0,0))*me[:,None]*.28
    return render(D,mat,120,138,18.,se=.84,off=(0,1.4),bump=bump,relax=.8,sun=LIT,sky=(.46,.47,.52),ground=(.34,.31,.27))
for _i in range(16): SIZE[f"shld{_i}"]=(18,0,1.4,120); JOBS[f"shld{_i}"]=lambda i=_i:shield(i)
if __name__=="__main__":
    OUT=sys.argv[1]; open(OUT+"/more.txt","w").write(repr(SIZE)); L=sys.argv[2:] or list(JOBS)
    for n in L: img(JOBS[n]()).save(f"{OUT}/{n}.png"); print(n,flush=True)
