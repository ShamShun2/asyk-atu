"""the things of the road of Ер Төстік, part one: horses without riders, a foal, the head of the herd, a fishing boat, a post with a carved head, a clay ledge. usage: roadart.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
import things
from things import W,mixc,pick,legs,SKY
from cityart import rbox,cy,bx,make
COAT={'b':((.45,.23,.11),(.08,.055,.05)),'g':((.70,.68,.66),(.30,.28,.28)),'r':((.72,.42,.16),(.90,.80,.60)),'k':((.15,.11,.10),(.70,.10,.06)),'w':((.93,.90,.84),(.97,.95,.90))}
def horse(ph,c0,c1,foal=0):
    """a horse at a gallop"""
    L=1.22 if foal else 1; G=legs(ph,(-5.6,5.4,(0,.12,.5,.62)),1.7,8.6,9.4,1.05,.85,.75); hop=abs(np.sin(ph*2*np.pi))*1.1; O=V(0,0,hop); G=[(a+O*(a[2]>8.5),b,c,d) for a,b,c,d in G]
    def body(p): q=p-O; d=smin(ell(q,(-.4,0,10.8),(7.2,2.7,2.9)),ell(q,(-5.4,0,11.1),(3.5,2.8,3.3)),1.6); d=smin(d,ell(q,(5.0,0,10.8),(3.2,2.5,3.4)),1.4); d=smin(d,capsule(q,(6.0,0,12.0),(10.2,0,17.4),2.3,1.35),1.6); d=smin(d,capsule(q,(10.0,0,17.6),(13.7,0,15.2),1.45,.85),.8); return np.minimum(d,np.minimum(ell(q,(9.7,.8,19.2),(.45,.35,1.0)),ell(q,(9.7,-.8,19.2),(.45,.35,1.0))))
    mane=lambda p:np.minimum(ell((p-O-V(7.4,0,16.4))@np.array([[.63,0,.77],[0,1,0],[-.77,0,.63]],F),(0,0,0),(1.2,.6,4.3))+.6*(vnoise(p*V(1.2,2,2.4))-.5),capsule(p-O,(-8.4,0,12.6),(-14.4,0,9.0+hop),1.2,.55)+.6*(vnoise(p*V(.6,2.5,2.5))-.5))
    def leg(p):
        m=np.full(len(p),99.,F)
        for a,b,r1,r2 in G: m=np.minimum(m,capsule(p,a,b,r1,r2))
        return m
    eye=lambda p:np.minimum(np.linalg.norm(p-O-V(11.0,1.15,17.5),axis=1),np.linalg.norm(p-O-V(11.0,-1.15,17.5),axis=1))-.34
    fs=[body,mane,leg,eye]; D=lambda p:np.minimum.reduce([smin(body(p),leg(p),.7),mane(p),eye(p)])*.75
    def bump(p): i=pick(fs,p); return np.where(i==1,.4*(fbm(p*V(1,3,3),3)-.5),.09*(fbm(p*1.4,3)-.5))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*.6,4); T=[c0,c1,tuple(x*.9 for x in c0),(.04,.03,.03)]; a=np.stack([V(*t) for t in T])[i]; a=mixc(a,W(c1)*.9,((i==2)&(p[:,2]<5.5))*ss(6,3,p[:,2])*.75); a=np.where(((i==2)&(p[:,2]<2.2))[:,None],W((.10,.07,.06)),a); star=(i==0)*ss(.9,.5,np.hypot(p[:,0]-12.2,p[:,1]*1.4)); a=mixc(a,W((.95,.92,.86)),star*.8); return a*(1+.35*(f-.5))[:,None],np.where(i==3,.9,.26),24,0*a
    return render(D,mat,230,215,33.,se=.62,off=(-.2,8.6),bump=bump,relax=.85,**SKY)
def boat():
    """a fishing boat from the side, with a mast and a lantern"""
    def hull(p):
        k=np.clip(np.abs(p[:,0])/16.5,0,1); w=4.9*np.sqrt(np.clip(1-k*k,0,1))+.02; bot=.4+7.4*k**3; top=6.0+3.0*k**2.2; u=np.clip((p[:,2]-bot)/(top-bot+.01),0,1); return np.maximum(np.maximum(np.abs(p[:,1])-w*np.sqrt(np.clip(1-(1-u)**2,.0,1))-.05,np.maximum(bot-p[:,2],p[:,2]-top)),np.abs(p[:,0])-16.4)*.45
    def hole(p): k=np.clip(np.abs(p[:,0])/14.6,0,1); w=4.0*np.sqrt(np.clip(1-k*k,0,1)); return np.maximum(np.maximum(np.abs(p[:,1])-w,3.0-p[:,2]),np.abs(p[:,0])-14.2)*.6
    H=lambda p:np.maximum(hull(p),-hole(p)); rim=lambda p:np.maximum(np.maximum(hull(p)-.34,-hole(p)-.05),np.abs(p[:,2]-5.7-3.0*np.clip(np.abs(p[:,0])/16.5,0,1)**2.2)-.55)
    seats=lambda p:np.minimum(rbox(p,(-5,0,5.2),(1.1,3.6,.3),.1),rbox(p,(5,0,5.2),(1.1,3.6,.3),.1)); mast=lambda p:capsule(p,(1,0,3),(1,0,22),.42,.3); lamp=lambda p:np.linalg.norm((p-V(1,-.6,19.6))*V(1,1,.8),axis=1)-1.35; net=lambda p:ell(p,(-8.4,0,6.6),(3.4,2.6,1.7))+.5*(vnoise(p*2.2)-.5)
    fs=[H,rim,seats,mast,lamp,net]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def bump(p): i=pick(fs,p); return np.where(i==0,.14*np.abs(np.sin(p[:,2]*2.6))+.08*fbm(p*V(.6,1,4),3),np.where(i==5,.35*np.abs(np.sin(p[:,0]*3)*np.sin(p[:,2]*3+p[:,1]*3)),.06*fbm(p*2,3)))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*V(.4,.8,1.6)+3,4); T=[(.16,.55,.62),(.93,.80,.55),(.62,.40,.20),(.50,.32,.16),(1,.80,.36),(.70,.62,.42)]; a=np.stack([V(*t) for t in T])[i]; a=np.where(((i==0)&(p[:,2]<2.4+5.4*np.clip(np.abs(p[:,0])/16.5,0,1)**3))[:,None],W((.70,.16,.10)),a); worn=(i==0)*ss(.60,.68,fbm(p*1.1+7,4)); a=mixc(a,W((.60,.46,.32)),worn*.6); a=np.where((i==4)[:,None],a,np.clip(a*1.5,0,1)); e=np.where((i==4)[:,None],W((1,.72,.26))*.9,a*.30*(1+.5*(f-.5))[:,None]); return a*(1+.4*(f-.5))[:,None],np.where(i==0,.4,.15),26,e
    return render(D,mat,300,260,36.,se=.24,off=(0,10.5),bump=bump,relax=.8,**SKY)
def post():
    """a hitching post with a carved ram's head on top"""
    shaft=lambda p:np.hypot(p[:,0],p[:,1])-1.45-.12*np.cos(p[:,2]*3.2)*(p[:,2]>8); sh=lambda p:np.maximum(shaft(p),np.maximum(-p[:,2],p[:,2]-15)); top=lambda p:ell(p,(0,0,16.2),(1.9,1.7,1.9))
    def horns(p):
        m=np.full(len(p),99.,F)
        for s in (-1,1):
            q=[(0,0,17.2),(s*1.8,0,18.6),(s*3.6,0,18.2),(s*4.2,0,16.4),(s*3.1,0,15.4),(s*2.5,0,16.4)]
            for a,b in zip(q[:-1],q[1:]): m=smin(m,capsule(p,a,b,.62,.55),.2)
        return m
    band=lambda p:np.maximum(np.hypot(p[:,0],p[:,1])-1.85,np.abs(p[:,2]-11.6)-.9); base=lambda p:ell(p,(0,0,0),(3.6,3.4,1.5))+.4*(vnoise(p*1.3)-.5)
    fs=[sh,top,horns,band,base]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def bump(p): i=pick(fs,p); return np.where(i<3,.16*fbm(p*V(3,3,.5),4),.14*fbm(p*2,3))
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*V(1.6,1.6,.35),4); T=[(.52,.32,.17),(.60,.38,.20),(.93,.74,.36),(.70,.12,.08),(.46,.40,.33)]; a=np.stack([V(*t) for t in T])[i]; a=np.where(((i==3)&(np.abs(np.sin(np.arctan2(p[:,1],p[:,0])*5))<.4))[:,None],W((.95,.78,.36)),a); return a*(1+.7*(f-.5))[:,None],np.where(i==2,.7,.16),30,0*a
    return render(D,mat,170,300,15.,se=.55,off=(0,8.6),bump=bump,relax=.8,**SKY)
