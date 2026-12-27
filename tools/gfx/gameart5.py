"""the horseman seen from behind and the two teams at the rope, drawn anew: broader, lighter, each with a face of his own. usage: gameart5.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
import things
from things import W,mixc,legs,pick
import gameart3
from gameart import SF
from gameart2 import horns
def rider(ph):
    """a grey horse, broad in the croup, with a red saddle cloth; the rider wears a blue coat with a horn on its back and a fox-fur hat"""
    G=legs(ph,(-5.6,5.4,(0,.12,.5,.62)),2.5,8.6,9.4,1.45,.80,1.05); hop=abs(np.sin(ph*2*np.pi))*1.1; O=V(0,0,hop); G=[(a+O*(a[2]>8.5),b,c,d) for a,b,c,d in G]
    def horse(p):
        q=p-O; d=smin(ell(q,(-.4,0,10.8),(7.4,4.2,3.6)),np.minimum(ell(q,(-5.4,1.5,11.4),(3.4,2.9,3.6)),ell(q,(-5.4,-1.5,11.4),(3.4,2.9,3.6))),1.2); d=smin(d,ell(q,(5.2,0,10.9),(3.0,3.4,3.4)),1.2); d=smin(d,capsule(q,(6.2,0,12.0),(10.4,0,18.2),2.7,1.9),1.2); d=smin(d,capsule(q,(10.2,0,18.6),(13.9,0,15.6),1.9,1.2),.7); return np.minimum(d,np.minimum(ell(q,(9.9,1.25,20.7),(.6,.55,1.5)),ell(q,(9.9,-1.25,20.7),(.6,.55,1.5))))
    mane=lambda p:np.minimum(ell((p-O-V(7.8,0,17.4))@np.array([[.63,0,.77],[0,1,0],[-.77,0,.63]],F),(0,0,0),(1.0,.75,4.4))+.5*(vnoise(p*V(1.2,2,2.4))-.5),smin(capsule(p-O,(-8.4,0,13.6),(-11.6,.3*np.sin(ph*6.28),9.6+hop),1.0,1.35),capsule(p-O,(-11.6,.3*np.sin(ph*6.28),9.6+hop),(-12.8,.9*np.sin(ph*6.28),4.2+hop),1.35,.35),.6)+.6*(vnoise(p*V(2.2,2.6,.7))-.5))
    sad=lambda p:np.minimum(rbox(p-O,(-.6,0,14.6),(2.9,3.7,.8),.5),np.maximum(ell(p-O,(-1.6,0,10.8),(5.6,4.62,4.25)),9.4-(p[:,2]-hop)))
    coat=lambda p:smin(smin(capsule(p-O,(-.8,0,15.4),(.6,0,20.4),2.9,2.5),np.minimum(capsule(p-O,(-.2,3.2,15.0),(1.9,4.7,11.0),1.45,1.05),capsule(p-O,(-.2,-3.2,15.0),(1.9,-4.7,11.0),1.45,1.05)),.6),np.minimum(capsule(p-O,(.5,2.7,20.2),(4.0,3.0,17.4),1.2,.8),capsule(p-O,(.5,-2.7,20.2),(4.0,-3.0,17.4),1.2,.8)),.5)
    boot=lambda p:np.minimum(capsule(p-O,(1.9,4.75,10.8),(3.0,4.8,8.0),1.05),capsule(p-O,(1.9,-4.75,10.8),(3.0,-4.8,8.0),1.05)); face=lambda p:np.minimum(np.linalg.norm(p-O-V(1.5,0,24.4),axis=1)-2.0,np.minimum(np.linalg.norm(p-O-V(4.3,3.0,17.2),axis=1)-.8,np.linalg.norm(p-O-V(4.3,-3.0,17.2),axis=1)-.8))
    fur=lambda p:np.minimum(ell(p-O,(1.4,0,25.1),(2.6,2.75,1.25)),capsule(p-O,(-.3,0,24.6),(-1.3,0,21.9),1.35,.75))+.34*(fbm(p*2.0,3)-.5); hat=lambda p:np.minimum(ell(p-O,(1.4,0,26.2),(2.05,2.05,2.5)),np.linalg.norm(p-O-V(1.4,0,28.7),axis=1)-.42)
    def leg(p):
        m=np.full(len(p),99.,F)
        for a,b,r1,r2 in G: m=np.minimum(m,capsule(p,a,b,r1,r2))
        return m
    fs=[horse,mane,sad,coat,boot,face,hat,leg,fur]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.70
    def bump(p): i=pick(fs,p); return np.where(i==1,.5*(fbm(p*V(1,3,3),3)-.5),np.where(i==8,.55*(fbm(p*V(3,3,1.4),3)-.5),.08*(fbm(p*1.4,3)-.5)+np.where(i==3,.22*(vnoise(p*V(.9,.9,.4))-.5),0)))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*.6,4); hz=p[:,2]-hop; T=[(.70,.70,.72),(.13,.12,.15),(.74,.10,.08),(.05,.30,.70),(.15,.09,.07),(.78,.52,.36),(.90,.14,.12),(.56,.56,.60),(.78,.36,.11)]; a=np.stack([V(*t) for t in T])[i]
        dap=ss(.55,.68,vnoise(p*.95+3))*(i==0); a=a*(1-.16*dap)[:,None]+V(1,1,1)*(.13*dap)[:,None]; a=np.where(((i==7)&(p[:,2]<4.2))[:,None],W((.24,.22,.25)),a); a=np.where(((i==7)&(p[:,2]<1.7))[:,None],W((.09,.07,.07)),a)
        y=p[:,1]; G9=(1.,.76,.26); h=horns(y,(hz-19.0),1.35); a=np.where(((i==3)&(p[:,0]<-1.0)&(hz>16.6)&(h<.26))[:,None],W(G9),a); a=np.where(((i==3)&(np.abs(hz-16.1)<.42)&(np.abs(y)<3.2))[:,None],W(G9),a)
        ed=(i==2)&(hz<14)&(np.abs(hz-10.1)<.38); st=(i==2)&(hz<14)&(np.abs(hz-11.6)<.62)&(np.abs(np.abs(((p[:,0]*.55+y*.55)%1.6)-.8)+np.abs(hz-11.6)*.8-.50)<.15); a=np.where((ed|st)[:,None],W(G9),a); a=np.where(((i==2)&(hz>14.0)&(np.abs(np.abs(y)-3.0)<.4))[:,None],W(G9),a); a=np.where(((i==8)&(vnoise(p*V(1.2,1.2,3))>.62))[:,None],W((.97,.66,.34)),a)
        return a*(1+.4*(f-.5))[:,None],np.where(i==0,.25,.08),18,a*.07
    return things.render(D,mat,300,280,34.,se=.62,off=(-.2,8.6),bump=bump,relax=.8)
def ride(p,l):
    old=things.rider; things.rider=rider
    try: return gameart3.ride(p,l)
    finally: things.rider=old
def tug(coat,trim,dirn,kind):
    """one of a team at the rope: he stands to the left of it and leans back with both hands on it. kind: 0 cap, 1 a fox hat and a moustache, 2 a girl with plaits, 3 a stout one with a bare head"""
    se=.62; T=-.42 if dirn>0 else -.24; big=[1.,1.04,.94,1.14][kind]; wd=[1.,1.06,.94,1.24][kind]
    def B(p): z=p[:,2]; return np.stack([p[:,0]-0,p[:,1]*dirn-T*np.clip(z,0,30)*(1. if dirn>0 else 1.),z],-1)/big
    leg=lambda q:np.minimum(capsule(q,(-2.7,2.6,.9),(-1.1,.1,5.4),.95,1.3*wd),capsule(q,(1.9,3.2,.9),(1.0,.1,5.4),.95,1.3*wd)); boot=lambda q:np.minimum(ell(q,(-2.8,3.0,.8),(1.1,1.7,.95)),ell(q,(2.0,3.6,.8),(1.1,1.7,.95)))
    body=lambda q:smin(ell(q,(0,0,8.0),(2.75*wd,2.0*wd,3.3)),ell(q,(0,.1,5.4),(2.75*wd,2.15*wd,2.0 if kind!=2 else 2.9)),1.0)
    H=[((-2.4*wd,.3,9.8),(1.2,4.0,8.4),(4.6,4.6,7.9)),((2.4*wd,.3,9.8),(3.9,2.4,8.3),(5.0,2.7,7.4))]
    arm=lambda q:np.minimum.reduce([capsule(q,h[0],h[1],1.15*min(wd,1.15),.98) for h in H]+[capsule(q,h[1],h[2],.98,.78) for h in H]); hand=lambda q:np.minimum(np.linalg.norm(q-V(*H[0][2]),axis=1),np.linalg.norm(q-V(*H[1][2]),axis=1))-.98
    head=lambda q:np.minimum(ell(q,(0,.4,13.4),(2.35,2.2,2.45)),np.minimum(np.linalg.norm(q-V(-2.3,.2,13.1),axis=1)-.6,np.linalg.norm(q-V(2.3,.2,13.1),axis=1)-.6))
    def hair(q):
        d=smax(ell(q,(0,-.05,13.75),(2.55,2.4,2.5)),(q[:,1]-1.0)*.8+(13.5-q[:,2])*.7,.2)
        if kind==2:
            for m in (-1,1):
                for k in range(5): d=np.minimum(d,np.linalg.norm(q-V(m*(2.35+.10*k),.9-.05*k,12.2-1.15*k),axis=1)-(.80-.07*k))
        return d
    if kind==1: hat=lambda q:np.minimum(np.minimum(ell(q,(0,.1,14.6),(3.05,2.9,1.25)),np.minimum(capsule(q,(-2.7,-.2,14.2),(-3.0,.2,11.4),.95,.6),capsule(q,(2.7,-.2,14.2),(3.0,.2,11.4),.95,.6)))+.26*(fbm(q*2.2,3)-.5),ell(q,(0,0,15.4),(2.3,2.2,2.0)))
    elif kind==3: hat=lambda q:np.maximum(ell(q,(0,.3,13.6),(2.62,2.50,2.62)),np.abs(q[:,2]-14.35)-.42)
    else: hat=lambda q:smax(ell(q,(0,.2,14.3),(2.65,2.5,2.2 if kind==0 else 1.7)),14.2-q[:,2],.15)
    belt=lambda q:np.minimum(np.maximum(ell(q,(0,0,6.3),(2.98*wd,2.35*wd,9)),np.abs(q[:,2]-6.3)-.6),np.minimum(capsule(q,(-1.7*wd,2.0*wd,6.0),(-2.1*wd,2.5*wd,3.9),.42),capsule(q,(-1.2*wd,2.1*wd,6.0),(-1.1*wd,2.7*wd,4.3),.40)))
    fs=[leg,boot,body,arm,hand,head,hair,hat,belt]; D=lambda p:(lambda q:np.minimum.reduce([f(q) for f in fs])*.68*big)(B(p)); skin=W((.88,.62,.44))
    def mat(p,N,ao):
        q=B(p); i=np.argmin(np.stack([f(q) for f in fs]),0); f=fbm(q*1.3,3); hc=[W(coat),W((.80,.38,.12)),W(coat),W(trim)][kind]; C=np.stack([W((.18,.20,.32)),W((.24,.12,.07)),W(coat),W(coat),skin,skin,W((.075,.05,.045)),hc,W(trim)]).reshape(-1,3); a=C[i]*(.86+.28*f)[:,None]
        e=(i==2)&(((np.abs(q[:,0])<.5)&(q[:,1]>0))|((q[:,2]<3.6)&(kind==2))); a=np.where(e[:,None],W(trim),a); bk=(i==2)&(q[:,1]<-.6)&(horns(q[:,0],q[:,2]-9.0,1.3)<.24); a=np.where(bk[:,None],W(trim),a); w=np.minimum(np.linalg.norm(q-V(*H[0][2]),axis=1),np.linalg.norm(q-V(*H[1][2]),axis=1)); a=np.where(((i==3)&(w<1.9))[:,None],W(trim),a)
        if kind in(0,2): z=(i==7)&(np.abs(q[:,2]-14.75)<.45)&(np.sin(np.arctan2(q[:,1],q[:,0])*11)>-.2); a=np.where(z[:,None],W((1.,.84,.38)),a)
        if kind==1: a=np.where(((i==7)&(q[:,2]>15.7))[:,None],W(coat),a); a=np.where(((i==7)&(q[:,2]<=15.7)&(vnoise(q*V(1.3,1.3,3))>.62))[:,None],W((.98,.70,.38)),a)
        face=(i==5)&(q[:,1]>.8)
        for m in (-1,1):
            d=np.hypot((q[:,0]-m*.95)/.85,(q[:,2]-13.4)/(1. if kind!=3 else .55)); a=np.where((face&(d<.46))[:,None],W((.05,.03,.03)),a); hl=np.hypot(q[:,0]-m*.95-.15,q[:,2]-13.56); a=np.where((face&(hl<.14))[:,None],W((1,1,1)),a); b=(np.abs(q[:,0]-m*1.0)<.66)&(np.abs(q[:,2]-14.2+.30*(1-np.abs(q[:,0])))<.17); a=np.where((face&b)[:,None],W((.10,.06,.05)),a); c=np.hypot(q[:,0]-m*1.5,q[:,2]-12.5); a=np.where((face&(c<.55))[:,None],W((.95,.42,.33)),a)
        if kind in(1,): mo=face&(np.abs(q[:,2]-12.25+.22*q[:,0]**2*.8)<.26)&(np.abs(q[:,0])<1.3); a=np.where(mo[:,None],W((.10,.06,.05)),a)
        t=face&(np.abs(q[:,0])<.80)&(np.abs(q[:,2]-11.85)<.30); a=np.where(t[:,None],W((.45,.10,.10)),a); t2=face&(np.abs(q[:,0])<.66)&(np.abs(q[:,2]-11.88)<.17); a=np.where(t2[:,None],W((.98,.96,.92)),a); return a,np.where(i==8,.6,.22),26,a*.07
    return render(D,mat,240,330 if dirn>0 else 240,17.4,se=se,off=(1.2,8.0 if dirn>0 else 7.0),relax=.7,**SF)
RED,GO=(.80,.10,.10),(1.,.80,.32); TEAL=(.04,.50,.56)
JOBS={}
for _p in range(4):
    for _l in (-1,0,1): JOBS[f"ride{_p}{_l+1}"]=lambda p=_p,l=_l:ride(p,l)
for _k in range(4): JOBS[f"tug{_k}"]=lambda k=_k:tug(TEAL,GO,1,k)
for _k in range(4): JOBS[f"tuh{_k}"]=lambda k=_k:tug(RED,GO,-1,k)
if __name__=="__main__":
    OUT=sys.argv[1]
    for n in sys.argv[2:]: img(JOBS[n]()).save(f"{OUT}/{n}.png"); print(n,flush=True)
