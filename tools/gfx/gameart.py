"""the things of the land of games: pins, stones, darts, bumpers, a spring with a face, the mole and his flag. usage: gameart.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
from things import W,mixc,pick
from mats import chrome
SK=dict(sky=(.52,.54,.60),ground=(.34,.31,.28))
SF=dict(sky=(.62,.63,.68),ground=(.44,.40,.36),sun=norm(V(-.56,.34,.76)))      # what stands and is looked at from the front gets its light from there
def fv(se): return norm(V(0,-(1-se*se)**.5,-se))
def rev(p,pts):
    """a body turned on a lathe: pts = [(z,r)], smooth between them"""
    z=p[:,2]; r=np.hypot(p[:,0],p[:,1]); zs=np.array([q[0] for q in pts],F); rs=np.array([q[1] for q in pts],F); R=np.interp(np.clip(z,zs[0],zs[-1]),zs,rs); return np.maximum(r-R,np.maximum(zs[0]-z,z-zs[-1]))*.62
def prof(z,pts,n=60):
    zs=np.array([q[0] for q in pts],float); rs=np.array([q[1] for q in pts],float); x=np.linspace(zs[0],zs[-1],n); y=np.interp(x,zs,rs)
    for _ in range(5): y[1:-1]=(y[:-2]+2*y[1:-1]+y[2:])/4
    return np.interp(np.clip(z,zs[0],zs[-1]),x,y).astype(F)
PINP=[(0,1.15),(.5,1.45),(2.6,1.98),(3.9,2.02),(5.4,1.6),(6.8,1.0),(7.5,.84),(8.1,.92),(9.0,1.12),(9.7,1.02),(10.2,.55),(10.35,.05)]
def pinD(q): z=q[:,2]; r=np.hypot(q[:,0],q[:,1]); return np.maximum(r-prof(z,PINP),np.maximum(-z,z-10.35))*.62
def pinmat(q,N,se):
    z=q[:,2]; a=np.arctan2(q[:,1],q[:,0]); base=np.zeros((len(q),3),F)+W((.97,.95,.90)); red=W((.86,.10,.12)); teal=W((.05,.60,.60)); s1=(np.abs(z-6.55)<.26)|(np.abs(z-7.55)<.26); zz=np.abs(((a*7/np.pi)%2)-1); orn=np.abs(z-(3.0+1.1*zz))<.24
    base=np.where(s1[:,None],red,base); base=np.where(orn[:,None],teal,base); base=np.where((z<.35)[:,None],W((.45,.30,.18)),base); f=fbm(q*1.3,3); return base*(.9+.18*f)[:,None],1.1,60,chrome(N,fv(se),V(1,1,1),(0,0,0))*.10
def pin():
    se=.62; D=lambda p:pinD(p); return render(D,lambda p,N,ao:pinmat(p,N,se),100,170,6.4,se=se,off=(0,4.2),**SF)
def pinlie():
    """seen from above, the head points up the picture"""
    M=np.array([[1,0,0],[0,0,-1],[0,1,0]],F)                                 # world -> pin: z of the pin is y of the field
    se=.98; T=lambda p:np.stack([p[:,0],p[:,2]-1.9,-p[:,1]+5.2],-1); D=lambda p:pinD(T(p))
    def mat(p,N,ao): q=T(p); return pinmat(q,N,se)
    return render(D,mat,100,220,5.4,se=se,off=(0,0),**SK)
def stone(k,handle):
    """a curling stone: grey granite, a coloured plate and, on the rival's, a handle"""
    se=.72; col=[W((.70,.05,.07)),W((.98,.70,.06)),W((.05,.42,.80))][k]
    body=lambda p:smax(ell(p,(0,0,1.75),(4.5,4.5,2.35)),np.maximum(.08-p[:,2],p[:,2]-3.35),.45); plate=lambda p:np.maximum(np.hypot(p[:,0],p[:,1])-2.5,np.abs(p[:,2]-3.45)-.28)
    hd=lambda p:np.minimum(capsule(p,(-1.7,0,3.6),(-1.5,0,5.3),.42),capsule(p,(-1.6,0,5.3),(2.3,0,5.6),.52,.66)) if handle else p[:,0]*0+99
    D=lambda p:np.minimum(np.minimum(body(p),plate(p)-.12),hd(p))*.9
    def mat(p,N,ao):
        g=fbm(p*2.6,4); sp=(vnoise(p*7.3)>.72)*1.; a=mixc(W((.40,.42,.47)),W((.72,.74,.79)),ss(.3,.75,g))*(1-.55*sp)[:,None]; band=np.abs(p[:,2]-1.8)<.62; a=np.where(band[:,None],a*.72+.06,a); pl=(plate(p)<.2); h=(hd(p)<.06); a=np.where((pl|h)[:,None],col*(.9+.2*g)[:,None],a); ring=pl&(np.hypot(p[:,0],p[:,1])>2.05); a=np.where(ring[:,None],W((.95,.92,.84)),a); return a,np.where(band&~pl&~h,.25,1.0),40,chrome(N,fv(se),V(1,1,1),(0,0,0))*(.13*~band)[:,None]
    return render(D,mat,190,190,11.6,se=se,off=(0,1.1 if not handle else 1.5),**SK)