def wolf(ph,c0,c1,c2):
    """a wolf on the run: long, low, the tail straight behind"""
    G=legs(ph,(-5.0,4.8,(0,.12,.5,.62)),1.4,6.6,7.0,.95,.72,.62); hop=abs(np.sin(ph*2*np.pi))*.9; O=V(0,0,hop); G=[(a+O*(a[2]>6.4),b,c,d) for a,b,c,d in G]
    def body(p): q=p-O; d=smin(ell(q,(-.6,0,8.4),(6.6,2.1,2.2)),ell(q,(4.2,0,8.9),(3.6,2.4,2.9)),1.4); d=smin(d,ell(q,(-5.2,0,8.6),(2.9,2.0,2.4)),1.3); d=smin(d,capsule(q,(5.6,0,9.8),(8.6,0,11.8),2.3,1.7),1.4); d=smin(d,ell(q,(9.6,0,12.0),(2.2,1.75,1.75)),.8); d=smin(d,capsule(q,(10.6,0,11.6),(14.0,0,10.6),1.05,.62),.6); e=np.minimum(capsule(q,(8.8,.95,13.2),(8.3,1.15,15.4),.62,.12),capsule(q,(8.8,-.95,13.2),(8.3,-1.15,15.4),.62,.12)); return smin(d,e,.25)
    fur=lambda p:np.minimum(ell((p-O-V(5.6,0,10.2)),(0,0,0),(3.1,2.45,2.9))+.5*(vnoise(p*V(1.0,3.2,3.2))-.45),smin(capsule(p-O,(-7.4,0,8.8),(-11.2,0,8.2),.9,1.5),capsule(p-O,(-11.2,0,8.2),(-15.4,0,7.4),1.5,.35),.8)+.55*(vnoise(p*V(1.0,2.6,2.6))-.5))
    def leg(p):
        m=np.full(len(p),99.,F)
        for a,b,r1,r2 in G: m=np.minimum(m,capsule(p,a,b,r1,r2))
        return m
    eye=lambda p:np.minimum(np.linalg.norm(p-O-V(10.7,1.1,12.5),axis=1),np.linalg.norm(p-O-V(10.7,-1.1,12.5),axis=1))-.42; nose=lambda p:np.linalg.norm(p-O-V(14.4,0,10.9),axis=1)-.55
    fs=[body,fur,leg,eye,nose]; D=lambda p:np.minimum.reduce([smin(body(p),leg(p),.6),fur(p),eye(p),nose(p)])*.7
    def bump(p): i=pick(fs,p); return np.where(i<3,.30*(fbm(p*V(1.2,3.2,3.2),3)-.5),0)
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*V(.8,2,2),4); T=[c0,c1,tuple(x*.85 for x in c0),(1,.78,.16),(.03,.03,.03)]; a=np.stack([V(*t) for t in T])[i]; low=(i<3)*ss(8.2,6.4,p[:,2]-hop); a=mixc(a,W(c2),low*(i==0)*.8); a=mixc(a,W((.06,.05,.06)),(i<2)*ss(10.4,11.6,p[:,2]-hop)*(p[:,0]<6)*.45); e=np.where((i==3)[:,None],W((1,.74,.14))*1.1,a*.10); return a*(1+.6*(f-.5))[:,None],np.where(i==3,.9,.16),24,e
    return render(D,mat,240,150,34.,se=.5,off=(-.4,7.2),bump=bump,relax=.8,**SKY)
