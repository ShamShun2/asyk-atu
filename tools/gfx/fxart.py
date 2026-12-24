"""sprites of the second set of animations. usage: fxart.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
from things import W,mixc,pick,SKY
from trialart import R2,ang,capsm
from mats import cell3,sf
roty=lambda a:np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]],F)
# ---------- a snow leopard at a gallop: eight frames ----------
def leo(i):
    q=i/8*2*np.pi; c=np.cos(q); s=np.sin(q); flex=-.9*c; z0=8.3+.9*s; P=.10*s
    X=lambda p:(p-V(0,0,z0))@roty(P); ch=V(5.0-.5*(1-c),0,.2); hi=V(-5.2+.7*(1-c),0,.1); mid=V(0,0,.1+flex*-.9+.5)
    H=V(10.4-.5*(1-c),0,2.5+.3*c)
    def leg(o,a,b,l1,l2,f,y): k=o+V(l1*np.sin(a),0,-l1*np.cos(a)); t=a+b; m=k+V(l2*np.sin(t),0,-l2*np.cos(t)); return o+V(0,y,0),k+V(0,y,0),m+V(0,y,0),m+V(1.15*np.cos(f),y,1.15*np.sin(f)-.1)
    L=[]
    for y,d in ((-1.45,0),(1.45,.55)):
        cc=np.cos(q-d); sn=np.sin(q-d); a=.15+.95*cc; b=-(.18+1.0*max(0,-sn)**1.2); L.append((leg(ch+V(.4,0,-1.2),a,b,3.5,3.7,-.35+a*.6,y),1.42,.92,.72))
        cc=-np.cos(q-d+.25); sn=-np.sin(q-d+.25); a=.42+.85*cc; b=-(.75-.35*cc+.7*max(0,-sn)); L.append((leg(hi+V(-.2,0,-.8),a,b,3.8,4.1,-.2+(a+b)*.4,y),1.75,.98,.74))
    tl=[hi+V(-2.0,0,.7)]; a=np.pi-.25
    for j in range(9): a-=.02+.13*np.sin(q+j*.55)*1.0+(.10 if j<4 else -.22); tl.append(tl[-1]+V(1.35*np.cos(a),0,1.35*np.sin(a)))
    def body(u): b=smin(smin(ell(u,ch,(3.6,2.45,2.95)),ell(u,hi,(3.3,2.35,2.8)),2.2),ell(u,mid,(4.6,2.05,2.25)),1.8); return smin(b,capsule(u,ch+V(1.4,0,.9),H+V(-.8,0,-.3),2.05,1.6),1.2)
    def legs(u):
        m=np.full(len(u),99.,F)
        for (o,k,n,f),r1,r2,r3 in L: m=np.minimum(m,smin(smin(capsule(u,o,k,r1,r2),capsule(u,k,n,r2,r3),.5),capsule(u,n,f,.86,.82),.4))
        return m
    def tail(u):
        m=np.full(len(u),99.,F)
        for j,(a_,b_) in enumerate(zip(tl[:-1],tl[1:])): m=smin(m,capsule(u,a_,b_,.72+.05*j,.77+.05*j),.25)
        return m
    head=lambda u:smin(smin(ell(u-H,(0,0,0),(2.35,2.1,2.05)),ell(u-H,(1.75,0,-.6),(1.25,1.2,.95)),.55),ell(u-H,(1.5,0,-1.05),(.95,.8,.45)),.3)
    ears=lambda u:np.minimum(ell(u-H,(-.7,1.35,1.8),(.45,.80,.95)),ell(u-H,(-.7,-1.35,1.8),(.45,.80,.95)))
    fur=lambda p:(lambda u:smin(smin(smin(body(u),legs(u),.9),tail(u),.6),smin(head(u),ears(u),.25),.4))(X(p))
    eye=lambda p:np.minimum(np.linalg.norm(X(p)-H-V(1.25,1.36,.42),axis=1),np.linalg.norm(X(p)-H-V(1.25,-1.36,.42),axis=1))-.36
    nose=lambda p:ell(X(p)-H,(2.78,0,-.18),(.30,.42,.26)); fs=[fur,eye,nose]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.80
    def loc(u):                                             # the spots move with the part of the body they are on
        d=[np.minimum(body(u),head(u)),tail(u)]; w=[u*1.0+V(3,0,0),u*1.1]
        for (o,k,n,f),r1,r2,r3 in L:
            for a_,b_,r,g in ((o,k,r1,0),(k,n,r2,5)): e=norm(b_-a_); v=u-a_; t=v@e; d.append(capsule(u,a_,b_,r,r)); w.append(np.stack([t+g,v[:,1],v[:,0]*-e[2]+v[:,2]*e[0]],-1)*1.35)
        i_=np.argmin(np.stack(d),0); return np.take_along_axis(np.stack(w),i_[None,:,None],0)[0],i_
    def bump(p): return .07*(vnoise(p*V(2.2,3.6,3.6))-.5)+.05*(vnoise(p*V(4,9,9))-.5)
    def mat(p,N,ao):
        i_=pick(fs,p); u=X(p); w,j=loc(u); w=w+.5*(np.stack([vnoise(w*.8),vnoise(w*.8+9),vnoise(w*.8+31)],-1)-.5); d1,d2,k=cell3(w*.66); ring=sf(np.abs(d1-.31),.12,.12)*ss(.16,.28,vnoise(w*1.9+3)); s1,_,kk=cell3(w*.85+40); dots=sf(s1,.27,.12)*(kk>.25); h=u-H; hd=np.linalg.norm(h,axis=1)<2.6
        r=np.where(j>1,dots,ring); r=np.where(hd,sf(cell3(u*1.5+3)[0],.20,.12)*(h[:,0]<.9),r); r=np.where(j==1,ss(.35,.65,.5+.5*np.sin(np.linalg.norm(u-tl[0],axis=1)*2.4)),r); f=vnoise(p*V(3,8,8)); a=mixc(W((.86,.86,.86)),W((.74,.73,.72)),ss(.3,.7,fbm(u*.5,3))); inn=sf(d1,.24,.12)*(j<1)*~hd; a=a*(1-.25*inn[:,None]*V(.6,.8,1)); a=mixc(a,W((.98,.97,.95)),ss(.2,-.7,N[:,2])*.6+.6*((h[:,0]>1.0)&(h[:,2]<-.35)))
        a=a*(1+.24*(f-.5))[:,None]; a=mixc(a,W((.09,.08,.085)),np.clip(r,0,1)*(1-.8*ss(-.35,-.8,N[:,2]))); a=np.where((i_==1)[:,None],W((.55,.78,.52)),a); e=np.minimum(np.linalg.norm(h-V(1.52,1.32,.32),axis=1),np.linalg.norm(h-V(1.52,-1.32,.32),axis=1)); a=np.where(((i_==1)&(e<.20))[:,None],W((.03,.03,.03)),a); a=np.where((i_==2)[:,None],W((.42,.22,.20)),a); a=mixc(a,W((.07,.06,.06)),(i_==0)*hd*ss(.62,.45,np.linalg.norm(h-V(1.25,np.where(h[:,1:2]>0,1.18,-1.18)[:,0].mean()*0,.32),axis=1))*.0+(i_==0)*np.maximum(ss(.56,.42,np.linalg.norm(h-V(1.25,1.36,.42),axis=1)),ss(.56,.42,np.linalg.norm(h-V(1.25,-1.36,.42),axis=1)))*.85)
        return a,np.where(i_==1,.8,.10),np.where(i_==1,60,14),.10*a
    return render(D,mat,340,190,37.4,se=.36,off=(-1.6,8.2),bump=bump,relax=.8,sun=norm(V(-.25,.58,.78)),sky=(.54,.56,.62),ground=(.36,.33,.30))
# ---------- the blue ram: a head with coiled horns, seen from the front ----------
def ram():
    C=V(0,0,0); fw=lambda p:(p*V(-1,-1,1))@rotx(.18)
    hs=[]
    for m in (-1,1):
        t=np.linspace(0,1,40); a=2.55-t*2*np.pi*1.22; r=3.9*(1-.66*t**.9); hs.append(np.stack([m*(4.9+r*np.cos(a)+1.1*t),-1.2-2.6*t**.8-1.0*np.sin(t*3.1),2.2+1.25*r*np.sin(a)-.9*t],-1).astype(F))
    rad=lambda t:1.75*(1-.84*t)+.12
    def horn(p,want=0):
        q=fw(p); m=np.full(len(q),99.,F); tt=np.zeros(len(q),F)
        for H in hs:
            n=len(H)-1
            for j in range(n):
                a,b=H[j],H[j+1]; ba=b-a; h=np.clip((q-a)@ba/(ba@ba),0,1); t=(j+h)/n; d=np.linalg.norm(q-a-h[:,None]*ba,axis=1)-rad(t); u=d<m; m=np.where(u,d,m); tt=np.where(u,t,tt)
        return (m,tt) if want else m
    skull=lambda p:(lambda q:smin(smin(ell(q,(0,.4,1.4),(2.7,3.0,2.9)),ell(q,(0,-2.4,-2.0),(1.75,2.2,2.9)),1.4),ell(q,(0,-3.6,-3.9),(1.35,1.3,1.25)),.9))(fw(p))
    ear=lambda p:(lambda q:np.minimum.reduce([ell((q-V(m*3.5,-.2,-.1))@rotz(0)@roty(m*.55),(0,0,0),(2.0,.45,.85)) for m in (-1,1)]))(fw(p))
    tuft=lambda p:ell(fw(p),(0,-1.1,3.6),(2.0,1.7,1.35))+.5*(vnoise(p*1.6)-.5); eye=lambda p:(lambda q:np.minimum(np.linalg.norm(q-V(2.02,-1.75,1.0),axis=1),np.linalg.norm(q-V(-2.02,-1.75,1.0),axis=1))-.52)(fw(p))
    fs=[skull,ear,tuft,eye,horn]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.75
    nost=lambda q:np.minimum(np.linalg.norm(q-V(.62,-4.75,-3.6),axis=1),np.linalg.norm(q-V(-.62,-4.75,-3.6),axis=1))
    def bump(p):
        i=pick(fs,p); m,t=horn(p,1); q=fw(p); return np.where(i==4,.26*np.sin(t*84)*(1-.6*t)+.08*(fbm(p*2,3)-.5),np.where(i==2,.35*(vnoise(p*3)-.5),.14*(fbm(p*1.6,3)-.5)-.35*sf(nost(q),.26,.12)-.10*sf(np.abs(q[:,2]+4.25)+9*(q[:,1]>-3.4),.06,.12)))
    def mat(p,N,ao):
        i=pick(fs,p); m,t=horn(p,1); q=fw(p); f=fbm(p*1.1,4); a=mixc(W((.06,.50,.66)),W((.36,.88,.92)),ss(.25,.75,f*.6+.4*ao)); gold=mixc(W((.60,.36,.07)),W((1.0,.78,.28)),ss(.25,.75,.5+.5*np.sin(t*84)*.6+.4*(f-.5))); a=np.where((i==4)[:,None],gold,a); a=np.where((i==2)[:,None],mixc(W((.75,.93,.95)),W((.45,.82,.88)),f),a); a=np.where((i==3)[:,None],W((1,.86,.40)),a)
        o=(i==0)&(q[:,1]<0); x=np.abs(q[:,0]); z=q[:,2]; orn=np.maximum(sf(np.abs(np.hypot(x-.75,z-.4)-.55),.10,.07),sf(x,.10,.07)*(z<.4)*(z>-2.0)); orn=np.maximum(orn,sf(np.abs(np.hypot(x,(z+2.4)*.8)-.45),.09,.07)); a=mixc(a,W((.98,.80,.34)),orn*o*(N[:,1]>.25)); a=mixc(a,W((.02,.10,.14)),sf(nost(q),.24,.10)*(i==0))
        em=np.where((i==3)[:,None],W((.7,.5,.12)),a*.16); return a,np.where(i==4,.8,np.where(i==3,.9,.35)),np.where(i==4,26,40),em
    return render(D,mat,300,270,25.,se=.22,off=(0,.6),bump=bump,relax=.75,sun=norm(V(-.45,.60,.66)),sky=(.56,.62,.70),ground=(.28,.30,.32))
# ---------- crystals of ice that shoot out of the ground ----------
def ice(k):
    g=np.random.RandomState([4,11,23][k]); S=[]
    for j in range(5 if k else 6): a=g.uniform(0,2*np.pi); t=0 if j==0 else g.uniform(.25,.62); n=norm(V(np.cos(a)*np.sin(t),np.sin(a)*np.sin(t),np.cos(t))); S.append((V(*(g.uniform(-1.3,1.3,2) if j else (0,0)),-1.),n,(11.5 if j==0 else g.uniform(4.5,8.0)),(1.75 if j==0 else g.uniform(.9,1.35)),g.uniform(0,1)))
    def one(p,o,n,l,r,w):
        e=norm(np.cross(n,V(.3,.9,.1))); b=np.cross(n,e); q=p-o; z=q@n; x=q@e; y=q@b; a=np.arctan2(y,x)+w; s=np.pi/3; m=np.abs((a+s/2)%s-s/2); h=np.hypot(x,y)*np.cos(m)+0; return np.maximum(np.maximum((h-r*(1-.12*z/l)),h*.93+(z-l)*.40),-z)*.9
    D=lambda p:np.minimum.reduce([one(p,*c) for c in S])*.85
    def mat(p,N,ao):
        f=fbm(p*.9,4); w=p-N*1.2; cr=sf(np.abs(vnoise(w*V(.9,.9,.45)+7)-.5),.012,.03); z=np.clip(p[:,2]/11,0,1); a=mixc(W((.16,.46,.66)),W((.78,.92,.98)),np.clip(ss(.45,.75,f)*.7+.45*z,0,1)); L=np.clip(-(N@SUN)*.5+.5,0,1); em=(.10+.55*L**1.6)[:,None]*V(.20,.60,.85)+cr[:,None]*V(.40,.50,.55)+ss(1.4,0,p[:,2])[:,None]*V(.35,.42,.46)*(.6+.8*f)[:,None]; return a*.62,1.3,70,em
    return render(D,mat,170,210,17.,se=.62,off=(0,3.9),bump=lambda p:.10*(fbm(p*V(1.6,1.6,.6),3)-.5),relax=.85,sky=(.52,.66,.80),ground=(.25,.45,.60))
# ---------- a yurt put together: lattice and door; the roof poles and the shanyraq; felt; ropes, bands and ornament ----------
def yurt(st):
    R=13.; Hw=7.6; Ht=15.6; r0=3.0; dome=lambda r:Hw+(Ht-Hw)*(1-np.clip((r-r0)/(R-r0),0,1)**1.55); a_=lambda p:np.arctan2(p[:,0],p[:,1]); r=R2; dw=.27
    indoor=lambda p:(np.abs(a_(p))<dw)&(p[:,2]<Hw+.3)&(p[:,1]>0)
    def lattice(p): a=a_(p)/(2*np.pi)*34; z=p[:,2]/Hw*3.2; k=lambda s:np.abs(((a+s*z)%1)-.5); w=2*np.pi*R/34; c=np.minimum(k(1),k(-1))*w*.72; d=np.maximum(np.abs(r(p)-R+.4)-.26,c-.30); d=np.minimum(d,np.hypot(r(p)-R+.4,p[:,2]-Hw+.2)-.36); d=np.maximum(np.maximum(d,p[:,2]-Hw),-p[:,2]); return np.where(np.abs(a_(p))<dw+.02,np.maximum(d,.3),d)*.6
    door=lambda p:np.minimum(np.minimum(rbox(p,(3.75,R-.2,3.8),(.55,.6,4.0),.12),rbox(p,(-3.75,R-.2,3.8),(.55,.6,4.0),.12)),np.minimum(rbox(p,(0,R-.2,7.7),(4.5,.7,.55),.12),rbox(p,(0,R-.2,.25),(4.0,.6,.4),.1))); leaf=lambda p:rbox(p,(0,R-.45,4.0),(3.3,.22,3.7),.08)
    def poles(p): a=a_(p)/(2*np.pi)*40; k=np.abs(((a)%1)-.5)*2*np.pi*np.maximum(r(p),2)/40; z=dome(r(p)); return np.maximum(np.maximum(np.hypot(k,(p[:,2]-z)*.75)-.27,r(p)-R+.3),r0-r(p))*.7
    def shan(p): q=p-V(0,0,Ht); m=np.hypot(r(q)-r0,q[:,2])-.52; x=np.abs(q[:,0]); y=np.abs(q[:,1]); zz=.9*(1-(r(q)/r0)**2); m=np.minimum(m,np.maximum(np.minimum(np.hypot(np.minimum(np.abs(x-.55),np.abs(x)),q[:,2]-zz),np.hypot(np.minimum(np.abs(y-.55),np.abs(y)),q[:,2]-zz))-.24,r(q)-r0)); return m*.75
    def felt(p): z=p[:,2]; wall=np.maximum(np.abs(r(p)-R-.15)-.35,np.maximum(z-Hw-.1,-z)); rf=np.maximum(np.maximum(np.abs(z-dome(r(p))-.35)-.35,r(p)-R-.35),r0+.1-r(p)); d=np.minimum(wall,rf*.72); return np.where(indoor(p),np.maximum(d,.35),d)*.75
    fs=[lattice,door]+([poles,shan] if st>0 else [])+([felt] if st>1 else [])+([leaf] if st>1 else []); nm=["l","d"]+(["p","s"] if st>0 else [])+(["f"] if st>1 else [])+(["v"] if st>1 else []); D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    kind=lambda p:np.array(nm)[pick(fs,p)]
    def horns(u,v): x=np.abs(u); return np.maximum(sf(np.abs(np.hypot(x-.62,v-.35)-.42),.13,.08)*~((v<.2)&(x<.6)),np.maximum(sf(x,.14,.08)*(v<.5)*(v>-1.1),sf(np.abs(np.hypot(x-.5,v+.95)-.30),.11,.08)))
    def bump(p): k=kind(p); rp=0 if st<3 else ss(.22,.08,np.abs(((p[:,2]+1.1)%2.7)-1.35)); return np.where(k=="f",.16*(fbm(p*1.1,4)-.5)+(.18*rp*(p[:,2]<Hw) if st>2 else 0),.14*(fbm(p*V(2,2,.6),3)-.5))
    def mat(p,N,ao):
        k=kind(p); f=fbm(p*.7,4); wood=mixc(W((.62,.20,.10)),W((.86,.40,.18)),ss(.25,.75,f)); a=wood; a=np.where((k=="d")[:,None],mixc(W((.10,.42,.46)),W((.16,.56,.58)),f),a); g=(k=="d")&(np.abs(((p[:,2]+p[:,0])%1.5)-.75)<.26); a=np.where(g[:,None],W((.97,.78,.30)),a); a=np.where((k=="s")[:,None],mixc(W((.68,.14,.08)),W((.88,.28,.12)),f),a)
        fe=mixc(W((.86,.80,.69)),W((.97,.94,.88)),ss(.25,.75,f)); z=p[:,2]; t=a_(p)
        if st>2:
            red=W((.72,.10,.07)); w=2*np.pi*R; n=18; u=((t/(2*np.pi)*n)%1-.5)*w/n; b=(np.abs(z-Hw+.9)<1.5)&(r(p)>R-.4); fe=np.where(b[:,None],red,fe); fe=mixc(fe,W((.98,.86,.52)),horns(u/1.35,(z-Hw+.75)/1.35)*b); fe=np.where((np.abs(np.abs(z-Hw+.9)-1.5)<.17)[:,None]&(r(p)>R-.4)[:,None],W((.08,.36,.42)),fe); rr=r(p); n2=10; q=((t/(2*np.pi)*n2)%1-.5)*2*np.pi*rr/n2; roof=(rr<R-.2)&(z>Hw-.3); fe=mixc(fe,red,horns(q/2.0,(rr-8.8)/-2.0)*roof); fe=np.where((roof&(np.abs(rr-4.2)<.55))[:,None],red,fe); fe=mixc(fe,W((.55,.36,.20)),ss(.22,.10,np.abs(((z+1.1)%2.7)-1.35))*(rr>R-.4)*(z<Hw-2.8)*.85)
        a=np.where((k=="f")[:,None],fe,a); lf=mixc(W((.60,.12,.08)),W((.80,.20,.12)),f); pn=horns(p[:,0]/1.5,(z-4.2)/1.7); lf=mixc(lf,W((.98,.80,.34)),np.maximum(pn,sf(np.abs(np.maximum(np.abs(p[:,0])/3.0,np.abs(z-4.0)/3.3)-.86),.03,.03))); a=np.where((k=="v")[:,None],lf,a); return a*(1+.14*(vnoise(p*V(5,5,5))-.5))[:,None],np.where(k=="f",.03,.22),16,.05*a
    return render(D,mat,400,310,33.,se=.50,off=(0,6.3),bump=bump,relax=.8,sun=norm(V(-.50,.52,.70)),**SKY)
def star():
    def D(p): a=np.arctan2(p[:,0],p[:,1]); r=R2(p); s=np.abs(((a/(2*np.pi)*5+.5)%1)-.5)*2; e=np.interp(s,[0,1],[1.25,3.0]); return np.maximum(r-e+0*r,np.abs(p[:,2])-1.1*(1-r/3.2))*.5
    def mat(p,N,ao): return W((1,.84,.36))*np.ones((len(p),1),F),.9,24,W((.34,.24,.05))*np.ones((len(p),1),F)
    return render(D,mat,72,72,6.6,se=.96,relax=.8,sky=(.7,.66,.55),ground=(.5,.35,.15))
# ---------- a cloudlet of steppe dust: the whirlwind is made of a hundred of them ----------
def puff(k,w=96):
    n=40; X,Y=np.meshgrid((np.arange(w)+.5-w/2)/w*2.3,(np.arange(w)+.5-w/2)/w*-2.3); C=np.zeros((w,w,3),F); T=np.ones((w,w),F); den=lambda x,y,z:np.clip((1-np.sqrt(x*x+y*y*1.25+z*z))*1.5+2.3*(fbm(np.stack([x.ravel()*2.1,y.ravel()*2.1,z.ravel()*2.1],-1).astype(F)+11*k+3,5,.55).reshape(w,w)-.56),0,1)
    for a in range(n):
        z=np.full((w,w),1.1-2.2*(a+.5)/n,F); d=den(X,Y,z); sh=np.exp(-1.5*(den(X-.16,Y+.24,z+.10)+den(X-.32,Y+.5,z+.2))); al=1-np.exp(-d*.42); c=V(.42,.28,.18)+(V(1.0,.86,.64)-V(.42,.28,.18))*np.clip(sh*1.05,0,1)[...,None]; C+=(T*al)[...,None]*c; T=T*(1-al)
    A=1-T; return np.concatenate([C/np.maximum(A,1e-4)[...,None],A[...,None]],-1)
JOBS={**{f"leo{i}":(lambda i=i:leo(i)) for i in range(8)},"ram":ram,**{f"ice{i}":(lambda i=i:ice(i)) for i in range(3)},**{f"yurt{i}":(lambda i=i:yurt(i)) for i in range(4)},"star":star,**{f"puff{i}":(lambda i=i:puff(i)) for i in range(3)}}
if __name__=="__main__":
    for n in sys.argv[2:]: a=JOBS[n](); img(a).save(f"{sys.argv[1]}/{n}.png"); print(n,flush=True)
