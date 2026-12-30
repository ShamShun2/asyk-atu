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
FURC={'q':((.44,.45,.50),(.34,.35,.41),(.78,.77,.75)),'v':((.20,.20,.25),(.80,.82,.88),(.52,.53,.60))}
JOBS={**{f"h{c}{i}":(lambda c=c,i=i:horse(i/4,*COAT[c],foal=0)) for c in "bgrkw" for i in range(4)},"boat":boat,"hpost":post,**{f"w{c}{i}":(lambda c=c,i=i:wolf(i/4,*FURC[c])) for c in "qv" for i in range(4)},"mcar":mcar,"hamr":hamr,**{f"bead{i}":(lambda i=i:bead(i)) for i in range(6)},"mirr0":lambda:mirr(0),"mirr1":lambda:mirr(1),"crys0":lambda:mirr(0,1),"crys1":lambda:mirr(1,1)}
if __name__=="__main__":
    from PIL import Image
    out=sys.argv[1]
    for n in sys.argv[2:]:
        im=JOBS[n](); im=im if im.dtype==np.uint8 else (np.clip(im,0,1)*255).astype(np.uint8); Image.fromarray(im).save(f"{out}/{n}.png"); print(n,im.shape)
