"""Ray-marches a sheep knucklebone (асық) into sprites. usage: render_bone.py OUTDIR"""
import numpy as np, sys, json
from PIL import Image
from multiprocessing import Pool
OUT=sys.argv[1]
SE=0.84; CE=(1-SE**2)**.5            # camera elevation: sin, cos
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r):
    q=p-np.array(c,np.float32); r=np.array(r,np.float32)
    k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-5)
def rbox(p,c,b,r):
    q=np.abs(p-np.array(c,np.float32))-(np.array(b,np.float32)-r)
    return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def sdf(p):
    d=rbox(p,(0,0,0),(10.5,7.4,6.4),3.6)
    t=np.minimum(ell(p,(8.2,5.0,.9),(7.0,3.9,7.9)),ell(p,(8.2,-4.8,.5),(6.7,3.8,7.5)))   # upper pulley
    h=np.minimum(ell(p,(-9.2,4.5,-.2),(5.6,3.9,6.6)),ell(p,(-9.0,-4.5,-.2),(5.4,3.8,6.4)))  # lower pulley
    d=smin(d,t,2.0); d=smin(d,h,2.0)
    d=smax(d,-ell(p,(15.2,.1,.6),(4.6,1.9,9)),1.6)      # groove between the ridges
    d=smax(d,-ell(p,(-14.6,0,0),(3.2,1.8,8)),1.4)
    d=smax(d,-ell(p,(-.8,.4,8.2),(4.6,3.6,3.2)),1.8)     # pit on the back
    d=smax(d,-ell(p,(-.5,0,-9.6),(8.2,4.4,5.2)),2.0)     # hollow belly (шік)
    d=smax(d,-ell(p,(.6,-10.6,.2),(6.4,4.4,4.6)),2.0)    # hollow side (тәйке)
    d=smax(d,p[...,1]-7.9,1.4)                            # flat side (алшы)
    return d
def rotx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]],np.float32)
def rotz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]],np.float32)
rng=np.random.RandomState(4)
NW=rng.randn(9,3).astype(np.float32)*np.array([.5,.9,.9]); NP=rng.rand(9)*6.28
def noise(p): return sum(np.sin(p@w*(1+.35*i)+f) for i,(w,f) in enumerate(zip(NW,NP)))/9
def surf_low(R):
    g=np.random.RandomState(1).randn(4000,3); g/=np.linalg.norm(g,axis=1)[:,None]; g=g.astype(np.float32); t=np.full(len(g),24.,np.float32)
    for _ in range(60): t-=sdf(g*t[:,None])*.8
    return -( (g*t[:,None])@R.T )[:,2].min()