def mcar():
    """a cart of the mountain people: boards, iron bands, lumps of ore"""
    box=lambda p:np.maximum(rbox(p,(0,0,6.6),(8.6+.18*0,4.2,3.2),.4),-rbox(p,(0,0,8.2),(7.7,3.4,3.4),.3)); bands=lambda p:np.minimum.reduce([np.maximum(rbox(p,(x,0,6.6),(.55,4.55,3.5),.15),-rbox(p,(x,0,8.2),(9,3.4,3.6),.1)) for x in (-6.4,0,6.4)]); rim=lambda p:np.maximum(rbox(p,(0,0,9.9),(9.1,4.7,.42),.2),-rbox(p,(0,0,9.9),(7.8,3.5,2),.2))
    wheels=lambda p:np.minimum.reduce([np.maximum(np.hypot(p[:,0]-x,p[:,2]-1.9)-1.9,np.abs(p[:,1]-y)-.55) for x in (-5.2,5.2) for y in (-3.6,3.6)]); ore=lambda p:np.minimum.reduce([ell(p,c,r)+.9*(vnoise(p*.9+i)-.5) for i,(c,r) in enumerate([((-4.6,0,10.2),(3.0,2.6,2.2)),((0,.3,10.8),(3.2,2.8,2.5)),((4.6,-.2,10.1),(3.0,2.6,2.1))])])
    fs=[box,bands,rim,wheels,ore]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def bump(p): i=pick(fs,p); return np.where(i==0,.12*np.abs(np.sin(p[:,2]*2.4))+.1*fbm(p*V(.7,1,5),3),.10*fbm(p*2.2,3))
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*V(.5,1,2.4)+2,4); T=[(.55,.32,.16),(.30,.32,.38),(.38,.40,.46),(.24,.25,.30),(.36,.34,.42)]; a=np.stack([V(*t) for t in T])[i]; g=(i==4)*ss(.60,.66,fbm(p*1.3+9,4)); a=mixc(a,W((1,.76,.20)),g); return a*(1+.6*(f-.5))[:,None],np.where((i==1)|(i==2)|(i==3),.6,.16)+g*.6,30,a*.12
    return render(D,mat,230,190,26.,se=.55,off=(0,5.6),bump=bump,relax=.8,**SKY)
def hamr():
    """a hammer of the mountain people seen along the way it swings: a log with iron on both ends"""
    log=lambda p:cy(p[:,(1,2,0)],(0,3.6,0),3.1,6.4) if 0 else np.maximum(np.hypot(p[:,1],p[:,2]-3.6)-3.1,np.abs(p[:,0])-6.2); iron=lambda p:np.maximum(np.hypot(p[:,1],p[:,2]-3.6)-3.55,np.abs(np.abs(p[:,0])-5.6)-1.25)-.12; stud=lambda p:np.minimum(np.linalg.norm((p-V(7.2,0,3.6))*V(1.4,1,1),axis=1),np.linalg.norm((p-V(-7.2,0,3.6))*V(1.4,1,1),axis=1))-1.5; ring_=lambda p:np.maximum(np.abs(np.hypot(p[:,0],p[:,2]-7.4)-1.3)-.42,np.abs(p[:,1])-.5)
    fs=[log,iron,stud,ring_]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def bump(p): i=pick(fs,p); return np.where(i==0,.22*fbm(p*V(.5,2.6,2.6),4),.08*fbm(p*2.4,3))
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*V(.4,2,2),4); T=[(.58,.34,.17),(.34,.36,.42),(.62,.64,.70),(.40,.42,.48)]; a=np.stack([V(*t) for t in T])[i]; return a*(1+.7*(f-.5))[:,None],np.where(i==0,.16,.7),34,a*.10
    return render(D,mat,190,140,20.,se=.6,off=(0,3.4),bump=bump,relax=.8,**SKY)
GLASS=[((.86,.10,.12),(1,.42,.30)),((.05,.52,.60),(.35,.95,.95)),((.95,.62,.06),(1,.90,.40)),((.36,.20,.78),(.72,.55,1)),((.10,.55,.22),(.55,.95,.40)),((.42,.42,.46),(.62,.62,.66))]
def bead(n):
    """a glass bead with a silver collar; the last one is a stone"""
    c0,c1=GLASS[n]; ball=lambda p:np.linalg.norm((p-V(0,0,4))*V(1,1,1.03),axis=1)-3.9; col=lambda p:np.minimum(np.maximum(np.abs(np.hypot(p[:,1],p[:,2]-4)-1.2)-.42,np.abs(np.abs(p[:,0])-3.75)-.42),99)
    rough=n==5
    def b1(p): d=ball(p); return d+(.55*(vnoise(p*.9+3)-.5)+.25*(vnoise(p*2.2)-.5) if rough else 0)
    fs=[b1,col] if not rough else [b1]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def bump(p): i=pick(fs,p); return np.where(i==0,(.22*(fbm(p*1.8,4)-.5) if rough else 0*p[:,0]),.05*fbm(p*3,2))
    def mat(p,N,ao):
        i=pick(fs,p); q=p-V(0,0,4)
        if rough: f=fbm(p*.8+5,4); a=mixc(W(c0)*.8,W(c1),ss(.35,.65,f)); return a*(1+.5*(f-.5))[:,None],.12+0*f,18,0*a
        sw=.5+.5*np.sin(q[:,0]*1.5+np.arctan2(q[:,1],q[:,2])*2+1.4*fbm(p*.5,3)); band=ss(.80,.94,sw); low=ss(1.5,-3.2,q[:,2]); a=mixc(W(c0)*np.ones((len(p),1),F),W(c1),.55*band+.45*low); a=np.where((i==1)[:,None],W((.78,.80,.86)),a); e=np.where((i==0)[:,None],W(c1)*(.10+.30*low)[:,None],a*.08); return a,np.where(i==0,1.0,.8),np.where(i==0,110,40),e
    return render(D,mat,96,96,9.6,se=.60,off=(0,3.2),bump=bump,relax=.85,**SKY)
