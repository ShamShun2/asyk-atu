"""the things of the fourth part of the land of games, all of our own: dust that has eyes, bricks, a roll of felt, lamps, the hook of the machine, presents, a puck and its keepers. usage: gameart4.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
from things import W,mixc
from mats import chrome
from gameart import SK,SF,fv
from gameart2 import horns
R2=lambda p:np.hypot(p[:,0],p[:,1])
def eyes(p,C,R,d,r,look):      # white eyes with a dark middle on a round body: distance of the balls and what colour they are
    a=[np.linalg.norm(p-V(C[0]+m*d,C[1]+R*.72,C[2]+R*.52),axis=1)-r for m in (-1,1)]; return np.minimum(*a)
def mote(k):
    """a ball of dust: grey, fluffy, surprised; k=1 is a dense one with a patch"""
    se=.66; R=[2.9,3.2][k]; c=[((.36,.36,.46),(.78,.78,.90)),((.20,.18,.30),(.52,.48,.68))][k]; C=(0,0,R*.95)
    rng=np.random.RandomState(3+k); d=norm(rng.normal(size=(46,3)).astype(F)); d[:,2]=np.abs(d[:,2])*.9-.15; d=norm(d); L=R+.1+rng.rand(46)*.75
    def hair(p):
        m=np.full(len(p),99.,F)
        for a,l in zip(d,L): m=np.minimum(m,capsule(p,C,tuple(a*l+V(*C)),1.0,.34))
        return m
    body=lambda p:smin(ell(p,C,(R,R*.95,R*.92))+.9*(fbm(p*1.5,4)-.5),hair(p),.7); ey=lambda p:eyes(p,C,R,1.25,.92,0); feet=lambda p:np.minimum(ell(p,(-1.3,R*.55,.45),(.9,1.1,.5)),ell(p,(1.3,R*.55,.45),(.9,1.1,.5)))
    D=lambda p:np.minimum(np.minimum(body(p),ey(p)),feet(p))*.62
    def mat(p,N,ao):
        f=fbm(p*1.6,4); a=mixc(W(c[0]),W(c[1]),ss(.25,.75,f*.6+ss(0,R*2,p[:,2])*.4)); g=np.full(len(p),14.,F); s=np.full(len(p),.12,F)
        if k: a=np.where((np.abs(p[:,0]-1.2)<1.1)[:,None]&(p[:,2]>R*1.55)[:,None],W((.66,.34,.30)),a)
        E=ey(p)<.05; q=np.minimum(*[np.linalg.norm(p-V(m*1.25,C[1]+R*.72+.75,C[2]+R*.52+.35),axis=1) for m in (-1,1)]); a=np.where(E[:,None],W((.98,.98,1.)),a); a=np.where((E&(q<.62))[:,None],W((.05,.04,.08)),a); s=np.where(E,1.4,s); g=np.where(E,70.,g); a=np.where((feet(p)<.05)[:,None],W((.24,.22,.34)),a); return a,s,g,a*np.where(E,.25,.05)[:,None]
    return render(D,mat,150,150,9.4,se=se,off=(0,2.2),relax=.65,**SF)
def cloud():
    """the big one: a heap of dust that would rather sleep"""
    se=.66; B=[(0,0,4.2,4.9),(-4.8,.4,3.2,3.6),(4.9,.6,3.1,3.5),(-2.4,-1.6,6.4,3.4),(2.8,-1.4,6.2,3.3),(-7.4,.8,2.2,2.2),(7.6,.9,2.1,2.1),(0,2.4,2.4,3.0)]
    def body(p):
        m=None
        for x,y,z,r in B: d=np.linalg.norm(p-V(x,y,z),axis=1)-r; m=d if m is None else smin(m,d,1.1)
        return m+.55*(fbm(p*.55,3)-.5)+.35*(np.abs(fbm(p*1.1+5,3)-.5))
    E=[(-2.1,4.3,5.2),(2.1,4.3,5.2)]; ey=lambda p:np.minimum(*[ell(p,e,(1.35,1.1,1.2)) for e in E]); D=lambda p:np.minimum(body(p),ey(p))*.66
    def mat(p,N,ao):
        f=fbm(p*.7,4); a=mixc(W((.24,.23,.34)),W((.74,.74,.88)),ss(.2,.8,f*.5+ss(0,9,p[:,2])*.5)); e=ey(p)<.06; lid=p[:,2]>5.25; q=np.minimum(*[np.linalg.norm(p-V(x,y+1.0,z-.35),axis=1) for x,y,z in E]); a=np.where((e&~lid)[:,None],W((.98,.98,1.)),a); a=np.where((e&lid)[:,None],W((.42,.40,.56)),a); a=np.where((e&~lid&(q<.75))[:,None],W((.05,.04,.08)),a); m=(np.abs(p[:,0])<1.3)&(np.abs(p[:,2]-2.6+.12*p[:,0]**2)<.2)&(p[:,1]>3); a=np.where(m[:,None],W((.14,.10,.18)),a); return a,np.where(e,1.2,.10),np.where(e,60.,12.),a*.06
    return render(D,mat,290,220,21.5,se=se,off=(0,4.2),relax=.65,**SF)
def brick(k):
    """a glazed brick with a horn sign: 0 teal, 1 dark and double, 2 the dark one cracked, 3 a window with light in it, 4 iron"""
    se=.72; b=(4.85,2.6,1.55); c=[((.06,.40,.42),(.18,.74,.72)),((.40,.10,.08),(.74,.26,.16)),((.40,.10,.08),(.74,.26,.16)),((.90,.50,.10),(1.,.84,.40)),((.13,.14,.19),(.34,.36,.45))][k]
    def D(p):
        d=rbox(p,(0,0,b[2]),b,.55); h=horns(p[:,0],-p[:,1]+.35,.95)
        if k<3: d=np.where(p[:,2]>1,d+.16*np.exp(-(h/.2)**2),d)
        if k==2: v=np.abs(p[:,0]*.6+p[:,1]*.9+1.5*(fbm(p*.7,3)-.5)*2+.4); w=np.abs(p[:,0]*.9-p[:,1]*.7-1.6+1.4*(fbm(p*.8+4,3)-.5)*2); d=d+.55*np.exp(-(np.minimum(v,w)/.17)**2)
        if k==3: d=np.maximum(d,-rbox(p,(0,0,3.3),(3.7,1.6,.9),.3))
        if k==4: d=np.minimum(d,np.minimum.reduce([np.linalg.norm(p-V(x*3.8,y*1.6,3.1),axis=1)-.45 for x in (-1,1) for y in (-1,1)]))
        return d*.75
    def mat(p,N,ao):
        f=fbm(p*.8+k,4); a=mixc(W(c[0]),W(c[1]),ss(.2,.8,f*.5+.5*(p[:,2]>2.6)));
        if k<3: a=np.where((horns(p[:,0],-p[:,1]+.35,.95)<.17)[:,None]&(N[:,2]>.5)[:,None],W((1.,.82,.42)) if k else W((.92,1.,.94)),a)
        e=a*0
        if k==3: g=(np.abs(p[:,0])<3.7)&(np.abs(p[:,1])<1.6)&(p[:,2]<2.7); bar=(np.abs(p[:,0])<.22)|(np.abs(p[:,1])<.2); e=np.where((g&~bar)[:,None],W((1.,.72,.24))*.75,0); a=np.where(g[:,None],W((1.,.9,.6)),W((.52,.28,.10)))
        return a,1.0,46,e+chrome(N,fv(se),V(1,1,1),(0,0,0))*(.18 if k==4 else .07)
    return render(D,mat,190,130,11.6,se=se,off=(0,.9),**SK)
def roll():
    """a roll of felt lying across, tied with a red string"""
    se=.70; D=lambda p:np.maximum(np.hypot(p[:,1],p[:,2]-1.9)-1.85-.10*np.sin(np.arctan2(p[:,1],p[:,2]-1.9)*2+np.hypot(p[:,1],p[:,2]-1.9)*5)*(np.abs(p[:,0])>8)-.22*np.exp(-((np.abs(p[:,0])-5.2)/.3)**2)*-1,np.abs(p[:,0])-8.4)*.75
    def mat(p,N,ao):
        an=np.arctan2(p[:,1],p[:,2]-1.9); f=fbm(p*1.6,4); a=mixc(W((.86,.80,.66)),W((1.,.96,.86)),f); z=np.abs(((p[:,0]+80)%3.2)-1.6)*.75-np.abs(((an+9)%1.2)-.6); a=np.where((np.abs(z)<.16)[:,None]&(np.abs(p[:,0])<8.2)[:,None],W((.10,.46,.48)),a); a=np.where((np.abs(np.abs(p[:,0])-5.2)<.34)[:,None],W((.80,.14,.10)),a); r=np.hypot(p[:,1],p[:,2]-1.9); en=np.abs(p[:,0])>8.3; a=np.where((en&(np.sin(r*7+an)>.1))[:,None],W((.62,.52,.36)),a); return a,.14,12,a*.08
    return render(D,mat,300,90,18.4,se=se,off=(0,1.35),bump=lambda p:.12*(fbm(p*2.2,3)-.5),**SF)
def bulb(k):
    """a lamp of the garland"""
    se=.70; c=[(1.,.32,.24),(1.,.78,.20),(.26,.86,.52),(.28,.68,1.),(.92,.42,1.)][k]; C=V(0,0,2.5)
    glass=lambda p:np.linalg.norm(p-C,axis=1)-2.2; base=lambda p:np.maximum(R2(p)-1.35-.12*np.sin(p[:,2]*9),np.abs(p[:,2]-.35)-.6); D=lambda p:np.minimum(glass(p),base(p))*.85
    def mat(p,N,ao):
        g=glass(p)<base(p); a=np.where(g[:,None],W(c),W((.86,.62,.24))); n=np.clip(-(N@fv(se)),0,1); e=np.where(g[:,None],W(c)*(.35+.75*n[:,None]**2)+V(1,.95,.8)*.55*(n[:,None]**9),0); return a,1.6,90,e+chrome(N,fv(se),V(1,1,1),(0,0,0))*.10
    return render(D,mat,110,110,6.4,se=se,off=(0,1.6),**SK)
def hook(o):
    """the hook of the machine from above: three brass fingers under a red cap; o: open"""
    se=.76; rs=[7,1.6][0] if o else 3.2; an=[np.pi/2,np.pi/2+2.094,np.pi/2-2.094]
    def fing(p):
        m=np.full(len(p),99.,F)
        for a in an:
            c,s=np.cos(a),np.sin(a); r1,r2=(3.4,3.0) if o else (2.6,1.0); m=np.minimum(m,np.minimum(capsule(p,(c*.8,s*.8,6.4),(c*r1,s*r1,4.2),.62),capsule(p,(c*r1,s*r1,4.2),(c*r2,s*r2,1.0),.6,.34)))
        return m
    cap=lambda p:ell(p,(0,0,6.9),(2.3,2.3,1.5)); rod=lambda p:np.maximum(R2(p)-.45,np.abs(p[:,2]-9)-2.2); D=lambda p:np.minimum(np.minimum(fing(p),cap(p)),rod(p))*.8
    def mat(p,N,ao):
        q=cap(p)<np.minimum(fing(p),rod(p)); a=np.where(q[:,None],W((.86,.16,.12)),W((1.,.76,.30))); a=np.where((q&(np.abs(R2(p)-1.5)<.2))[:,None],W((1.,.9,.6)),a); return a,1.5,60,chrome(N,fv(se),V(1,1,1),(0,0,0))*.26
    return render(D,mat,170,190,11.,se=se,off=(0,4.2),**SK)
def gift(k):
    """a present in a box; 5 is an empty grey box, 6 is the golden asyk"""
    se=.70
    if k==6:
        D=lambda p:(smin(smin(ell(p,(-2.1,0,2.2),(1.8,2.3,2.0)),ell(p,(2.1,0,2.2),(1.8,2.3,2.0)),.7),rbox(p,(0,0,2.1),(2.6,1.5,1.4),.8),.8)-.0)*.8; mat=lambda p,N,ao:(np.zeros((len(p),3),F)+W((1.,.74,.20)),1.9,55,chrome(N,fv(se),V(1,1,1),(0,0,0))*.42); return render(D,mat,150,140,9.4,se=se,off=(0,1.6),bump=lambda p:.16*(fbm(p*.9,3)-.5),**SK)
    c,rb=[((.86,.20,.18),(1.,.84,.36)),((.10,.52,.56),(1.,.95,.86)),((.98,.70,.16),(.80,.16,.14)),((.32,.26,.74),(1.,.76,.30)),((.22,.62,.32),(1.,.94,.84)),((.42,.43,.50),(.60,.61,.68))][k]; h=[2.6,3.0,2.3,2.8,2.5,2.5][k]; r=rotz([.22,-.18,.10,-.26,.30,-.08][k]); X=V(0,0,0)
    box=lambda q:rbox(q,(0,0,h*.5),(2.7,2.5,h*.5),.3); lid=lambda q:rbox(q,(0,0,h+.25),(2.95,2.75,.55),.25); bow=lambda q:np.minimum(ell(q@rotz(.5),(-1.1,0,h+1.5),(1.35,.62,.8)),ell(q@rotz(-.5),(1.1,0,h+1.5),(1.35,.62,.8))) if k<5 else q[:,0]*0+99.
    D=lambda p:(lambda q:np.minimum(np.minimum(box(q),lid(q)),bow(q)))(p@r)*.8
    def mat(p,N,ao):
        q=p@r; f=fbm(p*.8,3); a=W(c)*(.82+.36*f[:,None]); t=(np.abs(q[:,0])<.55)|(np.abs(q[:,1])<.5); a=np.where((t|(bow(q)<.05))[:,None],W(rb),a)
        if k==5: a=np.where((np.abs(np.abs(q[:,0])-np.abs(q[:,1]))<.22)[:,None]&(q[:,2]>h)[:,None],W((.26,.27,.33)),W(c)*(.75+.4*f[:,None]))
        return a,.8,40,a*.06+chrome(N,fv(se),V(1,1,1),(0,0,0))*.05
    return render(D,mat,150,150,9.4,se=se,off=(0,2.2),**SK)
def puk():
    """the puck: a flat red thing with a horn sign and a rim that shines"""
    se=.76; D=lambda p:(np.maximum(R2(p)-3.45,np.abs(p[:,2]-.85)-.75)-.18+.14*np.exp(-((R2(p)-2.6)/.2)**2)*(p[:,2]>1))*.8
    def mat(p,N,ao):
        r=R2(p); a=np.zeros((len(p),3),F)+W((.90,.20,.10)); a=np.where((horns(p[:,0],-p[:,1]+.4,.9)<.2)[:,None]&(p[:,2]>1.2)[:,None],W((1.,.92,.74)),a); g=np.abs(r-2.6)<.24; e=np.where(g[:,None],W((1.,.62,.20))*.9,0); return a,1.3,60,e+chrome(N,fv(se),V(1,1,1),(0,0,0))*.08
    return render(D,mat,130,120,8.2,se=se,off=(0,.6),**SK)
def bat(k):
    """a keeper of the air table: a round foot with a knob"""
    se=.72; c=[(.94,.26,.16),(.16,.46,.96)][k]; D=lambda p:smin(np.maximum(R2(p)-4.0,np.abs(p[:,2]-.7)-.55)-.2+.25*np.exp(-((R2(p)-3.1)/.3)**2)*(p[:,2]>.9),smin(capsule(p,(0,0,1),(0,0,3.6),1.25,1.0),np.linalg.norm(p-V(0,0,4.2),axis=1)-1.6,.5),.8)*.8
    def mat(p,N,ao): r=R2(p); a=np.zeros((len(p),3),F)+W(c); g=(np.abs(r-3.1)<.3)&(p[:,2]<1.6); a=np.where(g[:,None],W((1.,.95,.84)),a); a=np.where((np.abs(p[:,2]-3.1)<.24)[:,None],W((1.,.82,.36)),a); return a,1.5,60,a*.08+chrome(N,fv(se),V(1,1,1),(0,0,0))*.10
    return render(D,mat,160,160,9.6,se=se,off=(0,1.2),**SK)
JOBS=dict(cloud=cloud,roll=roll,hook0=lambda:hook(0),hook1=lambda:hook(1),puk=puk,bat0=lambda:bat(0),bat1=lambda:bat(1),mote0=lambda:mote(0),mote1=lambda:mote(1))
for _i in range(5): JOBS[f"brk{_i}"]=lambda i=_i:brick(i); JOBS[f"bulb{_i}"]=lambda i=_i:bulb(i)
for _i in range(7): JOBS[f"gift{_i}"]=lambda i=_i:gift(i)
if __name__=="__main__":
    OUT=sys.argv[1]
    for n in sys.argv[2:]: img(JOBS[n]()).save(f"{OUT}/{n}.png"); print(n,flush=True)
