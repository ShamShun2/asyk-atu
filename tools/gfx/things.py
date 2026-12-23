"""everything that stands or runs on the fields, ray-marched under the light of the asyks. usage: things.py OUTDIR NAME [scale]   (names: see JOBS)"""
import sys, numpy as np, os
from march import *
from objs import shade, segs, brick, fire, flame, rocket, steam
W=lambda c:V(*c)[None]
def mixc(a,b,k): k=k[:,None]; return a*(1-k)+b*k
def pick(fs,p): return np.argmin(np.stack([f(p) for f in fs]),0)
SKY=dict(sky=(.46,.47,.52),ground=(.34,.31,.27))
# ---------- blocks and stones
def snow(n):
    b=(8.6,6.4,4.4); C=V(0,0,b[2]); g=np.random.RandomState(60+n); chips=[(V(g.choice([-1,1])*(b[0]+.6),g.uniform(-.8,.8)*b[1],b[2]+.8),g.uniform(1.3,2.4)) for _ in range(3)]+[(V(g.uniform(-.8,.8)*b[0],b[1]+.7,b[2]+.6),g.uniform(1.2,2.0))]
    def D(p):
        q=p-C; d=rbox(q,(0,0,0),b,1.3)+.7*(vnoise(q*.25+n*7)-.5)+.25*(vnoise(q*.8+n)-.5)
        for c,r in chips: d=smax(d,-(np.linalg.norm(q-c,axis=1)-r+.8*(vnoise(q*.9)-.5)),.5)
        return d*.85
    def bump(p): return .16*(fbm(p*1.3,4)-.5)+.05*(fbm(p*5,2)-.5)+.10*np.abs(vnoise(p*V(.15,.15,1.5)+n)-.5)*(1-ss(.5,.9,0*p[:,2]))
    def mat(p,N,ao): f=fbm(p*.5+n,3); a=mixc(W((.80,.90,1.0)),W((.97,.985,1.0)),ss(.3,.8,N[:,2]*.6+f*.6)); a=a*(1+.10*(f-.5))[:,None]; sp=ss(.72,.80,vnoise(p*7)); return a,.10+.7*sp,40,0*a
    return render(D,mat,300,300,24.,off=(0,b[2]*.5426),bump=bump,relax=.8,sky=(.52,.60,.74),ground=(.44,.54,.68))
def stone(n):
    """a boulder of 13.5 across the middle, framed like the old ones (38 across)"""
    g=np.random.RandomState([3,8,21][n]); pl=[]
    for _ in range(26): v=g.randn(3); v/=np.linalg.norm(v); v[2]=abs(v[2]) if g.rand()<.7 else v[2]; pl.append((v.astype(F),g.uniform(9.2,12.6)))
    def sd(p):
        d=ell(p,(0,0,0),(13.4,13.4*1.02,11.8))
        for v,h in pl: d=smax(d,p@v-h,.9)
        return d+1.0*(vnoise(p*.30+n*5)-.5)+.35*(vnoise(p*.9+n)-.5)
    z0=9.4; C=V(0,0,z0); D=lambda p:np.maximum(sd(p-C),-p[:,2]-.2)*.8; crack=lambda q:ss(.020,.004,np.abs(fbm(q*.13+n*3,3)-.5))*ss(.46,.6,fbm(q*.12+9,2))
    def bump(p): q=p-C; return .36*(fbm(q*.8,5)-.5)-.35*crack(q)+.05*(vnoise(q*5)-.5)
    def mat(p,N,ao):
        q=p-C; f=fbm(q*.35+n,4); s=vnoise(q*4.5); a=mixc(W((.47,.44,.41)),W((.66,.62,.56)),ss(.35,.65,f)); a=a*(1+.28*(s-.5)+.35*(fbm(q*1.6,3)-.5))[:,None]; a=a*(1-.6*crack(q))[:,None]
        l=ss(.60,.68,fbm(q*.55+31,4))*ss(-.1,.5,N[:,2]); a=mixc(a,W((.62,.64,.42)),l*.55); l=ss(.66,.72,fbm(q*.7+77,4))*ss(.1,.6,N[:,2]); a=mixc(a,W((.78,.52,.25)),l*.5); a=a*(1-.35*ss(3.5,0,p[:,2]))[:,None]; return a,.10,12,0*a
    return render(D,mat,240,240,38.,off=(0,4.6),bump=bump,relax=.85,**SKY)