def dart(k):
    """a dart whose body is a small asyk; it leans to the one who threw it"""
    se=.62; c0,c1=[(W((.80,.10,.10)),W((1.0,.72,.12))),(W((.06,.38,.80)),W((.90,.95,1.0)))][k]; d=norm(V(.20,.10,1.)); P=lambda s:tuple(d*s)
    needle=lambda p:capsule(p,P(0),P(3.4),.06,.26); b1=lambda p:np.minimum(np.linalg.norm(p-d*4.6,axis=1)-1.25,np.linalg.norm(p-d*6.9,axis=1)-1.12); neck=lambda p:capsule(p,P(3.6),P(8.2),.78,.55); shaft=lambda p:capsule(p,P(8),P(10.4),.22)
    ux=norm(np.cross(d,V(0,0,1))); uy=np.cross(d,ux)
    def fl(p): s=p@d; a=p@ux; b=p@uy; w=np.clip(1.9-np.abs(s-11.0)*.35,0.2,2.1); lim=np.maximum(9.4-s,s-12.9); return np.maximum(np.minimum(np.maximum(np.abs(a)-w,np.abs(b)-.10),np.maximum(np.abs(b)-w,np.abs(a)-.10)),lim)
    body=lambda p:smin(b1(p),neck(p),.7); D=lambda p:np.minimum(np.minimum(needle(p),body(p)),np.minimum(shaft(p),fl(p)))*.8
    def mat(p,N,ao): f=fbm(p*1.5,3); a=np.where((body(p)<.05)[:,None],c0*(.85+.3*f)[:,None],np.where((fl(p)<.05)[:,None],c1*(.9+.2*f)[:,None],W((.75,.76,.80)))); s=p@d; a=np.where(((np.abs(s-5.75)<.2)&(body(p)<.05))[:,None],c1,a); return a,.9,34,chrome(N,fv(se),V(1,1,1),(0,0,0))*.08
    return render(D,mat,120,230,9.6,se=se,off=(1.3,4.6),**SF)
