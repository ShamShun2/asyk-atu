"""small ray marcher for the samples: any distance function + a material, the same light and view as the asyks of the game"""
import numpy as np
from PIL import Image
F=np.float32
def V(*a): return np.array(a,F)
def norm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-6)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r):
    q=p-V(*c); r=V(*r); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-5)
def rbox(p,c,b,r): q=np.abs(p-V(*c))-(V(*b)-r); return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def capsule(p,a,b,r,r2=None):
    a=V(*a); b=V(*b); ba=b-a; h=np.clip((p-a)@ba/(ba@ba),0,1); return np.linalg.norm(p-a-h[:,None]*ba,axis=-1)-(r if r2 is None else r+(r2-r)*h)
def rotx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]],F)
def rotz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]],F)
_h=np.random.RandomState(7).rand(1<<16).astype(F)
def _hash(i,j,k): return _h[(i*73856093^j*19349663^k*83492791)&65535]
def vnoise(p):
    i=np.floor(p).astype(np.int64); f=p-i; f=f*f*(3-2*f); x,y,z=i.T; u,v,w=f.T.astype(F); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): r=r+_hash(x+a,y+b,z+c)*(u if a else 1-u)*(v if b else 1-v)*(w if c else 1-w)
    return r
def fbm(p,o=4,g=.5):
    s=0; a=.5; t=0
    for i in range(o): s=s+a*vnoise(p*(2**i)+i*17.3); t+=a; a*=g
    return s/t
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
SUN=norm(V(-.52,-.42,.74))
def render(D,mat,w,h,span,se=.84,off=(0,0),z0=0,ss_=2,sun=SUN,sunc=(.95,.88,.77),sky=(.40,.41,.46),ground=(.22,.20,.18),point=None,bump=None,floor=None,steps=120,tmax=140,be=.05,relax=.75,aov=None,bare=0):
    """mat(p,N,ao)->albedo(n,3),spec(n),gloss(n),emit(n,3). span: world units across the width. off: world point (x, screen up) at the centre. point: (pos,colour,power). floor: a function lighting the plane z=0 -> also returns a light map"""
    ce=(1-se*se)**.5; W,H=w*ss_,h*ss_; k=span/W
    X,Y=np.meshgrid((np.arange(W)+.5-W/2)*k+off[0],(np.arange(H)+.5-H/2)*k-off[1])
    f=V(0,-ce,-se); up=V(0,-se,ce); o=(-Y[...,None]*up+X[...,None]*V(1,0,0)-f*70).reshape(-1,3).astype(F)
    t=np.full(len(o),5.,F); act=np.arange(len(o))
    for _ in range(steps):
        d=D(o[act]+t[act,None]*f); t[act]+=d*relax; act=act[(d>.012)&(t[act]<tmax)]
        if not len(act): break
    P=o+t[:,None]*f; hit=(t<tmax); hit[hit]=np.abs(D(P[hit]))<.25; p=P[hit]
    E=0; out=np.zeros((W*H,4),F); lm=None
    def soft(p,N,L,far=30,k=9,n=26):
        r=np.ones(len(p),F); s=np.full(len(p),.25,F); far=np.broadcast_to(np.asarray(far,F),(len(p),))
        for _ in range(n):
            d=D(p+N*.12+L*s[:,None]); r=np.minimum(r,np.where(s<far,np.clip(k*d/s,0,1),1)); s=s+np.clip(d,.12,2.2)
        return r
    if len(p):
        I=np.eye(3,dtype=F); fn=(lambda q:D(q)-bump(q)) if bump else D
        G=np.stack([fn(p+I[i]*be)-fn(p-I[i]*be) for i in range(3)],-1); N=norm(G); e=.15; N0=norm(np.stack([D(p+I[i]*e)-D(p-I[i]*e) for i in range(3)],-1))
        ao=np.ones(len(p),F)
        for hh,ww in () if bare else ((.5,.5),(1.3,.3),(3,.15),(6,.07)): ao-=ww*np.clip(hh-D(p+N0*hh),0,hh)
        ao=np.clip(ao,.12,1)
        alb,sp,gl,em=mat(p,N,ao); sp=np.broadcast_to(np.asarray(sp,F),(len(p),)); gl=np.broadcast_to(np.asarray(gl,F),(len(p),))
        sh=1 if bare else soft(p,N0,sun); dif=np.clip(N@sun,0,1)*sh; hh=norm(sun-f); s=np.clip(N@hh,0,1)**gl*sh*sp
        a=np.clip(N[:,2]*.5+.5,0,1); col=alb*(dif[:,None]*V(*sunc)+(ao*a)[:,None]*V(*sky)+(ao*(1-a))[:,None]*V(*ground))+s[:,None]*V(1,.96,.88)*max(sunc)
        fr=(1-np.clip(-(N@f),0,1))**4; col+=(fr*ao*(.12+sp*.5))[:,None]*V(*sky)
        if point:
            for pos,pc,pw in point:
                d=V(*pos)-p; r=np.linalg.norm(d,axis=1); L=d/r[:,None]; q=soft(p,N0,L,r-.5,5,18); at=pw/(1+(r/6)**2); col+=alb*(np.clip((N*L).sum(1)*.8+.2,0,1)*(.25+.75*q)*at)[:,None]*V(*pc); hp=norm(L-f); col+=(np.clip((N*hp).sum(1),0,1)**gl*sp*q*at)[:,None]*V(*pc)*.6
        col+=em; col=np.clip(col,0,None); col=col*1.12/(1+.16*col); out[hit,:3]=np.clip(col,0,1)**.95; out[hit,3]=1
        if aov: ex=aov(p,N0); E=ex.shape[1]; X_=np.zeros((W*H,E),F); X_[hit]=ex
    if floor is not None:
        tt=(z0-o[:,2])/f[2]; q=o+tt[:,None]*f; vis=~hit|(tt<t-.05); lm=np.zeros((W*H,3),F); g=q[vis]; NN=np.tile(V(0,0,1),(len(g),1)); lm[vis]=floor(g,lambda pos,kk=4:(lambda d:(np.linalg.norm(d,axis=1),soft(g,NN,norm(d),np.linalg.norm(d,axis=1)-.5,kk,24)))(V(*pos)-g)); lm=lm.reshape(h,ss_,w,ss_,3).mean((1,3))
    im=out.reshape(H,W,4); im[...,:3]*=im[...,3:]; im=im.reshape(h,ss_,w,ss_,4).mean((1,3)); im[...,:3]/=np.maximum(im[...,3:],1e-4)
    if aov: X_=X_.reshape(h,ss_,w,ss_,E).mean((1,3))/np.maximum(im[...,3:],1e-4)*(im[...,3:]>.004); im=np.concatenate([im,X_],-1)
    return (im,lm) if floor is not None else im
def img(a): return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),"RGBA" if a.shape[2]==4 else "RGB")