def mirr(o,cr=0):
    """a round bronze mirror on a stand, turned one way or the other; cr: a crystal that lets half of the light through"""
    n=V(.7071,-.7071,0) if o==0 else V(-.7071,-.7071,0); t=V(.7071,.7071,0) if o==0 else V(-.7071,.7071,0)*-1; C=V(0,0,8.2)
    u=lambda p:(p-C)@t; v=lambda p:p[:,2]-8.2; w=lambda p:(p-C)@n; rr=lambda p:np.hypot(u(p),v(p))
    glass=lambda p:np.maximum(rr(p)-4.6,np.abs(w(p))-.42) if not cr else np.maximum(np.maximum.reduce([np.abs(u(p)*np.cos(a)+v(p)*np.sin(a))-4.5 for a in np.arange(4)*np.pi/4]),np.abs(w(p))-1.3+.25*rr(p))
    rim=lambda p:np.hypot(rr(p)-5.0,w(p))-.72; knob=lambda p:np.minimum.reduce([np.linalg.norm(p-(C+t*np.cos(a)*5.7+V(0,0,np.sin(a)*5.7)),axis=1)-.62 for a in np.arange(12)*np.pi/6]); post=lambda p:np.minimum(capsule(p,(0,0,.6),(0,0,2.8),.8,.7),np.maximum(np.hypot(p[:,0],p[:,1])-3.4+.5*p[:,2],np.abs(p[:,2]-.7)-.7))
    fs=[glass,rim,knob,post]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def bump(p): i=pick(fs,p); return np.where(i==1,.10*np.sin(np.arctan2(v(p),u(p))*24),np.where(i==3,.12*fbm(p*2,3),0))
    def mat(p,N,ao):
        i=pick(fs,p); g=ss(-4.6,4.6,v(p)*.8+u(p)*.6); c=mixc(W((.30,.52,.72))*np.ones((len(p),1),F),W((.96,.98,1)),g) if not cr else mixc(W((.20,.72,.86))*np.ones((len(p),1),F),W((.92,1,1)),g); st=ss(.35,.10,np.abs(u(p)*.7-v(p)*.7+1.2)); c=mixc(c,W((1,1,1)),st*.8); T=[(1,1,1),(.86,.56,.16),(.96,.76,.30),(.40,.24,.14)]; a=np.stack([V(*x) for x in T])[i]; a=np.where((i==0)[:,None],c,a); return a,np.where(i==3,.2,.95),np.where(i==0,90,40),np.where((i==0)[:,None],c*(.32 if not cr else .42),a*.10)
    return render(D,mat,150,170,15.,se=.56,off=(0,6.4),bump=bump,relax=.8,**SKY)
def camel(ph):
    """a Bactrian-looking pack camel from the side at a walk, a flat pack saddle on its back; the top of the saddle is at 30"""
    G=legs(ph,(-9.2,9.0,(0,.5,.25,.75)),2.6,17.0,16.6,1.75,.36,1.45); br=.25*np.sin(ph*4*np.pi)
    def body(p): d=smin(ell(p,(0,0,20.5),(13.6,5.4,5.9)),ell(p,(-9.6,0,20.0),(5.6,4.9,6.0)),2); d=smin(d,ell(p,(9.6,0,19.6),(5.4,4.9,6.4)),2); d=smin(d,capsule(p,(13.0,0,20.0),(18.6,0,17.6),3.3,2.6),2.2); d=smin(d,capsule(p,(18.6,0,17.6),(22.6,0,27.6+br),2.5,1.9),1.8); d=smin(d,capsule(p,(22.4,0,28.8+br),(27.4,0,27.4+br),2.1,1.35),1.0); return smin(d,np.minimum(ell(p,(21.4,1.5,31.0+br),(.6,.5,1.2)),ell(p,(21.4,-1.5,31.0+br),(.6,.5,1.2))),.4)
    fur=lambda p:np.minimum.reduce([ell(p,(20.0,0,19.6),(2.4,2.0,4.6))+.7*(vnoise(p*V(1.6,1.6,.6))-.45),ell(p,(21.0,0,30.4+br),(2.2,1.9,1.2))+.6*(vnoise(p*1.8)-.5),capsule(p,(-14.6,0,21.5),(-16.6,0,13.0),.7,.45),ell(p,(-16.8,0,12.4),(.9,.8,1.6))+.4*(vnoise(p*2.2)-.5)])
    def leg(p):
        m=np.full(len(p),99.,F)
        for a,b,r1,r2 in G: m=np.minimum(m,capsule(p,a,b,r1,r2))
        return m
    pad=lambda p:np.minimum(rbox(p,(0,0,27.4),(15.6,6.0,1.5),1.0),rbox(p,(0,0,22.0),(10.2,6.5,5.2),1.2)); top=lambda p:np.minimum(rbox(p,(0,0,29.3),(16.6,5.4,.55),.3),np.minimum(capsule(p,(-14.6,6.1,24),(-12.0,6.1,30),.55,.55),capsule(p,(14.6,6.1,24),(12.0,6.1,30),.55,.55)))
    tas=lambda p:np.minimum.reduce([ell(p,(x,6.7,15.8),(.75,.6,1.7)) for x in (-9,-4.5,0,4.5,9)]); eye=lambda p:np.minimum(np.linalg.norm(p-V(24.0,1.75,29.6+br),axis=1),np.linalg.norm(p-V(24.0,-1.75,29.6+br),axis=1))-.5
    fs=[body,fur,leg,pad,top,tas,eye]; D=lambda p:np.minimum.reduce([smin(body(p),leg(p),1.0),fur(p),pad(p),top(p),tas(p),eye(p)])*.72
    def bump(p): i=pick(fs,p); return np.where(i<3,.34*(fbm(p*V(1.6,1.6,1.0),3)-.5),np.where(i==3,.10*np.abs(np.sin(p[:,0]*3)),.08*fbm(p*2,3)))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*V(.4,.6,.8)+4,4); T=[(.74,.50,.27),(.42,.24,.11),(.66,.43,.22),(.68,.10,.09),(.50,.30,.15),(.96,.72,.20),(.04,.03,.03)]; a=np.stack([V(*t) for t in T])[i]; a=np.where(((i==2)&(p[:,2]<1.6))[:,None],W((.24,.15,.09)),a)
        u=np.abs(((p[:,0]+2.25)/4.5)%1-.5)+np.abs((p[:,2]-21.6)/7.4); pat=(i==3)&(p[:,2]<26)&(u<.42)&(u>.20); rim_=(i==3)&(p[:,2]<26)&((p[:,2]<17.9)|(np.abs(p[:,0])>9.4)); a=np.where((pat|rim_)[:,None],W((.98,.80,.38)),a); a=np.where(((i==3)&(p[:,2]>=26)&(np.sin(p[:,0]*2.2)>.6))[:,None],W((.10,.50,.52)),a)
        return a*(1+.42*(f-.5))[:,None],np.where(i==6,.9,.18),24,a*.05
    return render(D,mat,330,270,50.,se=.16,off=(5.0,15.6),bump=bump,relax=.85,**SKY)