def bump(k):
    """a bumper: a mushroom of coloured glass with a light in it, ram's horns on the cap"""
    se=.72; c=[W((.95,.10,.22)),W((.04,.68,.80)),W((1.0,.66,.05)),W((.52,.22,.95))][k]; foot=lambda p:np.maximum(np.hypot(p[:,0],p[:,1])-5.0,np.abs(p[:,2]-.45)-.45); stem=lambda p:np.maximum(np.hypot(p[:,0],p[:,1])-3.5,np.abs(p[:,2]-2)-2.2); cap=lambda p:smax(ell(p,(0,0,3.9),(5.0,5.0,2.5)),3.9-p[:,2],.5); D=lambda p:np.minimum(np.minimum(foot(p)-.1,stem(p)),cap(p))*.85
    def horn(p):
        x=np.abs(p[:,0]); y=-p[:,1]; r1=np.abs(np.hypot(x-1.35,y-.55)-1.15); arc=np.where((y<.9)|(x>1.35),r1,9); st=np.where(y<.6,np.abs(x),9)*(y>-2.6)+9*(y<=-2.6); return np.minimum(arc,st)<.32
    def mat(p,N,ao):
        z=p[:,2]; r=np.hypot(p[:,0],p[:,1]); cp=cap(p)<.05; st=(stem(p)<.05)&~cp; f=fbm(p*.8,3); a=np.where(cp[:,None],c*(.85+.3*f)[:,None],np.where(st[:,None],W((1.,.93,.75)),W((.20,.19,.27)))); h=cp&horn(p); a=np.where(h[:,None],W((1.,.95,.84)),a); rim=cp&(r>4.35); a=np.where(rim[:,None],W((.96,.93,.86)),a); em=np.where(st[:,None],W((1.,.80,.40))*.85,np.where(cp[:,None],a*.28,0)); return a,1.2,50,em+chrome(N,fv(se),V(1,1,1),(0,0,0))*.14
    return render(D,mat,200,200,12.6,se=se,off=(0,1.6),**SK)
def spring(k):
    """Пружинка: a coil with a round head and a face; the second one has just been hit"""
    se=.5; H=[7.2,5.2][k]; n=4.; Rr=3.4
    def coil(p): z=p[:,2]; a=np.arctan2(p[:,1],p[:,0])/(2*np.pi); r=np.hypot(p[:,0],p[:,1]); t=z/H*n; m=np.round(t-a)+a; m=np.clip(m,0,n); return np.hypot(r-Rr,z-m/n*H)-.62
    foot=lambda p:np.maximum(np.hypot(p[:,0],p[:,1])-4.6,np.abs(p[:,2]-.4)-.4)-.1; C=V(0,0,H+3.4); hd=lambda p:ell(p,tuple(C),(4.7,4.5,[4.1,3.6][k])); hat=lambda p:np.minimum(capsule(p,tuple(C+V(0,0,3.6)),tuple(C+V(0,0,5.6)),.5,.3),np.linalg.norm(p-C-V(0,0,6.2),axis=1)-1.0)
    D=lambda p:np.minimum(np.minimum(coil(p),foot(p)),np.minimum(hd(p),hat(p)))*.7
    def mat(p,N,ao):
        q=p-C; h=hd(p)<.06; t=hat(p)<.05; a=np.where(h[:,None],W((1.,.72,.12)),np.where(t[:,None],W((.95,.18,.25)),np.where((foot(p)<.05)[:,None],W((.24,.20,.36)),W((.80,.82,.88))))); front=h&(q[:,1]>0)
        for m in (-1,1):
            d=np.hypot((q[:,0]-m*1.6)/1.15,(q[:,2]-.9)/[1.45,.35][k]); a=np.where((front&(d<1))[:,None],W((1,1,1)) if k==0 else W((.12,.07,.05)),a)
            if k==0: d=np.hypot((q[:,0]-m*1.45)/.62,(q[:,2]-.7)/.8); a=np.where((front&(d<1))[:,None],W((.10,.06,.05)),a)
            d=np.hypot((q[:,0]-m*3.1)/.9,(q[:,2]+.9)/.6); a=np.where((front&(d<1))[:,None],W((.98,.42,.25)),a)
        y=q[:,2]+1.7-.12*q[:,0]**2 if k==0 else q[:,2]+2.0; d=np.maximum(np.abs(y)-[.26,.62][k],np.abs(q[:,0])-[1.9,.75][k]); a=np.where((front&(d<0))[:,None],W((.42,.08,.05)),a); met=~h&~t; return a,np.where(met,1.1,.7),40,chrome(N,fv(se),V(.95,.97,1.05),(.04,.04,.08))*np.where(met,.55,.08)[:,None]
    return render(D,mat,210,310,15.4,se=se,off=(0,6.4 if k==0 else 5.2),relax=.6,steps=160,**SF)