def rockdoc(): pass
def planet(i):
    C=V(0,0,12.); D=lambda p:np.linalg.norm(p-C,axis=1)-12+.10*0*p[:,0]; pal=[((.86,.52,.28),(1,.83,.58),(.45,.18,.10)),((.16,.50,.62),(.62,.90,.82),(.05,.20,.38)),((.55,.30,.72),(.92,.72,1.0),(.25,.10,.42))][i]
    cr=[(norm(np.random.RandomState(i*50+k).randn(3)).astype(F),np.random.RandomState(i*50+k+500).uniform(.10,.30)) for k in range(26)]
    def crat(p):
        u=(p-C)/12; m=np.zeros(len(p),F)
        for c,r in cr: a=np.linalg.norm(u-c,axis=1)/r; m+=-.55*r*ss(1,.55,a)+.35*r*np.exp(-((a-1)/.16)**2)
        return m
    def bump(p): return (crat(p)*2.4 if i==2 else 0)+.12*(fbm(p*.7+i,4)-.5)*(0 if i==0 else 1)
    def mat(p,N,ao):
        q=p-C; z=q[:,2]*.80-q[:,1]*.6; w=fbm(q*.16+i*9,4); b=np.sin(z*.95+5*(w-.5)+i)*.5+.5 if i==0 else ss(.46,.56,w) if i==1 else fbm(q*.5,4); a=mixc(W(pal[0]),W(pal[1]),ss(.35,.9,b)); a=mixc(a,W(pal[2]),ss(.35,.05,b)*.8)
        if i==1: c=ss(.55,.68,fbm(q*.28+40+1.5*vnoise(q*.2)[:,None],5)); a=mixc(a,W((1,1,1)),c*.85)
        rim=ss(.45,.0,np.abs(N@V(0,-.5426,-.84))); return a*(1+.2*(fbm(q*1.2,3)-.5))[:,None],.18,22,rim[:,None]*W(pal[1])*.35
    return render(D,mat,200,200,30.,off=(0,12*.5426),bump=bump,relax=1.,sky=(.30,.32,.44),ground=(.16,.15,.24))
def drum():
    """дауылпаз: a small copper kettle drum, a hide laced over it"""
    H=12.; R0=12.; r=lambda p:np.hypot(p[:,0],p[:,1])
    def bowl(p): return ell(p,(0,0,H),(11.9,11.9,H*1.05))*.9
    def skin(p): return np.maximum(r(p)-R0,np.abs(p[:,2]-H)-.8)-.25+.0*p[:,0]
    def hoop(p): return np.hypot(r(p)-R0-.1,p[:,2]-H-.2)-.95
    def lace(p): a=np.arctan2(p[:,1],p[:,0]); k=14; t=np.abs(((a/(2*np.pi)*k)%1)*2-1); z=H-.8-8.4*t; q=np.hypot((p[:,2]-z)*.72,r(p)-11.75*np.sqrt(np.clip(1-((p[:,2]-H)/(H*1.02))**2,0,1))); return np.where((p[:,2]<H)&(p[:,2]>1.2),q-.36,9)*.6
    fs=[lambda p:np.maximum(bowl(p),p[:,2]-H),skin,hoop,lace]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.85
    def bump(p): i=pick(fs,p); a=np.arctan2(p[:,1],p[:,0]); return np.where(i==0,.35*(vnoise(p*.8)-.5),np.where(i==1,.10*(fbm(p*.9,4)-.5)-.05*np.abs(vnoise(p*.35)-.5),np.where(i==2,.16*np.sin(a*70+p[:,2]*2),.1*np.sin(p[:,2]*6))))
    def mat(p,N,ao):
        i=pick(fs,p); n=fbm(p*.6,4); q=r(p); a=np.arctan2(p[:,1],p[:,0]); al=np.where((i==0)[:,None],W((.62,.10,.07))*(1+.5*(n-.5))[:,None],np.where((i==1)[:,None],W((.93,.82,.62))*(1+.45*(n-.5))[:,None],np.where((i==2)[:,None],W((.50,.30,.14)),W((.86,.70,.42)))))
        worn=(i==1)*ss(5.5,0,np.hypot(p[:,0]-1,p[:,1]-1.5)+4*(n-.5)); al=mixc(al,W((.72,.55,.36)),worn*.7); ring=(i==1)*(ss(.42,.2,np.abs(q-9.3))+ss(.95,.7,np.abs(((a/(2*np.pi)*16)%1-.5))*2.6+np.abs(q-7.9)*.55)); al=mixc(al,W((.60,.12,.08)),np.clip(ring,0,1)*.85*(1-.5*ss(.5,.7,n))); return al,np.where(i==0,.5,.10),np.where(i==0,30,14),0*al
    return render(D,mat,280,260,30.,se=.64,off=(0,6.2),bump=bump,relax=.85,sky=(.60,.58,.58),ground=(.55,.44,.38))
