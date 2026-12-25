"""sprites of the third set of animations: a mirror ball, notes, blots of paint, a crown of water, a drop. usage: partyart.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
from things import W,mixc,pick
from mats import chrome
SK=dict(sky=(.50,.52,.58),ground=(.34,.31,.28))
FV=norm(V(0,-(1-.6**2)**.5,-.6))
LAMP=np.array([(1.0,.14,.62),(.10,.80,1.0),(1.0,.78,.16),(.62,.28,1.0)],F)
def ball(i):
    """a ball of small mirrors on a string; four frames, in each the mirrors catch other lamps"""
    R=9.; C=V(0,0,R+.4); D=lambda p:np.minimum(np.linalg.norm(p-C,axis=1)-R,np.minimum(capsule(p,(0,0,2*R),(0,0,2*R+1.6),1.5),capsule(p,(0,0,2*R),(0,0,60),.18)))
    def tl(p): q=(p-C)/R; la=np.arcsin(np.clip(q[:,2],-1,1))/np.pi*18; r=np.floor(la); n=np.maximum(4,np.round(36*np.cos((r+.5)*np.pi/18))); lo=(np.arctan2(q[:,1],q[:,0])/(2*np.pi)+.5)*n+i*.25; c=np.floor(lo); return np.maximum(ss(.39,.46,np.abs(lo-c-.5)),ss(.39,.46,np.abs(la-r-.5))),(c%n).astype(np.int64),r.astype(np.int64)
    def bump(p): return -.25*tl(p)[0]*(p[:,2]<2*R+.2)
    def mat(p,N,ao):
        j,c,r=tl(p); top=p[:,2]>2*R+.1; h=np.stack([__import__("march")._hash(c+7*i,r+40,np.full(len(p),k)) for k in (1,2,3,4)],-1); Nt=norm(N+.45*(h[:,:3]-.5)); l=LAMP[np.clip((h[:,3]*4).astype(int),0,3)]; on=(h[:,0]*7.13%1>.62)*1.; em=chrome(Nt,FV,V(.92,.95,1.05),(.07,.06,.13))*.95*(1-.6*on)[:,None]+l*(on*(.45+.8*h[:,1]))[:,None]; em=em*(1-.93*j)[:,None]
        em=np.where(top[:,None],chrome(N,FV,V(.8,.78,.8))*.5,em); return np.zeros((len(p),3),F)+V(.06,.06,.08),1.2*(1-j),60,em
    return render(D,mat,220,290,24.,se=.6,off=(0,11.4),bump=bump,**SK)
def note(k):
    """golden notes that stand up and look at the player"""
    X=lambda p:p; head=lambda p,x:ell((p-V(x,0,2.2))@np.array([[np.cos(.35),0,-np.sin(.35)],[0,1,0],[np.sin(.35),0,np.cos(.35)]],F),(0,0,0),(2.3,1.25,1.65)); fs=[]
    if k==0:
        fl=lambda p:np.minimum(capsule(p,(2.0,0,11.8),(4.7,0,8.6),.75,.55),capsule(p,(4.7,0,8.6),(4.2,0,5.6),.55,.2)); D=lambda p:smin(smin(head(p,0),capsule(p,(2.0,0,2.5),(2.0,0,11.8),.5),.3),fl(p),.35)*.9; off=(1.2,5.2)
    else:
        D=lambda p:smin(np.minimum(smin(head(p,-3.0),capsule(p,(-1.0,0,2.5),(-1.0,0,11.2),.46),.3),smin(head(p+V(0,0,-1.2),4.0),capsule(p,(6.0,0,3.7),(6.0,0,12.4),.46),.3)),rbox((p-V(2.5,0,11.6))@np.array([[1,0,-.17],[0,1,0],[.17,0,1]],F),(0,0,0),(3.9,.55,.95),.3),.2)*.85; off=(1.6,5.6)
    def mat(p,N,ao): f=fbm(p*.9,3); a=mixc(W((.78,.40,.05)),W((1.0,.78,.24)),ss(.2,.7,f*.5+.5*ao)); return a*.45,.9,34,chrome(N,norm(V(0,-.94,-.35)),V(1,.78,.28))*1.25*(.4+.6*ao)[:,None]+.16*a
    return render(D,mat,130,150,15.5,se=.35,off=off,**SK)
def splat(k):
    """thick wet paint on the ground, with drops that have flown aside"""
    g=np.random.RandomState([5,18,31][k]); col=[(1.0,.09,.46),(.04,.66,.92),(1.0,.76,.05)][k]; B=[(0,0,6.6,1.0)]
    for j in range(11): a=j/11*2*np.pi+g.uniform(-.2,.2); r=g.uniform(6.4,12.2); w=g.uniform(1.0,2.2); B.append((np.cos(a)*r,np.sin(a)*r,w,.75)); B.append((np.cos(a)*r*.58,np.sin(a)*r*.58,w*.95+.5,.75))
    for j in range(7): a=g.uniform(0,6.28); r=g.uniform(12,14.6); B.append((np.cos(a)*r,np.sin(a)*r,g.uniform(.4,.95),.5))
    def D(p):
        m=np.full(len(p),99.,F)
        for x,y,r,h in B: m=smin(m,ell(p,(x,y,0),(r,r,h)),.9)
        return np.maximum(m,-p[:,2])*.55
    bump=lambda p:.10*(fbm(p*.5,3)-.5)
    def mat(p,N,ao): f=fbm(p*.35+k,3); a=W(col)*(.78+.4*f)[:,None]; return a,1.25,46,a*.16+chrome(N,FV,V(1,1,1),(0,0,0))*.10
    return render(D,mat,260,260,32.,bump=bump,relax=.6,**SK)
def crown(i):
    """water that has been hit: a wall with teeth that rises and falls back; five frames"""
    H=[2.4,5.0,6.6,5.4,2.6][i]; R=[6.0,7.6,9.2,10.6,11.8][i]; T=[1.2,.95,.75,.60,.5][i]; n=13; rg=np.random.RandomState(4); kk=rg.uniform(.72,1.12,n)
    def D(p):
        a=np.arctan2(p[:,1],p[:,0]); s=(a/(2*np.pi)+.5)*n; j=np.floor(s).astype(int)%n; f=s-np.floor(s)-.5; tooth=np.cos(f*np.pi)**2; h=H*(.52+.62*tooth*kk[j]); z=p[:,2]; r=np.hypot(p[:,0],p[:,1]); w=R+z*.24+.03*z*z*.5; wall=np.maximum(np.abs(r-w)-T*np.clip(1.15-z/(h+.01)*.62,.18,1.2),np.maximum(z-h,-z)); aj=(j+.5)/n*2*np.pi-np.pi; m=wall
        for q in (-1,0,1): jj=(j+q)%n; b=(j+q+.5)/n*2*np.pi-np.pi; hh=H*1.14*kk[jj]; ww=R+hh*.24+.015*hh*hh; m=smin(m,np.linalg.norm(p-np.stack([np.cos(b)*ww,np.sin(b)*ww,hh+.3],-1),axis=1)-(.55+.35*kk[jj]),.55)
        ring=np.maximum(np.abs(r-R-3.4-i*.7)-.7+z*.8,-z); return np.minimum(m,ring)*.55
    bump=lambda p:.16*(fbm(p*V(.8,.8,.35),3)-.5)
    def mat(p,N,ao): t=np.clip(p[:,2]/(H+1),0,1); a=mixc(W((.05,.38,.62)),W((.62,.92,1.0)),t); fr=(1-np.clip(-(N@FV),0,1))**1.6; return a*.55,1.3,60,a*(.22+.30*t)[:,None]+fr[:,None]*V(.45,.80,.95)*.55+chrome(N,FV,V(.8,.96,1),(0,.05,.1))*.28
    a=render(D,mat,270,220,36.,se=.62,off=(0,5.0),bump=bump,relax=.6,**SK); a[...,3]*=.86; return a
def drop():
    D=lambda p:smin(np.linalg.norm(p-V(0,0,2.2),axis=1)-2.1,capsule(p,(0,0,2.6),(0,0,6.6),1.5,.12),.7)
    def mat(p,N,ao): fr=(1-np.clip(-(N@FV),0,1))**1.7; return np.zeros((len(p),3),F)+V(.05,.30,.45),1.4,70,V(.10,.42,.62)*(.4+.6*np.clip(1-ao,0,1))[:,None]+fr[:,None]*V(.55,.90,1.0)*.8+chrome(N,FV,V(.85,.97,1),(0,.05,.1))*.35
    return render(D,mat,60,80,6.2,se=.5,off=(0,3.0),**SK)
def fly():
    """the rocket of the launching ground in flight: the same one without its pad and tower"""
    import inspect, objs
    t=inspect.getsource(objs.rocket).replace("fs=[pad,tower,bell,boost,body]","fs=[lambda p:p[:,0]*0+99,lambda p:p[:,0]*0+99,bell,boost,body]").replace("off=(4.2,14.)","off=(0,14.4)").replace("render(D,mat,int(360*Z),int(480*Z),34.","render(D,mat,190,390,22.")
    ns=dict(vars(objs)); exec(t,ns); return ns["rocket"]()
JOBS={"drop":drop,"fly":fly,"note0":lambda:note(0),"note1":lambda:note(1)}
for _i in range(4): JOBS[f"ball{_i}"]=lambda i=_i:ball(i)
for _i in range(3): JOBS[f"splat{_i}"]=lambda i=_i:splat(i)
for _i in range(5): JOBS[f"crown{_i}"]=lambda i=_i:crown(i)
if __name__=="__main__":
    for n in sys.argv[2:]: a=JOBS[n](); img(a).save(f"{sys.argv[1]}/{n}.png"); print(n,flush=True)