def hub():
    """the post of the turning gate"""
    se=.72; D=lambda p:np.minimum(np.maximum(np.hypot(p[:,0],p[:,1])-2.3,np.abs(p[:,2]-2)-2)-.2,ell(p,(0,0,4.3),(2.7,2.7,1.5)))*.9
    def mat(p,N,ao): t=p[:,2]>3.6; a=np.where(t[:,None],W((.93,.16,.14)),W((.98,.95,.88))); z=(np.floor(np.arctan2(p[:,1],p[:,0])*4/np.pi+p[:,2]*.6)%2>0)&~t; a=np.where(z[:,None],W((.93,.16,.14)),a); return a,.9,40,chrome(N,fv(se),V(1,1,1),(0,0,0))*.08
    return render(D,mat,110,120,7.4,se=se,off=(0,1.9),**SF)
def blade():
    """one arm of it: a carved plank, lying, from the post to the right"""
    se=.98; D=lambda p:np.minimum(rbox(p,(7.2,0,1.6),(7.0,1.25,.55),.3),rbox(p,(12.6,0,1.6),(1.6,1.75,.65),.35))
    def mat(p,N,ao): f=fbm(p*V(.5,3.4,1),3); a=mixc(W((.93,.72,.40)),W((.76,.48,.20)),ss(.35,.7,f)); s=(np.floor(p[:,0]*.62)%2>0)&(np.abs(p[:,1])<.55); a=np.where(s[:,None],W((.05,.50,.55)),a); e=p[:,0]>11.4; a=np.where(e[:,None],W((.93,.16,.14)),a); return a,.5,24,a*.04
    return render(D,mat,220,60,15.2,se=se,off=(7.2,0),**SK)
def mole():
    """the mole looks out of his heap"""
    se=.5; C=V(0,0,5.0); heap=lambda p:smax(ell(p,(0,0,0),(7.2,6.4,3.3))+.5*(fbm(p*.7,3)-.5),-p[:,2],.2); hd=lambda p:smin(ell(p,tuple(C),(3.7,3.4,4.0)),ell(p,(0,3.0,4.7),(1.9,1.9,1.5)),1.0); nose=lambda p:np.linalg.norm(p-V(0,4.8,5.2),axis=1)-.85; paws=lambda p:np.minimum(ell(p,(-4.4,2.6,3.0),(1.5,1.2,1.0)),ell(p,(4.4,2.6,3.0),(1.5,1.2,1.0))); helm=lambda p:smax(ell(p,(0,-.2,6.4),(4.1,3.9,3.4)),6.9-p[:,2],.3); lamp=lambda p:np.linalg.norm(p-V(0,3.5,8.4),axis=1)-1.0
    D=lambda p:np.minimum(np.minimum(np.minimum(heap(p),hd(p)),np.minimum(nose(p),paws(p))),np.minimum(helm(p),lamp(p)))*.75
    def mat(p,N,ao):
        f=fbm(p*1.4,4); a=np.where((heap(p)<.08)[:,None],mixc(W((.30,.19,.11)),W((.52,.35,.20)),ss(.3,.7,f)),W((.30,.25,.27))*(.8+.5*f)[:,None]); a=np.where((nose(p)<.05)[:,None],W((.96,.45,.48)),a); a=np.where((paws(p)<.05)[:,None],W((.93,.62,.56)),a); a=np.where((helm(p)<.05)[:,None],W((1.,.72,.10)),a); l=lamp(p)<.05; a=np.where(l[:,None],W((1.,.97,.80)),a); face=(hd(p)<.06)&(p[:,1]>1.2)
        for m in (-1,1): d=np.hypot(p[:,0]-m*1.45,p[:,2]-6.05); a=np.where((face&(d<.62))[:,None],W((.05,.04,.05)),a)
        return a,np.where((helm(p)<.05)|(nose(p)<.05),1.,.2),36,np.where(l[:,None],V(.9,.8,.4)*.6,0.)
    return render(D,mat,230,210,16.,se=se,off=(0,4.6),relax=.6,**SF)