# ---------- trees, looked at a little more from the side than the rest, or they would be only stars
def conifer(seed,snowy=0,larch=0):
    g=np.random.RandomState(seed); H=30.; k=9 if not larch else 8; tw=g.uniform(0,6,k); n=g.randint(6,9,k)
    def tier(p,j):
        z1=3.2+j*(H-3.2)/k*.98; h=(H-3.2)/k*1.75; w=(8.8 if not larch else 7.6)*(1-j/(k+.6))**.9; r=np.hypot(p[:,0],p[:,1]); a=np.arctan2(p[:,1],p[:,0]); lob=.5+.5*np.cos(a*n[j]+tw[j]+.6*np.sin(a*3+tw[j])); t=np.clip((p[:,2]-z1)/h,0,1); R=w*(1-t)**.85*(.62+.38*lob); z=p[:,2]+.16*np.maximum(r-1,0)*lob; return np.maximum((r-R)*.55,(z1-z+.3)*.7)+.28*(vnoise(p*1.4+j)-.5)
    def crown(p): m=tier(p,0); 
    def crown(p):
        m=tier(p,0)
        for j in range(1,k): m=np.minimum(m,tier(p,j))
        return m
    trunk=lambda p:np.maximum(np.hypot(p[:,0],p[:,1])-.95+.02*p[:,2],np.maximum(-p[:,2]-.3,p[:,2]-H*.9)); fs=[crown,trunk]; D=lambda p:np.minimum(crown(p),trunk(p))*.8
    def bump(p): r=np.hypot(p[:,0],p[:,1])[:,None]; return .55*(fbm(p*V(2.4,2.4,1.1),4)-.5)+.25*(vnoise(p*6)-.5)
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*1.6,4); d=W((.12,.30,.17)) if not larch else W((.22,.42,.24)); l=W((.46,.72,.34)) if not larch else W((.72,.84,.42)); a=mixc(d,l,ss(.25,.85,f*.6+.45*ao+.12*N[:,2])); a=np.where((i==1)[:,None],W((.26,.16,.10)),a)
        if snowy: s=ss(-.10,.22,N[:,2]+.9*(fbm(p*.8+3,3)-.5)); a=mixc(a,W((.95,.975,1)),s*(i==0)); return a,.05+.15*s,16,0*a
        return a,.05,10,0*a
    return render(D,mat,190,290,22.,se=.62,off=(0,H*.78*.5-.6),bump=bump,relax=.8,sky=(.66,.72,.74),ground=(.34,.38,.30))