def goods(n):
    """the load: a chest, a roll of felt, a cauldron, a sack, a small painted chest. Seen from the side, as wide as the rules say"""
    w,h=[(15,8.6),(20,5.4),(12,8.4),(11,10),(10,7)][n]; h=h*.84; a=w/2; z=h/2
    if n in (0,4):
        d_=4.2; b=lambda p:rbox(p,(0,0,z),(a-.25,d_,z-.15),.35); bands=lambda p:np.minimum(np.maximum(rbox(p,(0,0,z),(a-.02,d_+.22,z+.02),.35),np.abs(np.abs(p[:,0])-a*.72)-.5),np.maximum(rbox(p,(0,0,z),(a,d_+.18,z+.02),.35),np.abs(p[:,2]-h*.70)-.28)); lock=lambda p:np.minimum(rbox(p,(0,d_+.3,h*.62),(.95,.4,1.1),.2),np.linalg.norm(p-V(0,d_+.6,h*.34),axis=1)-.55)
        fs=[b,bands,lock]; C0=(.70,.15,.10) if n==0 else (.08,.46,.48); C1=(1,.78,.34)
        def mat(p,N,ao):
            i=pick(fs,p); f=fbm(p*V(.5,1,2)+n,4); A=np.stack([V(*t) for t in [C0,(.88,.62,.24),(.96,.80,.40)]])[i]; q=np.abs(p[:,0])-a*.36; r=np.hypot(q,(p[:,2]-h*.38)*1.15); k=(i==0)&(N[:,1]>.4)&(((r<1.75)&(r>1.15))|(r<.5)); A=np.where(k[:,None],W(C1),A); return A*(1+.4*(f-.5))[:,None],np.where(i==0,.35,.8),34,A*.06
    elif n==1:
        z=h/2; b=lambda p:np.maximum(np.hypot(p[:,1],p[:,2]-z)-z+.12,np.abs(p[:,0])-a+.1); rope=lambda p:np.maximum(np.hypot(p[:,1],p[:,2]-z)-z,np.abs(np.abs(p[:,0])-a*.5)-.42)-.10; core=lambda p:np.maximum(np.abs(((np.hypot(p[:,1],p[:,2]-z)*1.9+np.arctan2(p[:,2]-z,p[:,1])/6.283)%1)-.5)-.28,np.maximum(np.hypot(p[:,1],p[:,2]-z)-z+.5,np.abs(p[:,0])-a-.02))
        fs=[b,rope,core]
        def mat(p,N,ao): i=pick(fs,p); f=fbm(p*1.1+3,4); A=np.stack([V(*t) for t in [(.93,.87,.74),(.55,.34,.16),(.70,.60,.46)]])[i]; s=np.abs(((p[:,0]+10)/5)%1-.5); k=(i==0)&(s<.16); A=np.where(k[:,None],W((.72,.14,.12)),A); A=np.where(((i==0)&(s>.42))[:,None],W((.10,.42,.46)),A); return A*(1+.5*(f-.5))[:,None],.08+0*f,16,A*.05
    elif n==2:
        bowl=lambda p:np.maximum(ell(p,(0,0,h*.92),(a-.5,a-1.2,h*.90)),p[:,2]-h*.92); b=lambda p:np.maximum(bowl(p),-p[:,2]+.02); rim=lambda p:np.hypot(np.hypot(p[:,0],p[:,1]*1.12)-a+.72,p[:,2]-h*.92)-.52; ear=lambda p:np.minimum(np.hypot(np.hypot(p[:,0]-a+.75,p[:,2]-h*.62)-.95,p[:,1])-.34,np.hypot(np.hypot(p[:,0]+a-.75,p[:,2]-h*.62)-.95,p[:,1])-.34); foot=lambda p:rbox(p,(0,0,.5),(a*.62,2.8,.5),.25)
        fs=[b,rim,ear,foot]
        def mat(p,N,ao): i=pick(fs,p); f=fbm(p*.9+3,4); A=np.stack([V(*t) for t in [(.30,.31,.36),(.62,.64,.70),(.52,.54,.60),(.50,.31,.16)]])[i]; return A*(1+.5*(f-.5))[:,None],np.where(i==3,.2,.75),40,A*.10
    else:
        b=lambda p:rbox(p*np.stack([1+.09*np.clip((p[:,2]-z)/z,0,1),np.ones(len(p),F),np.ones(len(p),F)],1),(0,0,z-.2),(a-.35,3.9,z-.2),1.9)+.35*(vnoise(p*.55+1)-.5); knot=lambda p:np.minimum(ell(p,(0,0,h-.35),(2.4,1.5,.55)),np.maximum(np.abs(np.hypot(p[:,0],p[:,1])-2.0)-.3,np.abs(p[:,2]-h+1.0)-.3)); fs=[b,knot]
        def mat(p,N,ao): i=pick(fs,p); f=fbm(p*V(2.2,2.2,2.2),4); A=np.stack([V(*t) for t in [(.80,.62,.36),(.60,.36,.16)]])[i]; k=(i==0)&(np.abs(p[:,2]-h*.46)<.9); A=np.where(k[:,None],W((.20,.44,.30)),A); return A*(1+.5*(f-.5))[:,None],.08+0*f,16,A*.05
    D=lambda p:np.minimum.reduce([f(p) for f in fs])*.75
    def bump(p): return .10*fbm(p*2.2,3)+(.10*np.abs(np.sin(p[:,0]*4)*np.sin(p[:,2]*4)) if n in (1,3) else 0)
    return render(D,mat,int(w*11),int((h+2.2)*11),w+.6,se=.07,off=(0,h/2),bump=bump,relax=.8,**SKY)
