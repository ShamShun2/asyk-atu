"""the things of the third part of the land of games: a rider seen from behind, boys at the rope, wrestlers, a white bone, pebbles, a coin, thorns. usage: gameart3.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
import things
from things import W,mixc
from mats import chrome
from gameart import SK,SF,fv
from gameart2 import horns
R2=lambda p:np.hypot(p[:,0],p[:,1])
def ride(ph,lean):
    """the horseman of things.py from behind, he rides up the field; lean: he hangs down on that side"""
    box={}; old=things.render
    def grab(D,mat,w,h,span,**k): box.update(D=D,mat=mat,bump=k.get("bump")); return None
    things.render=grab
    try: things.rider(ph/4)
    finally: things.render=old
    D0,mat0,b0=box["D"],box["mat"],box["bump"]; se=.62; hop=abs(np.sin(ph/4*2*np.pi))*1.1; a=lean*1.42; ca,sa=np.cos(a),np.sin(a); Z=13.6+hop
    M=lambda p:np.stack([-p[:,1],p[:,0],p[:,2]],-1)
    reg=lambda q:(q[:,0]>-3.4)&(q[:,0]<5.7)&(q[:,2]>Z-.1)
    def back(q):          # from the leaning rider to the upright one
        y=q[:,1]-lean*1.7; z=q[:,2]-Z; return np.stack([q[:,0],y*ca-z*sa,y*sa+z*ca+Z],-1)
    def pair(p):
        q=M(p)
        if not lean: return q,D0(q),None,None
        r=reg(q); d1=np.where(r,np.maximum(D0(q),np.minimum(np.minimum(q[:,0]+3.4,5.7-q[:,0]),q[:,2]-Z+.1)),D0(q)); b=back(q); d2=np.maximum(D0(b),Z-.1-b[:,2]); d2=np.maximum(d2,np.maximum(-3.4-b[:,0],b[:,0]-5.7)); return q,d1,b,d2
    arm=lambda q:capsule(q,(1.2,lean*6.8,Z-.4),(2.2,lean*9.4,3.6),1.0,.72) if lean else q[:,0]*0+99.; hand=lambda q:np.linalg.norm(q-V(2.3,lean*9.6,2.9),axis=1)-1.05 if lean else q[:,0]*0+99.
    def D(p): q,d1,b,d2=pair(p); return d1 if b is None else np.minimum(np.minimum(d1,d2),np.minimum(arm(q),hand(q)))*.8
    def pt(p): q,d1,b,d2=pair(p); return q if b is None else np.where((d2<d1)[:,None],b,q)
    def mat(p,N,ao): a_,s,g,e=mat0(pt(p),N,ao); q=M(p); A,H=arm(q)<.07,hand(q)<.07; a_=np.where(A[:,None],W((.10,.36,.62)),a_); a_=np.where((A&(q[:,2]<5.6))[:,None],W((1.,.80,.30)),a_); return np.where(H[:,None],W((.86,.60,.42)),a_),s,g,e
    return render(D,mat,300 if not lean else 350,300,33. if not lean else 38.5,se=se,off=(0,8.2),bump=(lambda p:b0(pt(p))) if b0 else None,relax=.7,**SF)
def person(coat,trim,cap,dirn,lean,arms,big=1.,bare=0):
    """a small figure made of soft parts. dirn: +1 looks at the player, -1 away. lean: how far he leans to the side he looks at. arms: 'rope' or 'grip'"""
    se=.62; T=lean
    def B(p): z=p[:,2]; return np.stack([p[:,0],p[:,1]*dirn-T*np.clip(z,0,30),z],-1)
    leg=lambda q:np.minimum(capsule(q,(-1.5*big,.2,1.0),(-1.0,0,5.0),.85*big,1.15*big),capsule(q,(1.5*big,.2,1.0),(1.0,0,5.0),.85*big,1.15*big)); boot=lambda q:np.minimum(ell(q,(-1.6*big,.7,.7),(1.0,1.6,.8)),ell(q,(1.6*big,.7,.7),(1.0,1.6,.8)))
    body=lambda q:smin(ell(q,(0,0,7.4),(2.5*big,1.8*big,3.2)),ell(q,(0,0,4.9),(2.5*big,1.9*big,1.7 if bare else 2.3)),1.0)
    if arms=="rope": H=[((-2.3,.2,9.0),(-1.6,2.8,7.4)),((2.3,.2,9.0),(1.4,3.6,7.0))]
    else: H=[((-2.6*big,.2,9.2),(-4.6*big,2.6,7.6)),((2.6*big,.2,9.2),(4.6*big,2.6,7.6))]
    if arms=="rope": arm=lambda q:np.minimum(capsule(q,H[0][0],H[0][1],1.0,.72),capsule(q,H[1][0],H[1][1],1.0,.72)); hand=lambda q:np.minimum(np.linalg.norm(q-V(*H[0][1]),axis=1),np.linalg.norm(q-V(*H[1][1]),axis=1))-.86
    else:
        E=[(-4.4*big,1.0,7.0),(4.4*big,1.0,7.0)]; F2=[(-3.2*big,3.9,8.0),(3.2*big,3.9,8.0)]; arm=lambda q:np.minimum(np.minimum(capsule(q,H[0][0],E[0],1.2*big,1.0*big),capsule(q,E[0],F2[0],1.0*big,.8)),np.minimum(capsule(q,H[1][0],E[1],1.2*big,1.0*big),capsule(q,E[1],F2[1],1.0*big,.8))); hand=lambda q:np.minimum(np.linalg.norm(q-V(*F2[0]),axis=1),np.linalg.norm(q-V(*F2[1]),axis=1))-1.0
    head=lambda q:np.minimum(ell(q,(0,.3,12.6),(2.15,2.05,2.3)),np.minimum(np.linalg.norm(q-V(-2.1,.2,12.4),axis=1)-.55,np.linalg.norm(q-V(2.1,.2,12.4),axis=1)-.55)); hair=lambda q:smax(ell(q,(0,-.1,12.9),(2.32,2.2,2.35)),(q[:,1]-1.0)*.8+(12.6-q[:,2])*.7,.2)
    hat=lambda q:smax(ell(q,(0,.1,13.5),(2.45,2.35,2.1)),13.4-q[:,2],.15) if cap is not None else q[:,0]*0+99.; belt=lambda q:np.maximum(ell(q,(0,0,5.7),(2.75*big,2.12*big,9)),np.abs(q[:,2]-5.7)-.52)
    fs=[leg,boot,body,arm,hand,head,hair,hat,belt]; D=lambda p:(lambda q:np.minimum.reduce([f(q) for f in fs])*.72)(B(p)); skin=W((.86,.60,.42))
    def mat(p,N,ao):
        q=B(p); i=np.argmin(np.stack([f(q) for f in fs]),0); f=fbm(q*1.3,3); C=np.stack([W((.93,.90,.84)) if bare else W((.16,.18,.28)),skin if bare else W((.20,.11,.07)),W(coat),W(coat),skin,skin,W((.06,.045,.04)),W(cap or (1,1,1)),W(trim)]).reshape(-1,3); a=C[i]*(.86+.28*f)[:,None]
        e=(i==2)&(np.abs(q[:,0])<.42)&(q[:,1]>0); a=np.where(e[:,None],W(trim),a); z=(i==7)&(np.abs(q[:,2]-14.0)<.42)&(np.sin(np.arctan2(q[:,1],q[:,0])*10)>-.2); a=np.where(z[:,None],W((1.,.82,.36)),a); cu=(i==3)&(np.minimum(np.linalg.norm(q-V(*H[0][1]),axis=1),np.linalg.norm(q-V(*H[1][1]),axis=1))<1.5); a=np.where(cu[:,None],W(trim),a)
        face=(i==5)&(q[:,1]>.8)
        for m in (-1,1): d=np.hypot((q[:,0]-m*.85)/.8,q[:,2]-12.7); a=np.where((face&(d<.40))[:,None],W((.05,.03,.03)),a); b=(np.abs(q[:,0]-m*.9)<.55)&(np.abs(q[:,2]-13.45-.12*(1-np.abs(q[:,0])))<.14); a=np.where((face&b)[:,None],W((.10,.06,.05)),a); c=np.hypot(q[:,0]-m*1.35,q[:,2]-11.9); a=np.where((face&(c<.45))[:,None],W((.93,.46,.36)),a)
        mo=face&(np.abs(q[:,0])<.6)&(np.abs(q[:,2]-11.35-.18*q[:,0]**2)<.13); a=np.where(mo[:,None],W((.55,.16,.14)),a); return a,np.where(i==8,.8,.25),26,a*.05
    return render(D,mat,round(200*big),round(300*big),13.5*big,se=se,off=(0,5.4*big+1.0+(1.6 if dirn*T<-.2 else 0)),relax=.7,**SF)
def wbone():
    """the white bone: a shin of a sheep, both ends of it are heads"""
    se=.72; L=6.2; r=rotz(.42); D=lambda p:(lambda q:np.minimum(smin(smin(capsule(q,(-L,0,1.7),(L,0,1.7),1.25),np.minimum(ell(q,(-L-.6,1.2,1.9),(1.9,1.65,1.7)),ell(q,(-L-.6,-1.2,1.9),(1.9,1.65,1.7))),1.3),np.minimum(ell(q,(L+.6,1.35,1.9),(1.8,1.7,1.7)),ell(q,(L+.6,-1.35,1.9),(1.8,1.7,1.7))),1.3),99)*.8)(p@r)
    def mat(p,N,ao): f=fbm(p*.9,4); a=mixc(W((.80,.74,.62)),W((1.,.98,.92)),ss(.25,.7,f*.6+ao*.5)); return a,.9,40,a*.16+chrome(N,fv(se),V(1,1,1),(0,0,0))*.05
    return render(D,mat,300,200,18.6,se=se,off=(0,1.0),bump=lambda p:.16*(fbm(p*1.1,3)-.5),**SK)
def peb(k):
    """river pebbles, each of its own colour"""
    se=.72; S=[(3.3,2.8,2.1),(2.9,3.1,2.2),(3.5,2.6,2.0),(3.0,2.9,2.4)][k]; c=[((.46,.52,.56),(.80,.84,.84)),((.52,.24,.16),(.84,.52,.38)),((.62,.56,.42),(.95,.90,.76)),((.16,.30,.30),(.42,.62,.58))][k]; D=lambda p:(ell(p@rotz(.5*k),(0,0,S[2]*.92),S)+.22*(fbm(p*.5+7*k,3)-.5))*.85
    def mat(p,N,ao): f=fbm(p*1.1+k*5,4); v=np.abs(np.sin(p[:,0]*(.5+.1*k)+p[:,2]*.9+2.4*fbm(p*.35+k,3)*3)); a=mixc(W(c[0]),W(c[1]),ss(.25,.75,f)); a=np.where((v<.10)[:,None],W((.97,.95,.90)),a); return a,1.1,44,chrome(N,fv(se),V(1,1,1),(0,0,0))*.09
    return render(D,mat,150,140,8.0,se=se,off=(0,1.0),**SK)
def tcoin():
    """a silver coin with a hole-less face: rays and a horn sign, our own"""
    se=.72; n=norm(V(.10,.20,1.)); u=norm(np.cross(V(0,1,0),n)); w=np.cross(n,u); C=V(0,0,.75); R=2.9
    def loc(p): q=p-C; return q@u,q@w,q@n
    def D(p): x,y,z=loc(p); r=np.hypot(x,y); return np.maximum(r-R,np.abs(z)-.42+.10*ss(R-.55,R-.35,r)*-1+.10)*.8
    def mat(p,N,ao):
        x,y,z=loc(p); r=np.hypot(x,y); an=np.arctan2(y,x); a=np.zeros((len(p),3),F)+W((1.,.78,.26)); h=horns(x,-(-y)+.25,.8)<.19; ray=(r>1.75)&(r<2.25)&(np.cos(an*14)>.1); dk=(h|ray|(np.abs(r-R+.35)<.09)); a=np.where(dk[:,None],W((.52,.30,.05)),a); return a,1.6,50,chrome(N,fv(se),V(1,1,1),(0,0,0))*.28
    return render(D,mat,120,110,6.8,se=se,off=(0,.5),**SK)
def thorn():
    """a ball of camel thorn"""
    se=.62; rng=np.random.RandomState(5); d=norm(rng.normal(size=(34,3)).astype(F)); d[:,2]=np.abs(d[:,2])*.9+.05; d=norm(d); ln=3.0+rng.rand(34)*1.7
    def sp(p):
        m=np.full(len(p),99.,F)
        for a,l in zip(d,ln): m=np.minimum(m,capsule(p,(0,0,.8),tuple(a*l+V(0,0,.8)),.26,.06))
        return m
    ball=lambda p:ell(p,(0,0,1.7),(2.5,2.4,1.9))+.8*(np.abs(vnoise(p*2.4)-.5)); D=lambda p:np.minimum(sp(p),ball(p))*.6
    def mat(p,N,ao): f=fbm(p*1.7,3); s=sp(p)<ball(p); a=np.where(s[:,None],mixc(W((.50,.36,.16)),W((.93,.82,.50)),ss(2,5,np.linalg.norm(p,axis=1))),mixc(W((.16,.24,.08)),W((.46,.52,.20)),f)); return a,.15,14,a*.05
    return render(D,mat,190,180,11.,se=se,off=(0,2.0),relax=.6,**SF)
def hold9():
    """a boulder that stands fast in the earth, with a groove worn by ropes"""
    se=.66; D=lambda p:(smax(ell(p,(0,0,1.6),(4.4,3.7,3.6))+.9*(fbm(p*.42+3,3)-.5),-p[:,2],.2)+.28*np.exp(-((p[:,2]-2.6)/.4)**2))*.75
    def mat(p,N,ao): f=fbm(p*.9,4); a=mixc(W((.36,.36,.38)),W((.78,.76,.72)),ss(.28,.72,f)); m=ss(.55,.75,fbm(p*.7+9,3))*ss(.2,.8,N[:,2]); a=mixc(a,W((.42,.54,.26)),m*.8); return a,.3,20,a*.03
    return render(D,mat,190,180,11.,se=se,off=(0,2.0),bump=lambda p:.25*(fbm(p*1.8,4)-.5),**SF)
JOBS=dict(pull0=lambda:person((.05,.46,.52),(1.,.78,.25),(.03,.36,.38),-1,-.34,"rope"),pull1=lambda:person((.74,.12,.12),(1.,.86,.45),(.52,.06,.08),1,-.34,"rope"),pal=lambda:person((.95,.62,.14),(.99,.95,.85),(.12,.40,.62),1,0,"rope"),balu0=lambda:person((.80,.12,.12),(1.,.82,.34),None,1,.10,"grip",1.32,1),balu1=lambda:person((.10,.36,.78),(1.,.82,.34),None,-1,.10,"grip",1.32,1),wbone=wbone,tcoin=tcoin,thorn=thorn,hold9=hold9)
for _i in range(4): JOBS[f"peb{_i}"]=lambda i=_i:peb(i)
for _p in range(4):
    for _l in (-1,0,1): JOBS[f"ride{_p}{_l+1}"]=lambda p=_p,l=_l:ride(p,l)
if __name__=="__main__":
    OUT=sys.argv[1]
    for n in sys.argv[2:]: img(JOBS[n]()).save(f"{OUT}/{n}.png"); print(n,flush=True)