def appletree():
    g=np.random.RandomState(4); B_=[(V(g.normal(0,3.4),g.normal(0,2.8),15+g.normal(0,2.4)),g.uniform(3.4,5.2)) for _ in range(15)]+[(V(0,0,16),6.4)]; AP=[]
    for _ in range(46): c,r=B_[g.randint(16)]; v=norm(V(g.randn(),abs(g.randn())+.25,g.randn()+.45)); AP.append(c+v*(r+.25))
    def leaf(p):
        m=np.full(len(p),99.,F)
        for c,r in B_: m=smin(m,np.linalg.norm((p-c)*V(1,1,1.12),axis=1)-r,1.0)
        return m+1.5*(fbm(p*.75,3)-.5)+.5*(vnoise(p*2.2)-.5)
    wood=lambda p:np.minimum(capsule(p,(0,0,-1),(.3,0,11),1.5,.8),np.minimum(capsule(p,(.2,0,7),(4.4,1,13.5),.8,.4),capsule(p,(.2,0,6),(-4.2,.5,13.),.8,.4)))
    def app(p):
        m=np.full(len(p),99.,F)
        for c in AP: m=np.minimum(m,np.linalg.norm(p-c,axis=1)-.92)
        return m
    fs=[leaf,wood,app]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.7
    def bump(p): i=pick(fs,p); return np.where(i==0,.75*(np.abs(vnoise(p*2.6)-.5)+.6*np.abs(vnoise(p*4.8+7)-.5)),np.where(i==1,.3*(fbm(p*V(2,2,.5),3)-.5),0))
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*1.8,4); a=mixc(W((.07,.20,.06)),W((.36,.56,.15)),ss(.3,.85,f*.65+.4*ao+.12*N[:,2])); a=np.where((i==1)[:,None],W((.33,.22,.14))*(.7+.6*f)[:,None],a); r=mixc(W((.78,.07,.05)),W((.93,.62,.16)),ss(.52,.7,vnoise(p*.9+3))); a=np.where((i==2)[:,None],r,a); return a,np.where(i==2,.6,.05),np.where(i==2,40,10),0*a
    return render(D,mat,250,280,26.,se=.62,off=(-.4,9.2),bump=bump,relax=.85,sky=(.60,.64,.58),ground=(.32,.36,.24))
# ---------- what runs
def wagon(kind):
    """a railway carriage or an engine, seen from its side and above; runs to the right"""
    L,Wd,Z0,Z1=11.6,4.6,2.6,11.6; loco=kind=="loco"; roof=lambda p:np.maximum(np.maximum(np.abs(p[:,0])-L,(np.hypot(p[:,1],(p[:,2]-Z1+3.0)*1.25)-Wd-1.0)),Z1-1.2-p[:,2])
    def body(p):
        d=rbox(p,(0,0,(Z0+Z1)/2),(L-.1,Wd,(Z1-Z0)/2),.55)
        if loco: d=smax(d,(p[:,0]-L+3.2)*.75+(p[:,2]-Z1+3.6)*.75,.8)
        return d
    def roof2(p): d=roof(p); return smax(d,(p[:,0]-L+3.2)*.75+(p[:,2]-Z1+2.8)*.75,.6) if loco else d
    under=lambda p:rbox(p,(0,0,2.1),(L-1.2,Wd-1.0,.7),.2)
    def wheels(p): x=np.minimum(np.abs(np.abs(p[:,0])-6.1),np.abs(np.abs(p[:,0])-9.3)); return np.maximum(np.hypot(x,p[:,2]-1.35)-1.4,np.abs(np.abs(p[:,1])-Wd+.8)-.35)
    def bits(p):
        d=np.minimum(rbox(p,(-4.5,0,Z1+.4),(1.6,1.3,.45),.2),rbox(p,(4.0,0,Z1+.4),(1.6,1.3,.45),.2)); return np.minimum(d,np.minimum(capsule(p,(L,0,3.),(L+1.2,0,3.),.45),capsule(p,(-L-1.2,0,3.),(-L,0,3.),.45)))
    fs=[body,roof2,under,wheels,bits]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.85; win=lambda p:(p[:,2]>6.1)&(p[:,2]<9.0)&(np.abs(((p[:,0]+1.5)%3.0)-1.5)<1.0)&(np.abs(p[:,0])<(L-1.4 if not loco else 5.6)); fr=lambda p:loco&(p[:,0]>L-4.6)&(p[:,2]>7.6)&(p[:,2]<10.6)&(np.abs(p[:,1])<3.6)
    def bump(p): i=pick(fs,p); return np.where((i==0)&(np.abs(p[:,1])>Wd-.4),-.22*win(p)+.07*ss(.12,.03,np.abs(((p[:,0])%2.4)-1.2)),np.where(i==1,.10*np.sin(p[:,0]*4.2),0))+.05*(fbm(p*1.2,3)-.5)
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*.7,4); g_=fbm(np.stack([p[:,0]*1.4,p[:,1]*.2,p[:,2]*.18],-1)+5,4); base=W((.04,.40,.46)) if not loco else W((.07,.36,.44)); a=np.tile(base,(len(p),1)); side=(np.abs(p[:,1])>Wd-.6)|(np.abs(p[:,0])>L-.6); st=(np.abs(p[:,2]-5.1)<.42); a=np.where(st[:,None],W((.95,.68,.13)),a); a=np.where((p[:,2]<4.1)[:,None],W((.05,.22,.27)),a); w=win(p)&(np.abs(p[:,1])>Wd-.5)|fr(p); lit=vnoise(np.floor((p+V(1.5,0,0))/3.0)*7.7+3)>.42; a=np.where(w[:,None],np.where(lit[:,None]&~np.asarray(fr(p))[:,None],W((1.0,.80,.45)),W((.10,.16,.20))),a)
        a=np.where((i==1)[:,None],W((.52,.56,.58)),a); a=np.where((i==2)[:,None],W((.10,.10,.11)),a); a=np.where((i==3)[:,None],np.where((np.hypot(np.minimum(np.abs(np.abs(p[:,0])-6.1),np.abs(np.abs(p[:,0])-9.3)),p[:,2]-1.35)>1.05)[:,None],W((.55,.55,.56)),W((.16,.14,.13))),a); a=np.where((i==4)[:,None],W((.36,.38,.40)),a)
        a=a*(1+.35*(f-.5))[:,None]; dirt=np.clip(ss(.45,.75,g_)*.45+ss(6,2.5,p[:,2])*.35,0,.6)*(~w); a=mixc(a,W((.30,.22,.15)),dirt); em=np.where((w&lit&~fr(p))[:,None],W((.55,.38,.14)),0*a); return a,np.where(w,.8,np.where(i<2,.30,.1)),np.where(w,60,26),em
    return render(D,mat,340,220,27.,off=(0,5.0),bump=bump,relax=.85,**SKY)