FISH=[((.72,.80,.86),(.30,.44,.56),(.90,.42,.20),1),((.62,.66,.22),(.22,.34,.12),(.86,.34,.14),1.0),((.36,.33,.36),(.14,.13,.18),(.40,.34,.38),1.0)]
def fish_(n):
    """a fish from the side: a silver one, a sly pike, the huge catfish"""
    c0,c1,c2,_=FISH[n]; L,H,B=[(8,3.3,1.5),(10.5,2.3,1.5),(12.5,3.6,3.0)][n]
    if n==2: bd=lambda p:smin(smin(ell(p,(5.2,0,0),(6.4,B,H)),ell(p,(9.2,0,-.5),(3.9,3.3,2.8)),1.6),capsule(p,(2,0,0),(-12.4,0,.6),2.9,.8),1.8)
    elif n==1: bd=lambda p:smin(ell(p,(0,0,0),(L,B,H)),capsule(p,(6,0,-.1),(11.6,0,-.4),1.5,.65),1.2)
    else: bd=lambda p:ell(p,(0,0,0),(L,B,H))
    tl=-L*.94 if n<2 else -11.4; tail=lambda p:np.maximum(np.maximum(np.abs(p[:,1])-.22-.03*np.abs(p[:,0]-tl),np.abs(p[:,2])-(.7+.78*np.clip(tl-p[:,0]+.8,0,9))),np.maximum(p[:,0]-tl-.6,-(p[:,0]-tl+4.4-.30*np.abs(p[:,2]))))
    fx=[(1,3.4,H*.62),(-5,3.6,H*.7),(6,1.8,H*.5)][n]; fins=lambda p:np.minimum(np.maximum(ell(p,(fx[0]-.8,0,fx[2]),(fx[1],.26,H*.95)),-p[:,2]),np.minimum(ell(p,(fx[0]-1.4,0,-H*.86),(1.9,.24,1.6)),ell(p,((3.2,3.6,6.4)[n],B*.96,-H*.32),(1.9,.35,.95))))
    if n==2: fins0=fins; fins=lambda p:np.minimum(fins0(p),np.maximum(ell(p,(-4.8,0,-1.6),(8.4,.28,2.4)),p[:,2]))
    ex=(5.2,8.2,10.4)[n]; ez=(.7,.75,.9)[n]; eb=(1.12,.95,2.72)[n]; eye=lambda p:np.linalg.norm(p-V(ex,eb,ez),axis=1)-(.78,.62,.62)[n]; pup=lambda p:np.linalg.norm(p-V(ex+.08,eb+.45,ez),axis=1)-(.50,.40,.42)[n]
    def wh(p):
        if n<2: return np.full(len(p),99.,F)
        return np.minimum.reduce([capsule(p,(12.2,1.9,-.6),(15.6,3.0,1.8),.30,.16),capsule(p,(15.6,3.0,1.8),(18.6,3.2,.2),.16,.07),capsule(p,(11.0,1.6,-2.6),(11.8,2.2,-5.0),.22,.08),capsule(p,(9.6,1.4,-2.8),(9.6,2.0,-5.2),.22,.08)])
    fs=[bd,tail,fins,eye,pup,wh]; D=lambda p:np.minimum.reduce([smin(bd(p),np.minimum(tail(p),fins(p)),.35),eye(p),pup(p),wh(p)])*.7
    def bump(p): i=pick(fs,p); return np.where(i==0,(.0 if n==2 else .10)*np.abs(np.sin(p[:,0]*2.6+np.floor(p[:,2]*1.6)*1.57)),np.where((i==1)|(i==2),.12*np.sin(p[:,0]*3+p[:,2]*2),0))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*.7+n*5,4); g=ss(-H*.7,H*.6,p[:,2]); A=mixc(W(c0)*np.ones((len(p),1),F),W(c1),g); spot=ss(.56,.62,fbm(p*V(.9,.9,1.1)+9,3))
        if n==1: A=mixc(A,W((.92,.86,.42)),spot*.75)
        if n==2: A=mixc(A,W((.52,.48,.44)),spot*.55); 
        A=mixc(A,W((.96,.94,.88)),ss(-H*.35,-H*.9,p[:,2])*.8); T=np.stack([V(*t) for t in [(1,1,1),c2,c2,(.98,.84,.30),(.03,.03,.04),c1]])[i]; A=np.where((i==0)[:,None],A,T); mouth=(i==0)&(p[:,0]>(6.0,9.4,9.8)[n])&(np.abs(p[:,2]+(.7,.55,1.5)[n]-.12*(p[:,0]-9))<.16); A=np.where(mouth[:,None],W((.08,.05,.06)),A); return A*1.35*(1+.4*(f-.5))[:,None],np.where(i<5,.7 if n<2 else .55,.3),40,A*.30
    U=(21,27,36)[n]; return render(D,mat,(190,240,330)[n],(110,100,150)[n],U,se=.05,off=((-1.6,-.6,1.8)[n],0),bump=bump,relax=.75,**SKY)
def atree(k):
    """an apple tree: thirsty and yellow, or green with red apples"""
    rng=np.random.RandomState(5); trunk=lambda p:np.minimum.reduce([capsule(p,(0,0,0),(.4,0,6.5),1.35,1.0),capsule(p,(.4,0,6),(-3.6,-.4,11),.8,.5),capsule(p,(.4,0,6.4),(4.0,.3,11.4),.8,.5),capsule(p,(.4,0,6.4),(.3,.8,13),.8,.5)])
    B=[(-3.9,-.6,11.6,3.7),(3.9,-.2,11.8,3.8),(0,1.0,14.6,4.2),(-1.8,2.4,13.4,3.3),(2.4,2.6,13.6,3.2),(0,2.6,10.6,3.0)]; s=.82 if k==0 else 1
    crown=lambda p:np.minimum.reduce([np.linalg.norm(p-V(x,y,z),axis=1)-r*s for x,y,z,r in B])+1.5*(vnoise(p*1.15+2)-.5)+.8*(vnoise(p*2.6)-.5)
    ap=[]; 
    for x,y,z,r in B:
        for _i in range(4):
            a=rng.uniform(.4,2.74); e=rng.uniform(-.5,.8); ap.append((x+np.cos(a)*np.cos(e)*r*1.1,y+np.sin(a)*np.cos(e)*r*1.1,z+np.sin(e)*r*1.1))
    app=lambda p:np.minimum.reduce([np.linalg.norm(p-V(*q),axis=1) for q in ap])-.86 if k else np.full(len(p),99.,F)
    mound=lambda p:ell(p,(0,0,-.4),(5.2,4.6,1.3))+.3*(vnoise(p*1.3)-.5)
    fs=[trunk,crown,app,mound]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.62
    def bump(p): i=pick(fs,p); return np.where(i==1,.5*(fbm(p*2.4,3)-.5),.12*fbm(p*V(3,3,.6),3))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*.9+3,4); lo=(.40,.34,.10) if k==0 else (.09,.34,.08); hi=(.86,.70,.24) if k==0 else (.52,.80,.22); A=mixc(W(lo)*np.ones((len(p),1),F),W(hi),np.clip(ss(8,17,p[:,2])*.7+.8*(f-.4),0,1)); T=np.stack([V(*t) for t in [(.44,.28,.16),(1,1,1),(.93,.10,.07),(.45,.29,.16)]])[i]; A=np.where((i==1)[:,None],A,T); return A*(1+.5*(f-.5))[:,None],np.where(i==2,.85,.1),36,A*.07
    return render(D,mat,190,230,18.5,se=.45,off=(0,8.6),bump=bump,relax=.7,**SKY)
