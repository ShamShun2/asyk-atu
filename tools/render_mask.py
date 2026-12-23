"""Paints our own ornaments round the bone and saves where they lie: red = ирек (zigzag), green = қошқар мүйіз (ram's horn), blue = жұлдызша (little stars).
usage: render_mask.py OUTDIR   (same poses as render_bone.py, half the size)"""
import sys; OUT=sys.argv[1]
import numpy as np, render_bone as B
from PIL import Image
from multiprocessing import Pool
def bez(a,b,c,d,n=14):
    t=np.linspace(0,1,n)[:,None]; a,b,c,d=map(np.array,(a,b,c,d)); return (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d
def curl(m): return np.concatenate([bez((0,1.9),(m*.3,-2.6),(m*4.6,-3.6),(m*4.5,-.7)),bez((m*4.5,-.7),(m*4.4,1.4),(m*2.1,1.5),(m*2.1,-.4))])
HORN=np.concatenate([curl(-1),curl(1),np.linspace((0,1.9),(0,3.6),6)])
HORN=np.concatenate([HORN+np.array([0,-3.6]),-HORN+np.array([0,3.6])])*1.02            # two pairs of horns, root to root
def dist(u,v,P): return np.sqrt(((np.stack([u,v],-1)[:,None]-P[None])**2).sum(-1)).min(1)
def soft(d,w): return np.clip((w-d)/.28+.5,0,1)
def faces(q,N):
    """the four long sides, each with its own flat coordinates; the ends stay clean"""
    x,y,z=q.T; ny,nz=N[:,1],N[:,2]; top=np.abs(nz)>np.abs(ny); return x,np.where(top,y*np.sign(nz),z*np.sign(ny)),np.abs(N[:,0])<.8
def masks(q,N):
    x,y,z=q.T; phi=np.arctan2(z,y); tri=lambda k:np.abs(((phi/np.pi*k)%2+2)%2-1)*2-1
    zig=np.zeros(len(q))
    for x0,k,amp in ((0,6,1.7),): zig=np.maximum(zig,soft(np.abs(x-x0-amp*tri(k))*.72,.62))
    for x0 in (-4.6,4.6): zig=np.maximum(zig,soft(np.abs(x-x0),.5))
    for x0,s in ((-7.6,1),(7.6,-1)): zig=np.maximum(zig,soft(np.abs(x-x0-.9*tri(8)*s)*.72,.42))
    u,v,ok=faces(q,N); horn=np.where(ok,soft(dist(v,u,HORN),.62),0); horn=np.maximum(horn,soft(np.abs(np.abs(x)-10.4),.42))
    r=np.hypot(u,v); a=np.arctan2(v,u); petal=soft(r-(2.1+1.9*np.abs(np.cos(a*4))**1.4),.0)*(r>.9); star=np.where(ok,petal,0)
    for cx in (-7.4,7.4):
        d=np.abs(u-cx)*.8+np.abs(v)*.62; star=np.maximum(star,np.where(ok,soft(d,1.45)*(d>.45),0))
    star=np.maximum(star,np.where(ok,soft(np.abs(r-5.2),.3),0))
    return np.stack([zig,horn,star],-1)
def render(yaw,roll,px,span,ss=3):
    R=B.rotz(yaw)@B.rotx(roll); z0=B.surf_low(B.rotx(roll)); n=px*ss; u=(np.arange(n)+.5)/n-.5; X,Y=np.meshgrid(u*span,u*span)
    f=np.array([0,-B.CE,-B.SE],np.float32); up=np.array([0,-B.SE,B.CE],np.float32); right=np.array([1,0,0],np.float32)
    o=(-Y[...,None]*up+X[...,None]*right-f*60).reshape(-1,3).astype(np.float32); C=np.array([0,0,z0],np.float32); D=lambda p:B.sdf((p-C)@R)
    t=np.full(len(o),30.,np.float32); act=np.arange(len(o))
    for _ in range(110):
        d=D(o[act]+t[act,None]*f); t[act]+=d*.7; act=act[(d>.02)&(t[act]<95)]
        if not len(act): break
    hit=(t<95)&(np.abs(D(o+t[:,None]*f))<.4); q=((o+t[:,None]*f)[hit]-C)@R; e=.12; I=np.eye(3,dtype=np.float32)
    N=np.stack([B.sdf(q+I[i]*e)-B.sdf(q-I[i]*e) for i in range(3)],-1); N/=np.maximum(np.linalg.norm(N,axis=1),1e-6)[:,None]
    im=np.zeros((n*n,3),np.float32); im[hit]=masks(q,N); im=im.reshape(px,ss,px,ss,3).mean((1,3)); return Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8),"RGB")
CELL=70
def stack(im):
    """the three ornaments one under another: colour channels of a WebP would run into each other"""
    w,h=im.size; o=Image.new("L",(w,h*3)); [o.paste(c,(0,h*i)) for i,c in enumerate(im.split())]; return o
def job(a): y,r=a; return y,r,render(2*np.pi*y/B.YAW,2*np.pi*r/B.ROLL,CELL,B.SPAN)
def big(a): n,r,yaw=a; stack(render(yaw,r,230,40.)).save(f"{OUT}/{n}.webp",quality=82,method=6)
if __name__=="__main__":
    with Pool(4) as P:
        P.map(big,[("m_buk",0,-.45),("m_alshy",-np.pi/2,-.45)])
        if len(sys.argv)>2: sys.exit()
        A=Image.new("RGB",(B.YAW*CELL,B.ROLL*CELL))
        for y,r,im in P.imap_unordered(job,[(y,r) for y in range(B.YAW) for r in range(B.ROLL)],4): A.paste(im,(y*CELL,r*CELL))
    A=stack(A); A.save(f"{OUT}/m_atlas.png"); A.save(f"{OUT}/m_atlas.webp",quality=45,method=6)