def paddle():
    """the end of a mill's sail: a weathered wooden wheel bound with iron"""
    H=5.; r=lambda p:np.hypot(p[:,0],p[:,1]); disc=lambda p:np.maximum(r(p)-12,np.abs(p[:,2]-H)-3.6)-.3; band=lambda p:np.maximum(np.abs(r(p)-12.1)-.55,np.abs(p[:,2]-H)-2.2)-.1; hub=lambda p:np.maximum(r(p)-2.7,np.abs(p[:,2]-H-1)-4.2)-.3; fs=[disc,band,hub]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.9
    pl=lambda p:np.abs(((p[:,0]+.35*np.sin(p[:,1]*.1))%3.0)-1.5)
    def bump(p): i=pick(fs,p); return np.where(i==0,-.35*ss(1.36,1.48,pl(p))+.22*(fbm(p*V(2.4,.35,2.4),4)-.5),.08*(fbm(p*1.5,3)-.5))
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*V(2.4,.3,2.4),4); v=vnoise(np.stack([np.floor((p[:,0])/3)*3.3,0*f,0*f],-1)+.5); a=mixc(W((.42,.26,.14)),W((.72,.50,.29)),ss(.3,.75,f*.7+.4*v)); a=a*(1-.6*ss(1.34,1.46,pl(p)))[:,None]; ru=fbm(p*1.2,4); a=np.where((i>0)[:,None],mixc(W((.30,.30,.31)),W((.42,.22,.12)),ss(.45,.65,ru)),a); return a,np.where(i>0,.35,.06),20,0*a
    return render(D,mat,240,240,30.,off=(0,2.7),bump=bump,relax=.9,**SKY)