FURC={'q':((.44,.45,.50),(.34,.35,.41),(.78,.77,.75)),'v':((.20,.20,.25),(.80,.82,.88),(.52,.53,.60))}
def bird(ph,kid=0):
    """Самұрық from above, flying up the picture; ph is the beat of the wings. A chick is rounder and has short wings"""
    a=np.sin(ph*2*np.pi); wl=(1.0,.60)[kid]; up=(3.4 if kid else 5.2)*a
    def wing(p,s):
        q=p*V(s,1,1); x=q[:,0]; k=np.clip((x-1.2)/(17.5*wl),0,1); z=q[:,2]-(1.0+up*k**1.4); y=q[:,1]-(-2.6+ (3.2*k+5.6*k**3)); ch=(4.6-1.0*k-2.4*k**4)*(.80 if kid else 1); f=.55*np.abs(np.sin(x*1.15))*ss(.25,.9,k); return np.maximum(np.maximum(np.abs(z)-(.62-.34*k),np.abs(y-ch*.35)-ch+f),np.maximum(-(x-.6),x-1.2-17.5*wl))*.55
    wg=lambda p:np.minimum(wing(p,1),wing(p,-1))
    body=lambda p:smin(ell(p,(0,0,1.2),((2.7,3.3)[kid],(5.6,4.4)[kid],(2.3,2.7)[kid])),ell(p,(0,(-6.4,-4.4)[kid],1.9),((1.75,2.5)[kid],(2.2,2.4)[kid],(1.7,2.3)[kid])),1.2)
    def tail(p):
        m=np.full(len(p),99.,F)
        for i in range(-2,3):
            c=np.cos(i*.17); s=np.sin(i*.17); x=p[:,0]*c-(p[:,1]-3)*s; y=p[:,0]*s+(p[:,1]-3)*c; L=(5.2-.35*abs(i))*(1 if not kid else .5); m=np.minimum(m,np.maximum(np.maximum(np.abs(x)-1.0-.10*y,np.abs(p[:,2]-.7+.06*abs(i))-.24),np.abs(y-L)-L))
        return m*.7
    hy=(-8.8,-6.6)[kid]; beak=lambda p:capsule(p,(0,hy+.6,2.0),(0,hy-1.3,1.4),(.72,.7)[kid],.20); eye=lambda p:np.minimum(np.linalg.norm(p-V((.95,1.4)[kid],hy+1.5,3.0+.3*kid),axis=1),np.linalg.norm(p-V(-(.95,1.4)[kid],hy+1.5,3.0+.3*kid),axis=1))-(.40,.62)[kid]; crest=lambda p:np.minimum.reduce([capsule(p,(i*.6,hy+3.0,3.2),(i*1.5,hy+6.4-abs(i),4.4),.42,.16) for i in (-1,0,1)])
    fs=[body,wg,tail,beak,eye,crest]; D=lambda p:np.minimum.reduce([smin(body(p),wg(p),.8),tail(p),beak(p),eye(p),crest(p)])*.8
    def bump(p): i=pick(fs,p); return np.where(i==1,.16*np.abs(np.sin(p[:,0]*1.15)),np.where(i==2,.1*np.sin(p[:,0]*4),.10*np.abs(np.sin(p[:,1]*2.4)*np.sin(p[:,0]*2.4+np.floor(p[:,1]*.76)*1.57))))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*.9+5,4); x=np.abs(p[:,0]); T=[(.93,.50,.10),(.88,.34,.08),(.80,.20,.09),(1,.80,.22),(.03,.03,.04),(1,.84,.30)] if not kid else [(1,.80,.34),(1,.68,.24),(.94,.52,.18),(.98,.46,.14),(.03,.03,.04),(1,.60,.24)]; a=np.stack([V(*t) for t in T])[i]
        yb=p[:,1]-(-2.6+(3.2*np.clip((x-1.2)/(17.5*wl),0,1)+5.6*np.clip((x-1.2)/(17.5*wl),0,1)**3)); w=(i==1); a=mixc(a,W((1,.80,.28)),w*ss(-1.0,-2.6,yb)*.9); a=mixc(a,W((.10,.42,.58)) if not kid else W((.96,.48,.16)),w*ss(2.6,3.6,yb)*.85); a=mixc(a,W((1,.86,.42)),(i==2)*ss(8.5,11,p[:,1])*.9); a=mixc(a,W((1,.72,.24)),(i==0)*ss(-3,-6,p[:,1])*.8); return a*(1+.36*(f-.5))[:,None],np.where(i==4,.9,.34),26,a*.20
    return render(D,mat,(330,190)[kid],(230,150)[kid],(40.,25.)[kid],se=.90,off=(0,(-1.2,.2)[kid]),bump=bump,relax=.7,**SKY)