def flag():
    se=.5; pole=lambda p:capsule(p,(0,0,0),(0,0,15.5),.26); cl=lambda p:np.maximum(np.maximum(np.abs(p[:,1]-.55*np.sin(p[:,0]*.9))-.14,np.abs(p[:,2]-13.0)-(2.3-p[:,0]*.25)),np.maximum(.1-p[:,0],p[:,0]-7.4)); top=lambda p:np.linalg.norm(p-V(0,0,15.9),axis=1)-.55; D=lambda p:np.minimum(np.minimum(pole(p),cl(p)*.7),top(p))
    def mat(p,N,ao): c=cl(p)<.12; x=np.abs(p[:,0]-3.0); y=p[:,2]-13.0; h=c&((np.abs(np.hypot(x-.75,y-.25)-.6)<.17)|((x<.17)&(np.abs(y+.5)<.9))); a=np.where(c[:,None],W((.93,.12,.14)),W((.96,.94,.90))); a=np.where(h[:,None],W((1.,.88,.45)),a); a=np.where((top(p)<.05)[:,None],W((1.,.74,.16)),a); return a,.5,24,a*.10
    return render(D,mat,130,210,10.2,se=se,off=(3.2,7.0),relax=.6,**SF)
def broom():
    se=.62; a0=(0,0,1.2); D=lambda p:np.minimum(capsule(p,a0,(6.5,7.5,14.),.34),rbox(p,(0,0,.8),(2.9,1.2,.7),.3))
    def mat(p,N,ao): h=p[:,2]<1.7; s=(np.floor(p[:,0]*3)%2>0)&(p[:,2]<.9); a=np.where(h[:,None],np.where(s[:,None],W((.85,.80,.70)),W((.06,.45,.75))),W((.97,.80,.30))); return a,.6,30,a*.04
    return render(D,mat,190,230,13.,se=se,off=(3.4,6.6),**SF)
def cup():
    """the hole of a golf green: dark, with a bright rim and grass that bends into it"""
    n=170; y,x=np.mgrid[0:n,0:n]; r=np.hypot((x-n/2)/(n/2),(y-n/2)/(n/2)); a=np.arctan2(y-n/2,x-n/2); w=.80+.025*np.sin(a*23)+.02*np.sin(a*41+1); o=np.zeros((n,n,4)); inn=np.clip((w-r)*40,0,1); sh=np.clip(.25+.9*(y/n)-.15,0,1); o[...,:3]=np.stack([.02+.05*sh,.05+.10*sh,.05+.05*sh],-1); rim=np.clip(1-np.abs(r-w-.03)*18,0,1)*(.4+.6*(y/n)); o[...,:3]+=rim[...,None]*np.array([.85,1.,.6]); o[...,3]=np.maximum(inn,rim*.8); return o
JOBS=dict(pin=pin,pinlie=pinlie,stone0=lambda:stone(0,0),stone1=lambda:stone(1,1),stone2=lambda:stone(2,1),dart0=lambda:dart(0),dart1=lambda:dart(1),spring0=lambda:spring(0),spring1=lambda:spring(1),hub=hub,blade=blade,mole=mole,gflag=flag,broom=broom,gcup=cup)
for _i in range(4): JOBS[f"bump{_i}"]=lambda i=_i:bump(i)
if __name__=="__main__":
    for n in sys.argv[2:]: a=JOBS[n](); img(a).save(f"{sys.argv[1]}/{n}.png"); print(n,flush=True)