def takiya():
    """тақия, an embroidered cap"""
    r=lambda p:np.hypot(p[:,0],p[:,1]); D=lambda p:np.maximum(smax(r(p)-9.4+.10*p[:,2],np.linalg.norm(p*V(1,1,1.02)-V(0,0,-2.6),axis=1)-12.4,1.6),-p[:,2])*.9; an=lambda p:np.arctan2(p[:,1],p[:,0])
    def em(p):
        a=an(p); z=p[:,2]; q=r(p); s=(z<6.6); tri=np.abs(((a/(2*np.pi)*22)%1)*2-1); b=np.maximum(ss(.45,.25,np.abs(z-1.0)),ss(.45,.25,np.abs(z-6.0))); zz=ss(.42,.22,np.abs(z-2.0-3.0*tri)*.8); t=((a/(2*np.pi)*4)%1-.5)*2*np.pi/4*q; u=q-4.9; top=np.maximum(ss(.34,.16,np.abs(np.hypot(t-1.5,u)-1.35)),ss(.34,.16,np.abs(np.hypot(t+1.5,u)-1.35))); top=np.maximum(top,ss(.34,.16,np.abs(t))*(u<2.6)*(u>-3)); return np.where(s,np.maximum(b,zz),np.maximum(top,ss(.4,.2,np.abs(q-8.3)))),s
    def bump(p): e,_=em(p); a=an(p); return .20*e*(1+.4*np.sin((a*14+p[:,2]*2+r(p))*5))+.10*(vnoise(p*V(3,3,3))-.5)
    def mat(p,N,ao): e,s=em(p); f=fbm(p*1.1,3); a=mixc(W((.03,.27,.29)),W((.06,.36,.37)),f); a=mixc(a,np.where(s[:,None],W((.95,.70,.20)),W((.97,.90,.68))),e); k=ss(1.2,.9,r(p))*(p[:,2]>8); a=mixc(a,W((.75,.12,.08)),k); return a,.12+.2*e,18,0*a
    return render(D,mat,220,214,24.,off=(0,2.6),bump=bump,relax=.85,**SKY)
def legs(ph,X,Y,top,L,w,sw,hoof):
    o=[]
    for (x,y),f in zip([(X[0],Y),(X[0],-Y),(X[1],Y),(X[1],-Y)],(0,.5,.25,.75) if len(X)<3 else X[2]):
        a=np.sin((ph+f)*2*np.pi)*sw; b=max(0,np.cos((ph+f)*2*np.pi))*sw*1.2; k=V(x+np.sin(a)*L*.5,y,top-np.cos(a)*L*.5); e=k+V(np.sin(a-b)*L*.5,0,-np.cos(a-b)*L*.5); o.append((V(x,y,top),k,w*1.25,w*.85)); o.append((k,e,w*.85,w*.6)); o.append((e,e+V(.35,0,-.3),hoof,hoof))
    return o
def ram(ph):
    G=legs(ph,(-4.2,4.0),1.9,6.0,6.2,.95,.55,.72); hop=abs(np.sin(ph*2*np.pi))*.6; O=V(0,0,hop); g=np.random.RandomState(2)
    wool=lambda p:smin(smin(ell(p-O,(-.6,0,8.4),(7.0,4.3,4.1)),ell(p-O,(3.6,0,9.0),(3.8,3.7,3.8)),1.),ell(p-O,(-6.6,0,9.0),(1.6,1.5,1.6)),.8)+.55*(np.abs(vnoise(p*1.05)-.5)*2-.5)
    head=lambda p:smin(ell(p-O,(8.6,0,11.0),(2.0,1.5,1.7)),capsule(p-O,(9.0,0,10.6),(11.0,0,9.2),1.25,.85),.6)
    ear=lambda p:np.minimum(ell(p-O,(7.9,2.2,10.8),(.6,1.4,.5)),ell(p-O,(7.9,-2.2,10.8),(.6,1.4,.5)))
    H=[]; 
    for m in(-1,1):
        pr=None
        for i in range(15): t=i/14; a=1.9+t*5.3; R=3.1*(1-t*.55); c=V(6.6+np.cos(a)*R*1.0,m*(1.6+t*2.6),11.4+np.sin(a)*R); H.append((pr,c,1.35*(1-t*.75),1.35*(1-(t+.07)*.75))) if pr is not None else None; pr=c
    def caps(p,S):
        m=np.full(len(p),99.,F)
        for a,b,r1,r2 in S: m=np.minimum(m,capsule(p,a,b,r1,r2))
        return m
    leg=lambda p:caps(p,G); horn=lambda p:caps(p-O,H); fs=[wool,head,ear,leg,horn]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.75
    def bump(p): i=pick(fs,p); return np.where(i==0,.30*np.abs(vnoise(p*1.5+3)-.5)+.12*(vnoise(p*4)-.5),np.where(i==4,.16*np.sin(np.arctan2(p[:,2]-11.4-hop,p[:,0]-7)*26),.05*(vnoise(p*3)-.5)))
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*.9,4); a=mixc(W((.66,.54,.40)),W((1.0,.95,.83)),ss(.1,.6,ao*.6+f*.45)); a=np.where((i==1)[:,None]|(i==2)[:,None],W((.20,.13,.10))*(1+.5*(f-.5))[:,None],a); a=np.where((i==3)[:,None],np.where((p[:,2]<1.2)[:,None],W((.07,.06,.055)),W((.24,.16,.12))),a); a=np.where((i==4)[:,None],mixc(W((.42,.27,.12)),W((.86,.66,.36)),ss(.3,.7,f)),a); e=np.minimum(np.linalg.norm(p-O-V(9.7,1.32,11.2),axis=1),np.linalg.norm(p-O-V(9.7,-1.32,11.2),axis=1))<.42; a=np.where(e[:,None],W((.02,.02,.02)),a); return a,np.where(i==4,.35,np.where(e,.9,.04)),24,0*a
    return render(D,mat,250,200,28.,se=.70,off=(1.4,5.6),bump=bump,relax=.85,**SKY)
