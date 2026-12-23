"""The asyks of the game: bone with pores, grain and hairline cracks, in every pose, and beside them two sheets of masks of the same poses:
where the paint has stayed (it is rubbed off the ridges) and where the ornaments lie. The light and the camera are those of march.py.
usage: atlas.py OUTDIR big        four large pictures and their masks
       atlas.py OUTDIR part i/n   a share of the poses, as .npz
       atlas.py OUTDIR join       puts the shares together: atlas.webp, atlas_s.webp (small, for the first seconds), w_atlas.webp, m_atlas.webp, atlas.json"""
import sys, json, glob, numpy as np
from march import *
import asyk as A
B=A.B; YAW,ROLL,COLS=24,12,21; CELL,MC,SC,OUTC=192,192,84,168; WC=112; SPAN=33.4; OY=4.7
def bez(a,b,c,d,n=14):
    t=np.linspace(0,1,n)[:,None]; a,b,c,d=map(np.array,(a,b,c,d)); return (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d
def curl(m): return np.concatenate([bez((0,1.9),(m*.3,-2.6),(m*4.6,-3.6),(m*4.5,-.7)),bez((m*4.5,-.7),(m*4.4,1.4),(m*2.1,1.5),(m*2.1,-.4))])
HORN=np.concatenate([curl(-1),curl(1),np.linspace((0,1.9),(0,3.6),6)]); HORN=np.concatenate([HORN+np.array([0,-3.6]),-HORN+np.array([0,3.6])])*1.02
_a=np.linspace(0,2*np.pi,40); SIGN=np.concatenate([np.stack([2.7*np.cos(_a),2.5*np.sin(_a)],-1),np.stack([np.linspace(3.2,6.6,14),np.zeros(14)],-1),np.stack([np.linspace(-6.6,-3.2,14),np.zeros(14)],-1),np.zeros((1,2))])      # a sign of our own: a ring with a dot in it and a ray to each side
def dist(u,v,P): return np.sqrt(((np.stack([u,v],-1)[:,None]-P[None])**2).sum(-1)).min(1)
def soft(d,w,s=.28): return np.clip((w-d)/s+.5,0,1)
def masks(q,N):
    """1 where paint is left, then the ornaments: a zigzag, the ram's horn, stars, a carved sign, a plug of lead"""
    x,y,z=q.T; phi=np.arctan2(z,y); tri=lambda k:np.abs(((phi/np.pi*k)%2+2)%2-1)*2-1; zig=soft(np.abs(x-1.7*tri(6))*.72,.62)
    for x0 in (-4.6,4.6): zig=np.maximum(zig,soft(np.abs(x-x0),.5))
    for x0,s in ((-7.6,1),(7.6,-1)): zig=np.maximum(zig,soft(np.abs(x-x0-.9*tri(8)*s)*.72,.42))
    ny,nz=N[:,1],N[:,2]; top=np.abs(nz)>np.abs(ny); u,v,ok=x,np.where(top,y*np.sign(nz),z*np.sign(ny)),np.abs(N[:,0])<.8
    horn=np.where(ok,soft(dist(v,u,HORN),.62),0); horn=np.maximum(horn,soft(np.abs(np.abs(x)-10.4),.42)); r=np.hypot(u,v); a=np.arctan2(v,u); star=np.where(ok,soft(r-(2.1+1.9*np.abs(np.cos(a*4))**1.4),.0)*(r>.9),0)
    for cx in (-7.4,7.4): d=np.abs(u-cx)*.8+np.abs(v)*.62; star=np.maximum(star,np.where(ok,soft(d,1.45)*(d>.45),0))
    star=np.maximum(star,np.where(ok,soft(np.abs(r-5.2),.3),0)); sign=np.where(ok,soft(dist(u,v,SIGN),.50),0); lead=np.where(ok&top,soft(np.hypot(u,v*1.1)+.5*(vnoise(q*.9)-.5),2.7,.4),0); lead=np.maximum(lead,np.where(ok&top,np.maximum(soft(np.hypot(u-7.2,v),1.15,.4),soft(np.hypot(u+7.2,v),1.15,.4)),0))
    big=fbm(q*.22+3,3); conv=ss(.22,.72,A.ridge(q)); grain=fbm(q*V(.7,2.8,2.8)+11,4); wv=.50*conv+.62*grain+.42*(big-.5); off=ss(.63,.70,wv); thin=ss(.46,.66,wv); paint=1-off*(1-.0)-.22*thin*(1-off)
    return np.stack([np.clip(paint,0,1),zig,horn,star,sign,lead],-1)
def pose(yaw,roll,px,span,oy,ss_=2):
    R=rotz(yaw)@rotx(roll); C=V(0,0,B.surf_low(rotx(roll))); keep={}
    def aov(p,N): return masks((p-C)@R,N@R)
    a=A.one("bone",yaw,roll,px,span,ctr=0,oy=oy,aov=aov,ss_=ss_); return a      # colour + alpha + six masks
def L(m): return Image.fromarray((np.clip(m,0,1)*255+.5).astype(np.uint8),"L")
def alpha(m,q,f,aq):                                       # white with the mask for alpha: canvas can cut with it at once
    im=Image.new("RGBA",m.size,(255,255,255,0)); im.putalpha(m); im.save(f,"WEBP",quality=q,alpha_quality=aq,method=6,exact=True)
if __name__=="__main__":
    OUT,job=sys.argv[1:3]
    if job=="big":
        import multiprocessing as mp
        def f(n,r,yaw):
            a=pose(yaw,r,460,40.,0); img(a[...,:4]).save(f"{OUT}/{n}.webp",quality=84,method=6); k=6 if n in("buk","alshy") else 1; m=Image.new("L",(230,230*k)); [m.paste(L(np.clip((a[...,4]-.775)/.15,0,1) if i==0 else a[...,4+i]).resize((230,230),Image.LANCZOS),(0,230*i)) for i in range(k)]; alpha(m,50,f"{OUT}/m_{n}.webp",60)
        P=[mp.Process(target=f,args=j) for j in (("buk",0,-.45),("taike",np.pi/2,-.45),("shik",np.pi,-.45),("alshy",-np.pi/2,-.45))]; [p.start() for p in P]; [p.join() for p in P]
    if job=="part":
        i,n=map(int,sys.argv[3].split("/")); import os
        for k in range(i,YAW*ROLL,n):
            fn=f"{OUT}/cells/{k}.npz"
            if os.path.exists(fn): continue
            a=pose(2*np.pi*(k%YAW)/YAW,2*np.pi*(k//YAW)/ROLL,CELL,SPAN,OY); np.savez_compressed(fn,a=(np.clip(a,0,1)*255+.5).astype(np.uint8))
    if job=="sign":                                        # only the carved sign again, after it has been redrawn: quick, without light
        i,n=map(int,sys.argv[3].split("/"))
        for k in range(i,YAW*ROLL,n):
            R=rotz(2*np.pi*(k%YAW)/YAW)@rotx(2*np.pi*(k//YAW)/ROLL); C=V(0,0,B.surf_low(rotx(2*np.pi*(k//YAW)/ROLL))); flat=lambda p,N,ao:(np.zeros((len(p),3),F),0,1,0*p)
            a=render(lambda p:B.sdf((p-C)@R),flat,CELL//2,CELL//2,SPAN,off=(0,OY),aov=lambda p,N:masks((p-C)@R,N@R)[:,4:5],bare=1); fn=f"{OUT}/cells/{k}.npz"; o=np.load(fn)["a"].copy(); o[...,8]=np.array(Image.fromarray((np.clip(a[...,4],0,1)*255).astype(np.uint8)).resize((CELL,CELL),Image.BICUBIC)); np.savez_compressed(fn,a=o)
    if job=="join":
        rows=-(-YAW*ROLL//COLS); big=Image.new("RGBA",(COLS*CELL,rows*CELL)); M=[Image.new("L",(COLS*MC,rows*MC)) for _ in range(6)]
        for k in range(YAW*ROLL):
            a=np.load(f"{OUT}/cells/{k}.npz")["a"]; x,y=k%COLS,k//COLS; big.paste(Image.fromarray(np.concatenate([np.clip(a[...,:3].astype(F)*np.array([1.09,1.075,1.03],F),0,255).astype(np.uint8),a[...,3:4]],-1),"RGBA"),(x*CELL,y*CELL)); [M[i].paste(Image.fromarray(a[...,4+i],"L").resize((MC,MC),Image.BOX),(x*MC,y*MC)) for i in range(6)]
        def bone(z,q,f):                                       # bone colour under the clear parts too: the edges stay clean and the file is a third lighter
            b=big.resize((COLS*z,rows*z),Image.LANCZOS); o=Image.new("RGB",b.size,(150,130,95)); o.paste(b,(0,0),b); o=o.convert("RGBA"); o.putalpha(b.split()[3]); o.save(f"{OUT}/{f}.webp",quality=q,alpha_quality=20,method=6,exact=True)
        bone(OUTC,64,"atlas"); bone(SC,56,"atlas_s"); small=lambda m:m.resize((COLS*SC,rows*SC),Image.LANCZOS); rub=lambda m:m.point(lambda v:int(255*min(1,max(0,(v/255-.775)/.15)))); alpha(rub(M[0]).resize((COLS*WC,rows*WC),Image.LANCZOS),1,f"{OUT}/w_atlas.webp",10); o=Image.new("L",(COLS*SC,rows*SC*5)); [o.paste(small(M[i+1]),(0,rows*SC*i)) for i in range(5)]; alpha(o,1,f"{OUT}/m_atlas.webp",10)
        json.dump(dict(yaw=YAW,roll=ROLL,cols=COLS,rows=rows,span=SPAN,oy=OY),open(f"{OUT}/atlas.json","w"))