def render(yaw,roll,px,span,ss=2):
    R=rotz(yaw)@rotx(roll); z0=surf_low(rotx(roll))
    n=px*ss; u=(np.arange(n)+.5)/n-.5
    X,Y=np.meshgrid(u*span,u*span)               # screen: x right, y down
    # camera looks along f; world: x right, y toward the viewer (down screen), z up
    f=np.array([0,-CE,-SE],np.float32); up=np.array([0,-SE,CE],np.float32); right=np.array([1,0,0],np.float32)
    o=np.array([0,0,0],np.float32)-Y[...,None]*up+X[...,None]*right-f*60
    o=(o.reshape(-1,3)+np.array([0,0,0])).astype(np.float32)
    C=np.array([0,0,z0],np.float32)
    def D(p): return sdf((p-C)@R)
    t=np.full(len(o),30.,np.float32); act=np.arange(len(o))
    for _ in range(110):
        d=D(o[act]+t[act,None]*f); t[act]+=d*.7
        act=act[(d>.02)&(t[act]<95)]
        if not len(act): break
    hit=(t<95)&(np.abs(D(o+t[:,None]*f))<.4)
    p=(o+t[:,None]*f)[hit]; e=.12
    N=np.stack([D(p+np.eye(3,dtype=np.float32)[i]*e)-D(p-np.eye(3,dtype=np.float32)[i]*e) for i in range(3)],-1)
    N/=np.maximum(np.linalg.norm(N,axis=1),1e-6)[:,None]
    ao=np.ones(len(p),np.float32)
    for h,w in ((1.2,.32),(2.8,.17),(5.5,.09)): ao-=w*np.clip(h-D(p+N*h),0,h)
    ao=np.clip(ao,.25,1)*np.clip(.55+p[:,2]/9,.5,1)
    L=np.array([-.52,-.42,.74],np.float32); L/=np.linalg.norm(L)
    sh=np.ones(len(p),np.float32); s=np.full(len(p),.8,np.float32)
    for _ in range(22):
        d=D(p+N*.2+L*s[:,None]); sh=np.minimum(sh,np.clip(7*d/s,0,1)); s+=np.clip(d,.3,3)
    dif=np.clip(N@L,0,1)*(.25+.75*sh); wrap=np.clip(N@L*.5+.5,0,1)
    H=L-f; H/=np.linalg.norm(H); sp=np.clip(N@H,0,1)**38*sh
    rim=(1-np.clip(-(N@f),0,1))**3*np.clip(N[:,2]*.5+.5,0,1)
    q=(p-C)@R; m=noise(q)
    alb=np.array(ALB)*(1+.045*m[:,None])-np.clip(1-ao,0,1)[:,None]*np.array([.02,.10,.20])
    col=alb*(dif[:,None]*np.array([.86,.80,.70])+(wrap*ao)[:,None]*np.array([.36,.36,.40])+(ao*.21)[:,None]*np.array([1.05,.98,.86]))
    col+=sp[:,None]*np.array([.30,.28,.24])+rim[:,None]*np.array([.10,.13,.16])*ao[:,None]
    col=np.clip(col,0,1.25); col=col/(1+.12*col)*1.1
    img=np.zeros((n*n,4),np.float32); img[hit,:3]=np.clip(col,0,1)**.92*(np.array([.97,.925,.835]) if ALB[0]>.9 else 1); img[hit,3]=1
    img=img.reshape(n,n,4); img[...,:3]*=img[...,3:]
    img=img.reshape(px,ss,px,ss,4).mean((1,3)); a=np.maximum(img[...,3:],1e-4)
    img[...,:3]=img[...,:3]/a
    return Image.fromarray((np.clip(img,0,1)*255+.5).astype(np.uint8),"RGBA")
ALB=[.965,.905,.79]
YAW,ROLL,CELL,SPAN=24,12,140,42.
def job(a):
    y,r=a; return y,r,render(2*np.pi*y/YAW,2*np.pi*r/ROLL,CELL,SPAN)
def big(a): n,r,yaw=a; render(yaw,r,460,40.).save(f"{OUT}/{n}.webp",quality=88)
def rock(p,seed):
    g=np.random.RandomState(seed); d=ell(p,(0,0,0),(15,13.5,10))
    for _ in range(9):
        n=g.randn(3); n/=np.linalg.norm(n); d=smax(d,p@n.astype(np.float32)-g.uniform(8.6,12),1.3)
    return d+.9*noise(p*.45)
if __name__=="__main__" and len(sys.argv)>2 and sys.argv[2]=="rocks":
    bone_sdf=sdf; ALB=[.62,.57,.53]
    for i,sd in enumerate((3,8)):
        sdf=lambda p,sd=sd: rock(p,sd)
        render(.4,0,240,38.).save(f"{OUT}/rock{i}.webp",quality=88)
    sys.exit()
if __name__=="__main__":
    if len(sys.argv)>2: [big(("t%d"%i,i*np.pi/2,-.45)) for i in range(4)]; sys.exit()
    with Pool(4) as P:
        P.map(big,[("buk",0,-.45),("taike",np.pi/2,-.45),("shik",np.pi,-.45),("alshy",-np.pi/2,-.45)])
        A=Image.new("RGBA",(YAW*CELL,ROLL*CELL))
        for y,r,im in P.imap_unordered(job,[(y,r) for y in range(YAW) for r in range(ROLL)],4): A.paste(im,(y*CELL,r*CELL))
    A.save(f"{OUT}/atlas.webp",quality=84,method=6)
    json.dump(dict(yaw=YAW,roll=ROLL,cell=CELL,span=SPAN),open(f"{OUT}/atlas.json","w"))