def aijy(n):
    """the айдаһар: 0 the head with an open mouth, it looks to the right; 1 a ring of its body; 2 the head with the mouth shut"""
    G0,G1,Y=(.14,.46,.30),(.05,.22,.20),(.93,.76,.34)
    if n==1:
        b=lambda p:np.hypot(p[:,1],p[:,2]-0)-5.0-.35*np.cos(p[:,0]*1.0); b2=lambda p:np.maximum(b(p),np.abs(p[:,0])-6.6); fin=lambda p:np.maximum(np.maximum(np.abs(p[:,1])-.35,p[:,2]-5.0-2.6*(1-np.abs(((p[:,0]+3.1)/3.14)%2-1))),np.maximum(3-p[:,2],np.abs(p[:,0])-6.6))*.6; fs=[b2,fin]
    else:
        o=(.42,0,.10)[n]; c,s=np.cos(o),np.sin(o)
        def rot(p,k): q=p-V(-3,0,0); return np.stack([q[:,0]*c+k*q[:,2]*s,q[:,1],q[:,2]*c-k*q[:,0]*s],1)+V(-3,0,0)
        up=lambda p:(lambda q:smin(smin(ell(q,(-3.0,0,2.6),(6.0,4.9,4.6)),ell(q,(5.0,0,2.2),(6.6,3.1,2.4)),1.8),np.minimum(ell(q,(10.0,1.3,3.8),(1.4,1.1,1.1)),ell(q,(10.0,-1.3,3.8),(1.4,1.1,1.1))),.9))(rot(p,1)); lo=lambda p:(lambda q:smin(ell(q,(-3.4,0,-1.2),(5.2,4.0,3.2)),ell(q,(4.0,0,-1.6),(6.4,2.6,1.5)),1.6))(rot(p,-1)); neck=lambda p:capsule(p,(-5,0,.8),(-15,0,0),4.7,5.0)
        def teeth(p):
            q=rot(p,1); r=rot(p,-1); m=np.full(len(p),99.,F)
            for i in range(5):
                x=9.6-i*2.1; w=2.0+.25*i; l=(2.9,1.6,2.1,1.5,1.3)[i]*(1 if n==0 else .45)
                for sg in (1,-1): m=np.minimum(m,capsule(q,(x,sg*w,.7),(x-.3,sg*w,.7-l),.46,.06)); m=np.minimum(m,capsule(r,(x-.8,sg*(w-.35),-.8),(x-1.0,sg*(w-.35),-.8+l*.8),.40,.06))
            return m
        horn=lambda p:(lambda q:np.minimum.reduce([smin(capsule(q,(-4.4,sg*2.6,6.4),(-9.4,sg*4.0,9.8),1.05,.75),capsule(q,(-9.4,sg*4.0,9.8),(-13.6,sg*4.2,9.6),.75,.14),.3) for sg in (1,-1)]))(rot(p,1)); eye=lambda p:(lambda q:np.linalg.norm(q-V(1.4,3.35,5.0),axis=1)-1.35)(rot(p,1)); pup=lambda p:(lambda q:np.linalg.norm((q-V(1.75,4.35,5.05))*V(1.9,1,.8),axis=1)-.62)(rot(p,1)); mane=lambda p:np.minimum.reduce([ell(p,(-7.6-i*2.2,0,5.6-i*.25),(1.9,.7,3.0-.2*i)) for i in range(4)])+.5*(vnoise(p*V(2.4,2,.8))-.5); tong=lambda p:np.minimum(capsule(p,(0,0,-.4),(9.0,0,-.2),.95,.6),np.minimum(capsule(p,(9,0,-.2),(12.6,1.2,.9),.5,.14),capsule(p,(9,0,-.2),(12.6,-1.2,.7),.5,.14))) if n==0 else np.full(len(p),99.,F); brow=lambda p:(lambda q:capsule(q,(-.6,3.4,6.6),(3.8,3.2,5.7),.75,.3))(rot(p,1)); whisk=lambda p:(lambda q:np.minimum(capsule(q,(9.4,2.2,1.8),(12.6,4.0,3.8),.32,.2),capsule(q,(12.6,4.0,3.8),(11.0,5.0,7.4),.2,.06)))(rot(p,1))
        fs=[up,lo,neck,teeth,horn,eye,pup,mane,tong,brow,whisk]
    D=lambda p:np.minimum.reduce([f(p) for f in fs])*.75 if n==1 else np.minimum.reduce([smin(smin(up(p),neck(p),1.6),lo(p),.8)]+[f(p) for f in fs[3:]])*.7
    def scale(p): u=p[:,0]*.75; v=np.arctan2(p[:,1],p[:,2])*3.0; r=np.floor(v); return np.abs(((u+.5*(r%2))%1)-.5),v-r
    def bump(p): i=pick(fs,p); a,b=scale(p); sc=(i<3) if n!=1 else (i==0); return np.where(sc,.30*(1-ss(.18,.5,a))*(1-.5*b),.05*fbm(p*2,3))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*.6+2,4); T=[G0,Y,G0,(.97,.94,.84),(.94,.72,.30),(1,.72,.10),(.05,.02,.02),(.86,.20,.09),(.86,.12,.16),G1,(.94,.72,.30)] if n!=1 else [G0,(.86,.20,.09)]; a=np.stack([V(*t) for t in T])[i]; sk=(i==0)|((i==2)&(n!=1)); a=mixc(a,W(Y),sk*ss(-1.6,-3.2,p[:,2])*.95); a=mixc(a,W(G1),sk*ss(.52,.62,fbm(p*V(.32,.5,.5)+8,3))*.7); q=(p[:,2]<.8)&(i==0)&(n!=1)&(p[:,0]>-1)&(N[:,2]<-.4); a=np.where(q[:,None],W((.55,.08,.10)),a); e=np.where((((i==5) if n!=1 else (i==9)))[:,None],W((1,.66,.08))*.8,a*.16); return a*1.15*(1+.5*(f-.5))[:,None],np.where((i==5)|(i==6),.9,.55),30,e
    if n==1: return render(D,mat,132,150,13.2,se=.10,off=(0,.9),bump=bump,relax=.7,**SKY)
    return render(D,mat,330,270,33.,se=.14,off=(-1.2,2.6),bump=bump,relax=.7,**SKY)
JOBS={**{f"h{c}{i}":(lambda c=c,i=i:horse(i/4,*COAT[c],foal=0)) for c in "bgrkw" for i in range(4)},"boat":boat,"hpost":post,**{f"w{c}{i}":(lambda c=c,i=i:wolf(i/4,*FURC[c])) for c in "qv" for i in range(4)},"mcar":mcar,"hamr":hamr,**{f"bead{i}":(lambda i=i:bead(i)) for i in range(6)},"mirr0":lambda:mirr(0),"mirr1":lambda:mirr(1),"crys0":lambda:mirr(0,1),"crys1":lambda:mirr(1,1),**{f"cam{i}":(lambda i=i:camel(i/4)) for i in range(4)},**{f"gd{i}":(lambda i=i:goods(i)) for i in range(5)},**{f"fi{i}":(lambda i=i:fish_(i)) for i in range(3)},"atree0":lambda:atree(0),"atree1":lambda:atree(1),**{f"sam{i}":(lambda i=i:bird(i/4)) for i in range(4)},**{f"kid{i}":(lambda i=i:bird(i/4,1)) for i in range(4)},"aj0":lambda:aijy(0),"aj1":lambda:aijy(1),"aj2":lambda:aijy(2)}
if __name__=="__main__":
    from PIL import Image
    out=sys.argv[1]
    for n in sys.argv[2:]:
        im=JOBS[n](); im=im if im.dtype==np.uint8 else (np.clip(im,0,1)*255).astype(np.uint8); Image.fromarray(im).save(f"{out}/{n}.png"); print(n,im.shape)
