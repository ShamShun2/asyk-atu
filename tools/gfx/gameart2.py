"""the things of the second part of the land of games: draughts, a book, chess men, ships. usage: gameart2.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
from things import W,mixc
from mats import chrome
from gameart import SK,SF,fv,prof
rad=lambda p:np.hypot(p[:,0],p[:,1])
def horns(x,y,k=1.):
    x=np.abs(x)/k; y=y/k; a=np.abs(np.hypot(x-1.05,y-.3)-.85); return np.minimum(np.where((y>-.1)|(x>1.05),a,9),np.where((x<9)&(y<.3)&(y>-2.0),x,9))
def draught(c,king):
    """a turned wooden draught: a groove round it, horns in the middle; a king is two of them, one on the other"""
    se=.72; R,H=[(4.05,1.9),(4.8,2.2)][king]; base=[W((.93,.80,.58)),W((.42,.07,.09))][c]; dark=[W((.62,.40,.20)),W((.16,.02,.04))][c]; gold=W((1.,.74,.22)); n=2 if king else 1
    def one(p,z): r=rad(p); q=p[:,2]-z; g=.16*np.exp(-((r-R*.62)/.22)**2)*(q>0); e=np.stack([r-(R-.45),np.abs(q)-(H/2-.45)],-1); return np.linalg.norm(np.maximum(e,0),axis=1)+np.minimum(e.max(1),0)-.45+g+.05*np.cos(np.arctan2(p[:,1],p[:,0])*26)*(np.abs(q)<H*.35)*(r>R*.9)
    D=lambda p:np.minimum(one(p,H/2),one(p,H*1.5+.05) if king else 99)*.8
    def mat(p,N,ao):
        f=fbm(p*V(.45,2.2,1.),4); a=mixc(dark*.5+base*.5,base,ss(.25,.72,f)); r=rad(p); top=p[:,2]>H*n-.35; g=(np.abs(r-R*.62)<.26)&top; a=np.where(g[:,None],dark,a); h=top&(horns(p[:,0],-p[:,1]-.5,R/4.6)<.24); a=np.where(h[:,None],gold if king or c else dark,a); return a,np.where(h&(king>0),1.4,.75),46,chrome(N,fv(se),V(1,1,1),(0,0,0))*.07
    return render(D,mat,190,190 if not king else 220,[9.4,11.2][king],se=se,off=(0,[.9,1.6][king]),**SK)
def book(k):
    """a thick book on its side, the back to the player"""
    se=.72; c=[W((.10,.34,.42)),W((.55,.12,.10))][k]; L=5.6; cov=lambda p:np.minimum(np.minimum(rbox(p,(0,0,.35),(L,2.6,.32),.16),rbox(p,(0,0,3.55),(L,2.6,.32),.16)),np.maximum(ell(p,(0,2.0,1.95),(60,1.15,2.0)),np.abs(p[:,0])-L)); pg=lambda p:rbox(p,(0,-.2,1.95),(L-.35,2.3,1.35),.1); D=lambda p:np.minimum(cov(p),pg(p))*.8
    def mat(p,N,ao): m=pg(p)<cov(p); f=fbm(p*1.6,4); a=np.where(m[:,None],W((.96,.90,.76))*(.82+.18*(np.floor(p[:,2]*9)%2))[:,None],c*(.75+.5*f)[:,None]); s=~m&(p[:,1]>1.9)&((np.abs(np.abs(p[:,0])-4.3)<.16)|(np.abs(np.abs(p[:,0])-3.8)<.1)); h=~m&(((p[:,2]>3.6)&((horns(p[:,0],-p[:,1]-.3,1.0)<.18)|((np.abs(np.abs(p[:,0])-L+.5)<.1)|(np.abs(np.abs(p[:,1])-2.1)<.1))))|s); a=np.where(h[:,None],W((1.,.76,.28)),a); return a,np.where(h,1.2,.3),30,a*.03
    return render(D,mat,230,150,12.2,se=se,off=(0,1.3),**SK)
CH=dict(P=([(0,2.5),(.5,2.6),(1.0,2.3),(1.6,1.5),(2.6,1.05),(4.0,.9),(4.6,1.5),(4.9,1.45),(5.2,.8)],6.3,1.45),R=([(0,2.8),(.6,2.9),(1.2,2.5),(2.0,1.75),(4.6,1.45),(5.4,1.6),(5.9,2.3),(7.6,2.35),(7.7,2.3)],0,0),B=([(0,2.7),(.6,2.8),(1.1,2.4),(1.9,1.4),(3.6,1.0),(5.2,.95),(5.7,1.75),(6.0,1.6),(6.3,1.0)],7.6,1.6),K=([(0,3.0),(.7,3.1),(1.4,2.6),(2.2,1.7),(4.6,1.25),(6.4,1.2),(7.0,2.1),(7.4,1.9),(7.8,1.5),(9.8,2.25),(10.0,2.1)],10.4,1.1))
def man(k):
    """a chess man of dark wood with gilt rings"""
    se=.56; P,zb,rb=CH[k]; top=P[-1][0]
    body=lambda p:np.maximum(rad(p)-prof(p[:,2],P),np.maximum(-p[:,2],p[:,2]-top))*.7
    def head(p):
        if k=="R": return p[:,0]*0+99.
        d=ell(p,(0,0,zb),(rb,rb,rb*(1.35 if k=="B" else 1.)))
        if k=="K": d=np.minimum(d,np.minimum(capsule(p,(-1.2,0,12.0),(0,0,11.2),.34),capsule(p,(1.2,0,12.0),(0,0,11.2),.34))); d=np.minimum(d,np.minimum(np.linalg.norm(p-V(-1.5,0,12.5),axis=1)-.55,np.linalg.norm(p-V(1.5,0,12.5),axis=1)-.55))
        if k=="B": d=np.maximum(d,.18-np.abs((p[:,0]-.5)*.8+(p[:,2]-zb-.6)*.6)-(p[:,2]<zb-.2)*9)
        return d
    def D(p):
        d=np.minimum(body(p),head(p)*.8)
        if k=="R": a=np.arctan2(p[:,1],p[:,0]); d=np.maximum(d,-np.maximum(rad(p)-1.55,6.5-p[:,2])); d=np.maximum(d,-np.maximum(np.maximum(6.85-p[:,2],1.2-rad(p)),(.62-np.cos(a*5+.3))*1.4))
        return d
    def mat(p,N,ao):
        z=p[:,2]; f=fbm(p*V(1.2,1.2,.35),4); a=mixc(W((.20,.07,.05)),W((.46,.17,.10)),ss(.25,.75,f)); rings=[P[1][0],P[-3][0]] if k!="R" else [.6,5.75]; g=np.zeros(len(p),bool)
        for q in rings: g|=np.abs(z-q)<.22
        if k=="K": g|=z>10.9
        a=np.where(g[:,None],W((1.,.72,.20)),a); return a,np.where(g,1.5,.95),52,chrome(N,fv(se),V(1,1,1),(0,0,0))*np.where(g,.25,.09)[:,None]
    h=dict(P=8,R=8.2,B=10,K=13.2)[k]; return render(D,mat,150,round(150*(h*.83+3.6)/8.2),8.2,se=se,off=(0,h*.83/2-.35),relax=.55,steps=160,**SF)
def ship(n,v,c):
    """a toy ship seen from above: n squares long, v: its bow looks up the field; c: 0 ours, 1 theirs"""
    se=.86; L=n*4.3-.7; B=2.75; hull=[W((.86,.88,.90)),W((.30,.33,.40))][c]; deck=[W((.80,.54,.28)),W((.42,.30,.24))][c]; col=[W((.85,.12,.12)),W((.95,.62,.10))][c]
    M=(lambda p:p) if not v else (lambda p:np.stack([-p[:,1],p[:,0],p[:,2]],-1))
    def hu(q): x=q[:,0]; w=B*np.clip(1-np.clip((x-L*.25)/(L*.76),0,1)**2.2,0,1)*np.clip(1-np.clip((-x-L*.8)/(L*.22),0,1)**2*.35,0,1); d=np.maximum(np.abs(q[:,1])-w*(.80+.12*np.clip(q[:,2],0,2)),np.abs(x)-L); return np.maximum(d*.7,np.maximum(-q[:,2],q[:,2]-1.9-.05*np.clip(x,0,20)))
    def up(q):
        d=rbox(q,(-L*.18,0,2.6),(min(1.9,L*.4),1.35,1.0),.3); d=np.minimum(d,rbox(q,(-L*.10,0,3.9),(min(1.2,L*.26),1.0,.6),.25))
        if n>1: d=np.minimum(d,np.maximum(np.hypot(q[:,0]+L*.52,q[:,1])-.85,np.abs(q[:,2]-3.0)-1.7))
        return d
    def gun(q):
        d=q[:,0]*0+99
        for x in ([L*.42] if n>1 else [])+([-L*.78] if n>2 else []): d=np.minimum(d,np.minimum(ell(q,(x,0,2.3),(1.0,1.0,.9)),capsule(q,(x,0,2.7),(x+(1.9 if x>0 else -1.7),0,2.9),.24)))
        return d
    D=lambda p:(lambda q:np.minimum(np.minimum(hu(q),up(q)),gun(q))*.75)(M(p))
    def mat(p,N,ao):
        q=M(p); f=fbm(q*V(.5,2.6,1),3); h=hu(q)<.09; dk=h&(q[:,2]>1.62); a=np.where(h[:,None],hull*(.85+.25*f)[:,None],W((.93,.92,.88)) if c==0 else W((.46,.50,.58))); in_=dk&(np.abs(q[:,1])<B*.68); a=np.where(in_[:,None],deck*(.7+.6*f)[:,None],a); wl=h&(q[:,2]<.7); a=np.where(wl[:,None],col,a); fu=~h&(np.hypot(q[:,0]+L*.52,q[:,1])<.95)&(q[:,2]>1.95)&(n>1); a=np.where(fu[:,None],col,a); a=np.where((fu&(np.abs(q[:,2]-4.0)<.35))[:,None],W((.96,.94,.88)),a); a=np.where((gun(q)<.05)[:,None],W((.36,.38,.44)),a); return a,.8,40,chrome(N,fv(se),V(1,1,1),(0,0,0))*.09
    l=n*8.6+.6; w=8.0; W_,H_=(l,w) if not v else (w,l*.86+3); px=210/25.8*1.5; return render(D,mat,round(W_*px*1.05),round(H_*px*1.05),W_,se=se,off=(0,1.0),relax=.6,**SK)
JOBS=dict(chk0=lambda:draught(0,0),chk1=lambda:draught(1,0),chk2=lambda:draught(0,1),chk3=lambda:draught(1,1),book0=lambda:book(0),book1=lambda:book(1),cP=lambda:man("P"),cR=lambda:man("R"),cB=lambda:man("B"),cK=lambda:man("K"))
for _n in (1,2,3):
    for _v in (0,1):
        for _c in (0,1): JOBS[f"sh{_n}{_v}{_c}"]=lambda n=_n,v=_v,c=_c:ship(n,v,c)
if __name__=="__main__":
    for n in sys.argv[2:]: a=JOBS[n](); img(a).save(f"{sys.argv[1]}/{n}.png"); print(n,flush=True)
