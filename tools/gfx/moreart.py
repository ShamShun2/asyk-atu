"""things of the second hundred. usage: moreart.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
from things import W,mixc,pick,SKY
from trialart import R2,ang,capsm
SK=dict(relax=.82,**SKY)
def baursak(k):
    s=np.random.RandomState(4+k); a=(6.2,5.0,4.3) if k else (5.6,5.4,4.6); D=lambda p:(smin(ell(p,(0,0,4.0),a),ell(p,(1.6-3*k,.8,5.0),(4.4,4.0,3.6)),1.2)+1.1*(fbm(p*.28+7*k,3)-.5))*.8
    bump=lambda p:.35*(fbm(p*1.1+3*k,4)-.5)+.12*(vnoise(p*4)-.5)
    def mat(p,N,ao): f=fbm(p*.42+9*k,4); a=mixc(W((.62,.30,.07)),W((.95,.66,.26)),ss(.32,.68,f)); a=mixc(a,W((.98,.86,.58)),ss(.62,.8,fbm(p*.9+2,3))*.55); a=mixc(a,W((.42,.17,.04)),ss(1.8,.4,p[:,2])*.6); return a,.35,26,0*a
    return render(D,mat,130,130,17.,off=(0,3.4),bump=bump,**SK)
def kese(k):
    """a tea bowl with a pattern round it; k=1 lies upside down"""
    H=6.6; pr=lambda t:np.interp(t,[0,.06,.14,.45,.8,1],[2.5,2.5,2.9,5.2,6.5,7.0]); z=(lambda p:p[:,2]/H) if not k else (lambda p:1-p[:,2]/H)
    def D(p): r=R2(p); t=np.clip(z(p),0,1); o=np.maximum((r-pr(t))*.78,np.maximum(-p[:,2],p[:,2]-H)); return (np.maximum(o,-np.maximum((r-pr(t)+.55)*.78,.95-H*z(p))) if not k else o)*.85
    def mat(p,N,ao):
        t=z(p); r=R2(p); an=ang(p); ins=(r<pr(np.clip(t,0,1))-.3)&(k==0); u=((an/(2*np.pi)*9)%1)-.5; h=(t-.62)/.22; orn=(np.abs(np.hypot(u*2.1,h)-.62)<.16)|(np.hypot(u*2.1,h)<.24)|((np.abs(np.hypot((np.abs(u)-.5)*3.2,h*1.1)-.42)<.14)); a=np.tile(W((.97,.95,.90)),(len(p),1)); a=np.where((orn&~ins)[:,None],W((.08,.24,.62)),a); g=(np.abs(t-.95)<.04)|(np.abs(t-.36)<.022)|(np.abs(t-.86)<.014); a=np.where((g&~ins)[:,None],W((.90,.66,.20)),a); tea=ins&(np.abs(N[:,2])>.8)&(t<.6); a=np.where(ins[:,None],W((.93,.90,.84)),a); return a,.7,70,0*a
    return render(D,mat,150,150,18.,off=(0,2.4),**SK)
def icecube(k):
    """a block of ice round an asyk: clear in the middle, white on the edges and in the cracks"""
    R=rotz(.35+.5*k); q=lambda p:(p-V(0,0,4.7))@R; D=lambda p:(rbox(q(p),(0,0,0),(7.1,6.0,4.7),1.5)+.55*(vnoise(p*.35+5*k)-.5))*.85
    bump=lambda p:.35*(fbm(p*.7+k*3,4)-.5)+.25*ss(.04,.0,np.abs(fbm(p*.33+4*k,3)-.5))
    def mat(p,N,ao): c=ss(.035,.0,np.abs(fbm(p*.33+4*k,3)-.5)); a=mixc(W((.40,.72,.90)),W((.96,1,1)),np.clip(c+ss(.55,.8,N[:,2])*.35,0,1)); return a,1.1,60,a*.18
    def edge(p,N): b=np.abs(q(p)); e=np.minimum.reduce([np.hypot(7.1-b[:,0],6.0-b[:,1]),np.hypot(7.1-b[:,0],4.7-b[:,2]),np.hypot(6.0-b[:,1],4.7-b[:,2])]); return np.stack([ss(2.4,.6,e),ss(.035,.0,np.abs(fbm(p*.33+4*k,3)-.5)),N[:,2]],1)
    a=render(D,mat,150,150,20.,off=(0,3.9),bump=bump,aov=edge,**SK); im,ex=a[...,:4].copy(),a[...,4:]; lum=im[...,:3].mean(-1); im[...,3]*=np.clip(.30+.48*ex[...,0]+.40*ex[...,1]+.9*np.clip(lum-.86,0,1),0,.95); return im
def ears():
    """two ears of a hare, they stand over an asyk"""
    e=lambda p,s:(lambda q:np.maximum(ell(q,(0,0,4.6),(1.75,1.0,5.6)),.3-q[:,2]))(((p-V(s*1.7,0,0))@np.array([[np.cos(s*.24),0,np.sin(s*.24)],[0,1,0],[-np.sin(s*.24),0,np.cos(s*.24)]],F)))
    fs=[lambda p:e(p,-1),lambda p:e(p,1)]; D=lambda p:np.minimum(fs[0](p),fs[1](p))*.7; bump=lambda p:.22*(fbm(p*V(3,3,1),3)-.5)
    def mat(p,N,ao): s=np.where(pick(fs,p)==0,-1,1); u=p[:,0]-s*1.7-s*p[:,2]*.24; inn=(np.abs(u)<.95)&(p[:,1]<0)&(p[:,2]>1.2)&(p[:,2]<8.6); f=fbm(p*1.3,3); a=mixc(W((.60,.44,.29)),W((.90,.79,.62)),f); a=np.where(inn[:,None],W((.98,.62,.56)),a); a=np.where(((p[:,2]>8.8)&~inn)[:,None],W((.20,.14,.11)),a); return a,.05,10,a*.42
    return render(D,mat,100,130,11.5,se=.45,off=(0,4.6),bump=bump,**SK)
def tramp():
    """felt stretched on a ring of six short poles"""
    R=8.2; post=lambda p:np.minimum.reduce([capsule(p,(R*np.cos(t),R*np.sin(t),0),(R*np.cos(t),R*np.sin(t),2.9),.62) for t in np.arange(6)*np.pi/3+.3]); rim=lambda p:np.hypot(R2(p)-R,p[:,2]-2.6)-.72; web=lambda p:np.maximum(np.abs(p[:,2]-2.45+.55*(1-(R2(p)/R)**2))-.22,R2(p)-R); rope=lambda p:np.minimum.reduce([capsule(p,(7.9*np.cos(t),7.9*np.sin(t),2.8),(6.7*np.cos(t+.1),6.7*np.sin(t+.1),2.5),.2) for t in np.arange(18)*2*np.pi/18])
    fs=[post,rim,web,rope]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.75; bump=lambda p:np.where(pick(fs,p)==2,.10*(vnoise(p*5)-.5),.12*(fbm(p*V(3,3,3),3)-.5))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*1.2,4); a=np.where((i<2)[:,None],mixc(W((.40,.22,.10)),W((.72,.46,.24)),f),W((.90,.82,.66))); r=R2(p); an=ang(p); s=np.abs(((an/(2*np.pi)*8)%1)-.5)*2; A=(i==2); b=mixc(W((.74,.12,.09)),W((.90,.22,.14)),f); b=np.where((r<1.8+2.6*s)[:,None],W((.98,.80,.30)),b); b=np.where((r<1.5)[:,None],W((.08,.44,.46)),b); b=np.where((np.abs(r-5.9)<.32)[:,None],W((.98,.92,.78)),b); a=np.where(A[:,None],b,a); return a,.06,12,0*a
    return render(D,mat,170,150,20.,off=(0,1.6),bump=bump,**SK)
def stump():
    D=lambda p:np.minimum(np.maximum(R2(p)-(5.0+1.3*ss(3,0,p[:,2])*(.7+.6*np.cos(ang(p)*5))),np.maximum(-p[:,2],p[:,2]-6.4)),9)*.75; bump=lambda p:.35*(fbm(np.stack([ang(p)*5,p[:,2]*.25,0*p[:,2]],1),4)-.5)*(p[:,2]<6.2)
    def mat(p,N,ao): f=fbm(p*V(1.5,1.5,.4),4); r=R2(p); a=mixc(W((.24,.15,.10)),W((.52,.36,.24)),f); t=p[:,2]>6.25; b=mixc(W((.92,.72,.44)),W((.66,.42,.20)),.5+.5*np.sin((r+.5*(vnoise(p*.6)-.5))*6)); a=np.where((t&(r<4.75))[:,None],b,a); return a,.06,12,0*a
    return render(D,mat,130,140,16.,off=(0,2.6),bump=bump,**SK)
JOBS={"baursak0":lambda:baursak(0),"baursak1":lambda:baursak(1),"kese0":lambda:kese(0),"kese1":lambda:kese(1),"icecube0":lambda:icecube(0),"icecube1":lambda:icecube(1),"ears":ears,"tramp":tramp,"stump":stump}
if __name__=="__main__":
    for n in sys.argv[2:]: a=JOBS[n](); img(a).save(f"{sys.argv[1]}/{n}.png"); print(n,flush=True)