def rider(ph):
    """a horseman at a gallop"""
    G=legs(ph,(-5.6,5.4,(0,.12,.5,.62)),1.7,8.6,9.4,1.05,.85,.75); hop=abs(np.sin(ph*2*np.pi))*1.1; O=V(0,0,hop); G=[(a+O*(a[2]>8.5),b,c,d) for a,b,c,d in G]
    def horse(p): q=p-O; d=smin(ell(q,(-.4,0,10.8),(7.4,2.9,3.1)),ell(q,(-5.6,0,11.2),(3.3,2.8,3.2)),1.4); d=smin(d,ell(q,(5.2,0,10.9),(3.0,2.5,3.2)),1.2); d=smin(d,capsule(q,(6.2,0,12.0),(10.4,0,17.2),2.1,1.35),1.2); d=smin(d,capsule(q,(10.2,0,17.4),(13.9,0,15.0),1.35,.8),.7); return np.minimum(d,np.minimum(ell(q,(9.9,.8,19.0),(.4,.3,.9)),ell(q,(9.9,-.8,19.0),(.4,.3,.9))))
    mane=lambda p:np.minimum(ell((p-O-V(7.6,0,16.2))@np.array([[.63,0,.77],[0,1,0],[-.77,0,.63]],F),(0,0,0),(1.0,.5,4.0))+.5*(vnoise(p*V(1.2,2,2.4))-.5),capsule(p-O,(-8.6,0,12.4),(-14.2,0,9.4+hop),1.0,.5)+.5*(vnoise(p*V(.6,2.5,2.5))-.5))
    sad=lambda p:rbox(p-O,(-.6,0,13.4),(2.7,3.1,.9),.5)
    coat=lambda p:smin(smin(capsule(p-O,(-.8,0,14.4),(.8,0,19.6),2.1,1.7),np.minimum(capsule(p-O,(-.2,2.6,14.2),(1.9,3.3,10.4),1.15,.85),capsule(p-O,(-.2,-2.6,14.2),(1.9,-3.3,10.4),1.15,.85)),.6),np.minimum(capsule(p-O,(.8,1.8,18.9),(4.8,1.2,16.8),.85,.6),capsule(p-O,(.8,-1.8,18.9),(4.8,-1.2,16.8),.85,.6)),.5)
    boot=lambda p:np.minimum(capsule(p-O,(1.9,3.35,10.2),(3.0,3.4,8.2),.85),capsule(p-O,(1.9,-3.35,10.2),(3.0,-3.4,8.2),.85)); face=lambda p:np.minimum(np.linalg.norm(p-O-V(1.5,0,22.4),axis=1)-1.55,np.minimum(np.linalg.norm(p-O-V(5.0,1.2,16.7),axis=1)-.62,np.linalg.norm(p-O-V(5.0,-1.2,16.7),axis=1)-.62)); hat=lambda p:np.minimum(np.maximum(ell(p-O,(1.4,0,23.4),(1.75,1.75,3.0)),-(p[:,2]-hop-23.2)),np.hypot(np.hypot(p[:,0]-1.4,p[:,1])-1.6,p[:,2]-hop-23.3)-.55)
    def leg(p):
        m=np.full(len(p),99.,F)
        for a,b,r1,r2 in G: m=np.minimum(m,capsule(p,a,b,r1,r2))
        return m
    fs=[horse,mane,sad,coat,boot,face,hat,leg]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.75
    def bump(p): i=pick(fs,p); return np.where(i==1,.4*(fbm(p*V(1,3,3),3)-.5),.10*(fbm(p*1.4,3)-.5)+np.where(i==3,.25*(vnoise(p*V(.9,.9,.4))-.5),0))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*.6,4); hz=(p[:,2]-hop); T=[(.45,.23,.11),(.08,.055,.05),(.62,.10,.07),(.08,.27,.52),(.13,.09,.07),(.72,.48,.33),(.93,.90,.80),(.40,.20,.10)]; a=np.stack([V(*t) for t in T])[i]; a=np.where(((i==3)&((np.abs(hz-15.6)<.35)|(np.abs(np.abs(p[:,1])-.28)<.18)&(p[:,0]>1)))[:,None],W((.95,.72,.22)),a); a=np.where(((i==2)&(np.abs(np.abs(p[:,1])-2.7)<.3))[:,None],W((.95,.72,.22)),a); a=np.where(((i==7)&(p[:,2]<2.4))[:,None],W((.10,.07,.06)),a); a=np.where(((i==6)&(hz<24.0))[:,None],W((.20,.12,.08)),a); a=np.where(((i==6)&(np.abs(hz-24.9)<.22))[:,None],W((.10,.35,.38)),a); return a*(1+.4*(f-.5))[:,None],np.where(i==0,.22,.06),18,0*a
    return render(D,mat,300,280,34.,se=.62,off=(-.2,8.6),bump=bump,relax=.85,**SKY)
