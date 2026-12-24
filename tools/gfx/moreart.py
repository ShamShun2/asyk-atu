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
    def mat(p,N,ao): s=np.where(pick(fs,p)==0,-1,1); u=p[:,0]-s*1.7-s*p[:,2]*.24; inn=(np.abs(u)<.95)&(p[:,1]>0)&(p[:,2]>1.2)&(p[:,2]<8.6); f=fbm(p*1.3,3); a=mixc(W((.60,.44,.29)),W((.90,.79,.62)),f); a=np.where(inn[:,None],W((.98,.62,.56)),a); a=np.where(((p[:,2]>8.8)&~inn)[:,None],W((.20,.14,.11)),a); return a,.05,10,a*.42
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
def snowball():
    D=lambda p:(np.linalg.norm(p-V(0,0,6.2),axis=1)-6.2+1.1*(fbm(p*.30,3)-.5))*.85; bump=lambda p:.5*(fbm(p*.9,4)-.5)+.14*(vnoise(p*4)-.5)
    def mat(p,N,ao): f=fbm(p*.5+3,3); a=mixc(W((.80,.89,.98)),W((1,1,1)),ss(.35,.65,f)); return a,.10,18,a*.05
    return render(D,mat,160,160,16.,off=(0,3.2),bump=bump,relax=.85,sky=(.52,.60,.76),ground=(.44,.54,.70))
def balbal(k):
    """a stone figure of the steppe with a cup in the hands"""
    tw=.012 if k else -.01
    body=lambda p:smin(rbox(p,(0,0,5.0),(3.2,2.2,5.4),1.3),ell(p,(tw*20,-.1,12.0),(2.75,2.35,3.3)),.9)+.30*(fbm(p*.5+7*k,4)-.5)
    q=lambda p:p-V(tw*20,0,0)
    nose=lambda p:capsule(q(p),(0,-2.35,12.7),(0,-2.75,11.2),.36,.55); brow=lambda p:np.minimum(capsule(q(p),(0,-2.2,13.2),(1.7,-1.75,13.5),.34),capsule(q(p),(0,-2.2,13.2),(-1.7,-1.75,13.5),.34)); mus=lambda p:np.minimum(capsule(q(p),(0,-2.5,10.6),(1.5,-2.05,10.1),.36,.16),capsule(q(p),(0,-2.5,10.6),(-1.5,-2.05,10.1),.36,.16)); arm=lambda p:np.minimum(capsm(p,[(V(3.0,-.8,8.2),V(2.6,-2.1,5.3),.75),(V(2.6,-2.1,5.3),V(.7,-2.7,5.5),.62)]),capsm(p,[(V(-3.0,-.8,8.2),V(-2.6,-2.1,5.3),.75),(V(-2.6,-2.1,5.3),V(-.7,-2.7,5.5),.62)])); cup=lambda p:ell(p,(0,-2.9,6.2),(1.05,.8,.95))
    M_=V(1,-1,1); D0=lambda p:smin(smin(np.minimum(body(p),brow(p)),smin(nose(p),mus(p),.2),.35),smin(arm(p),cup(p),.25),.4)*.8; D=lambda p:D0(p*M_)
    eye=lambda p:np.minimum(np.hypot((q(p)[:,0]-1.0)/1.4,(p[:,2]-12.5)),np.hypot((q(p)[:,0]+1.0)/1.4,(p[:,2]-12.5)))
    bump=lambda p:.45*(fbm(p*.8+5*k,5)-.5)+.12*(vnoise(p*4)-.5)-.25*ss(.55,.3,eye(p))*(p[:,1]>0)-.10*ss(.12,.0,np.abs(p[:,2]-3.4))
    def mat(p,N,ao): f=fbm(p*.6+9*k,4); a=mixc(W((.42,.37,.32)),W((.80,.73,.63)),ss(.28,.72,f)); a=mixc(a,W((.72,.50,.20)),ss(.62,.75,fbm(p*.8+20,4))*.55); a=mixc(a,W((.42,.50,.30)),ss(3.6,.4,p[:,2]+2*(f-.5))*.5); a=a*(1-.55*ss(.6,.3,eye(p))*(p[:,1]>0))[:,None]; return a,.08,12,a*.16
    return render(D,mat,150,200,17.,se=.60,off=(0,6.4),bump=bump,**SK)
