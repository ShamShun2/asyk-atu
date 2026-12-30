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
JOBS={**{f"h{c}{i}":(lambda c=c,i=i:horse(i/4,*COAT[c],foal=0)) for c in "bgrkw" for i in range(4)},"boat":boat,"hpost":post}
if __name__=="__main__":
    from PIL import Image
    out=sys.argv[1]
    for n in sys.argv[2:]:
        im=JOBS[n](); im=im if im.dtype==np.uint8 else (np.clip(im,0,1)*255).astype(np.uint8); Image.fromarray(im).save(f"{out}/{n}.png"); print(n,im.shape)