def flames(n=10):
    T=1.1; o=[]
    for i in range(n): t=i/n*T; k=i/n; a=flame(170,227,seed=4,t=t); b=flame(170,227,seed=4,t=t-T); m=a*(1-k)+b*k; al=np.clip(m.max(-1,keepdims=True)*1.02,0,1); o.append(np.concatenate([np.where(al>.003,m/np.maximum(al,1e-3),0),al**.85],-1))
    return o
JOBS={"hearth":lambda:fire(""),"glow":lambda:fire("glow"),"rocket":rocket,"rocketsh":lambda:rocket("s"),"steam":steam,"bricksh":lambda:brick(0,"s"),**{f"brick{i}":(lambda i=i:brick(i)) for i in range(3)},**{f"snow{i}":(lambda i=i:snow(i)) for i in range(2)},**{f"rock{i}":(lambda i=i:stone(i)) for i in range(3)},**{f"planet{i}":(lambda i=i:planet(i)) for i in range(3)},"drum":drum,"spruce0":lambda:conifer(3),"spruce1":lambda:conifer(11),"spruceS0":lambda:conifer(5,1),"spruceS1":lambda:conifer(17,1),"larch0":lambda:conifer(7,0,1),"larch1":lambda:conifer(23,0,1),"apple":appletree,"wagon":lambda:wagon("w"),"loco":lambda:wagon("loco"),"paddle":paddle,"cap":takiya,**{f"ram{i}":(lambda i=i:ram(i/4)) for i in range(4)},**{f"rider{i}":(lambda i=i:rider(i/4)) for i in range(4)}}
if __name__=="__main__":
    OUT=sys.argv[1]
    for n in sys.argv[2:]:
        if n=="flames":
            for i,a in enumerate(flames()): img(a).save(f"{OUT}/flame{i}.png")
            continue
        a=JOBS[n](); (img(a).resize((330,295),Image.BICUBIC) if n=="glow" else img(a)).save(f"{OUT}/{n}.png"); print(n,flush=True)