def leaf():
    """one half of a city gate: planks, iron studs, a band of blue tiles"""
    B=(4.0,.9,5.6); D=lambda p:rbox(p,(0,0,5.6),B,.25)*.9
    def bump(p): x=(p[:,0]+4)%1.6; return -.22*ss(.16,.02,np.minimum(x,1.6-x))*(p[:,2]<8.4)+.10*(fbm(p*V(1.2,1.2,.25)*2,4)-.5)+.3*ss(.42,.18,np.hypot(((p[:,0]+4)%1.6)-.8,((p[:,2]+.2)%2.7)-1.35))*(p[:,2]<8.2)
    def mat(p,N,ao):
        f=fbm(p*V(2.4,2.4,.4),4); a=mixc(W((.30,.16,.07)),W((.62,.37,.18)),f); s=np.hypot(((p[:,0]+4)%1.6)-.8,((p[:,2]+.2)%2.7)-1.35)<.40; a=np.where((s&(p[:,2]<8.2))[:,None],W((.86,.70,.36)),a); t=p[:,2]>8.4; u=((p[:,0]+4)%2.)-1; v=(p[:,2]-9.8); b=np.where(((np.abs(u)+np.abs(v))<.62)[:,None],W((.98,.95,.85)),W((.05,.42,.62))); b=np.where(((np.abs(u)+np.abs(v))<.30)[:,None],W((.95,.66,.16)),b); b=np.where((np.abs(np.abs(v)-1.12)<.16)[:,None],W((.10,.68,.72)),b); a=np.where(t[:,None],b,a); return a,np.where(t,.55,np.where(s,.6,.08)),30,a*.30
    return render(D,mat,120,170,8.6,se=.42,off=(0,4.9),bump=bump,**SK)
def ant(k):
    """an ant that carries its head to the right; seen half from above. Two pictures for the walk"""
    J=[(-1.2,1),(0,-1),(1.2,1)] if k else [(-1.2,-1),(0,1),(1.2,-1)]; L=[]
    for x,s in J:
        for m in (1,-1): d=s*m*.8; L+=[(V(x*.7,m*.5,1.9),V(x*1.5+d*.5,m*2.4,2.9),.20),(V(x*1.5+d*.5,m*2.4,2.9),V(x*2.0+d*1.2,m*4.0,.1),.15)]
    L+=[(V(4.1,.35,2.6),V(5.6,1.2,3.6),.13),(V(4.1,-.35,2.6),V(5.6,-1.2,3.6),.13),(V(5.6,1.2,3.6),V(6.7,1.0,3.0),.12),(V(5.6,-1.2,3.6),V(6.7,-1.0,3.0),.12)]
    fs=[lambda p:np.minimum(np.minimum(ell(p,(-3.5,0,2.3),(2.5,1.9,1.75)),ell(p,(0,0,2.1),(1.7,1.05,1.05))),ell(p,(3.2,0,2.5),(1.5,1.35,1.2))),lambda p:capsm(p,L)]; D=lambda p:np.minimum(fs[0](p),fs[1](p))*.8
    def mat(p,N,ao): f=vnoise(p*2); a=mixc(W((.20,.06,.03)),W((.50,.17,.07)),f); e=(np.minimum(np.linalg.norm(p-V(3.9,.95,2.9),axis=1),np.linalg.norm(p-V(3.9,-.95,2.9),axis=1))<.55); a=np.where(e[:,None],W((.02,.02,.02)),a); return a,.9,40,0*a
    return render(D,mat,130,100,14.5,off=(.6,1.2),**SK)
def sled():
    P=lambda y:[(V(-6,y,.6),V(4.6,y,.6),.42),(V(4.6,y,.6),V(6.6,y,1.7),.42),(V(6.6,y,1.7),V(7.2,y,3.6),.40),(V(-4,y,.6),V(-4,y,3),.34),(V(0,y,.6),V(0,y,3),.34),(V(3.6,y,.6),V(3.6,y,3),.34)]
    run=lambda p:np.minimum(capsm(p,P(2.4)+P(-2.4)),capsule(p,(7.2,-2.4,3.6),(7.2,2.4,3.6),.36)); seat=lambda p:np.minimum.reduce([rbox(p,(-.6,y,3.4),(5.6,.72,.30),.15) for y in (-2.1,-.35,1.4)]+[rbox(p,(-1.6,0,4.1),(3.2,2.3,.55),.5)])
    fs=[run,seat]; D=lambda p:np.minimum(run(p),seat(p))*.85
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*V(.5,2,2),4); a=np.where((i==0)[:,None],mixc(W((.62,.12,.08)),W((.85,.22,.14)),f),mixc(W((.52,.30,.13)),W((.86,.60,.32)),f)); c=(i==1)&(p[:,2]>3.75)&(np.abs(p[:,0]+1.6)<3.3); u=np.abs(((p[:,0]+1.6)%1.6)-.8); b=np.where((u<.35)[:,None],W((.98,.90,.70)),W((.08,.44,.50))); a=np.where(c[:,None],b,a); return a,.25,24,0*a
    return render(D,mat,150,110,18.,off=(.5,1.4),**SK)
JOBS={"baursak0":lambda:baursak(0),"baursak1":lambda:baursak(1),"kese0":lambda:kese(0),"kese1":lambda:kese(1),"icecube0":lambda:icecube(0),"icecube1":lambda:icecube(1),"ears":ears,"tramp":tramp,"stump":stump,"snowball":snowball,"balbal0":lambda:balbal(0),"balbal1":lambda:balbal(1),"leaf":leaf,"ant0":lambda:ant(0),"ant1":lambda:ant(1),"sled":sled}
if __name__=="__main__":
    for n in sys.argv[2:]: a=JOBS[n](); img(a).save(f"{sys.argv[1]}/{n}.png"); print(n,flush=True)
