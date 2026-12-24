"""things of the trial page: New Year, bazaar, Aral, arcades. usage: trialart.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
from things import W,mixc,pick,SKY,conifer
R2=lambda p:np.hypot(p[:,0],p[:,1])
def ang(p): return np.arctan2(p[:,1],p[:,0])
def capsm(p,S):
    m=np.full(len(p),99.,F)
    for a,b,r in S: m=np.minimum(m,capsule(p,a,b,r))
    return m
def fir():
    """a New Year spruce: balls, garlands, a star"""
    H=30.; k=8; tw=np.random.RandomState(5).uniform(0,6,k); g=np.random.RandomState(9)
    def prof(z): j=np.clip((z-3)/(H-3)*k,0,k-.01); f=j-np.floor(j); w=10.2*(1-np.floor(j)/(k+.4))**.9; return w*(1-f*.42)
    def crown(p):
        z=p[:,2]; r=R2(p); a=ang(p); j=np.clip((z-3)/(H-3)*k,0,k-.01); t=tw[np.floor(j).astype(int)]; lob=.5+.5*np.cos(a*9+t); return np.maximum((r-prof(z)*(.80+.20*lob))*.42,np.maximum(3-z,z-H))+.3*(vnoise(p*1.4)-.5)
    B_=[]
    for i in range(34): z=g.uniform(4,26); a=g.uniform(0,2*np.pi); r=float(prof(np.array([z]))[0])*.93; B_.append((V(r*np.cos(a),r*np.sin(a),z-.5),g.uniform(.75,1.15),g.randint(4)))
    def balls(p):
        m=np.full(len(p),99.,F); c=np.zeros(len(p),int)
        for q,r,k_ in B_: d=np.linalg.norm(p-q,axis=1)-r; u=d<m; m[u]=d[u]; c[u]=k_
        return m,c
    def gar(p): a=ang(p); z=p[:,2]; t=(z-(a/(2*np.pi))*3.6)%3.6; return np.maximum(np.hypot(np.minimum(t,3.6-t),R2(p)-prof(z)*.97)-.36,np.maximum(4-z,z-26))*.5
    def star(p): q=p-V(0,0,H+1.4); a=np.arctan2(q[:,0],q[:,2]); r=np.hypot(q[:,0],q[:,2]); s=np.abs(((a/(2*np.pi)*5+.5)%1)-.5)*2; return np.maximum(r-(1.2+1.9*(1-s)**1.3),np.abs(q[:,1])-.55)*.6
    trunk=lambda p:np.maximum(R2(p)-1.3,np.maximum(-p[:,2],p[:,2]-6)); fs=[crown,lambda p:balls(p)[0],gar,star,trunk]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def bump(p): i=pick(fs,p); return np.where(i==0,.5*(fbm(p*V(2.4,2.4,1.1),4)-.5)+.25*(vnoise(p*6)-.5),np.where(i==2,.12*np.sin(ang(p)*90),0))
    def mat(p,N,ao):
        i=pick(fs,p); f=fbm(p*1.6,4); a=mixc(W((.16,.42,.22)),W((.52,.86,.38)),ss(.25,.85,f*.6+.45*ao+.12*N[:,2])); s=ss(.40,.65,N[:,2]+1.1*(fbm(p*.7+3,3)-.5)); a=mixc(a,W((.95,.98,1)),s*.75*(i==0)); C=np.stack([V(.80,.08,.07),V(.95,.66,.12),V(.10,.42,.75),V(.85,.88,.95)])[balls(p)[1]]; a=np.where((i==1)[:,None],C,a); a=np.where((i==2)[:,None],W((.96,.74,.25)),a); a=np.where((i==3)[:,None],W((1,.80,.22)),a); a=np.where((i==4)[:,None],W((.26,.16,.10)),a); em=np.where((i==3)[:,None],W((.5,.36,.08)),np.where(((i==2)&(vnoise(p*1.7)>.62))[:,None],W((.7,.45,.12)),0*a)); return a,np.where(i==1,.95,np.where(i==2,.5,.06)),np.where(i==1,60,20),em
    return render(D,mat,250,330,25.,se=.66,off=(0,11.6),bump=bump,relax=.8,sky=(.74,.80,.86),ground=(.46,.50,.46))
def snowman():
    O=[(0,0,3.9,4.7),(0,0,10.0,3.5),(0,0,15.0,2.6)]; body=lambda p:smin(smin(np.linalg.norm(p-V(0,0,3.9),axis=1)-4.7,np.linalg.norm(p-V(0,0,10),axis=1)-3.5,.5),np.linalg.norm(p-V(0,0,15),axis=1)-2.65,.4)+.35*(vnoise(p*.6)-.5)
    nose=lambda p:capsule(p,(0,2.4,15),(.3,5.6,14.7),.52,.12); coal=lambda p:np.minimum.reduce([np.linalg.norm(p-V(*c),axis=1)-.42 for c in ((-.95,2.35,15.9),(.95,2.35,15.9),(0,3.4,11.2),(0,3.6,9.4))]); hat=lambda p:np.minimum(np.maximum(ell(p,(0,0,16.9),(2.75,2.75,3.6)),17.0-p[:,2]),np.hypot(R2(p)-2.5,p[:,2]-17.1)-.62); arm=lambda p:capsm(p,[(V(-3,0,10.6),V(-7.6,.8,13.4),.30),(V(-6.2,.6,12.6),V(-7.4,.6,11.8),.2),(V(3,0,10.6),V(7.6,.8,12.6),.30),(V(6.2,.6,12.1),V(7.6,.6,13.8),.2)]); scarf=lambda p:np.minimum(np.hypot(R2(p)-2.75,(p[:,2]-12.75))-.75,rbox(p,(1.7,2.9,10.6),(.75,.45,1.9),.3))
    fs=[body,nose,coal,hat,arm,scarf]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.85
    def bump(p): i=pick(fs,p); return np.where(i==0,.14*(fbm(p*1.6,4)-.5),np.where((i==3)|(i==5),.16*np.sin(p[:,2]*7+3*np.sin(ang(p)*12)),.1*(vnoise(p*3)-.5)))
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*.8,3); T=np.stack([V(.96,.98,1.0),V(.92,.42,.08),V(.05,.05,.06),V(.72,.10,.08),V(.33,.21,.13),V(.08,.45,.48)])[i]; T=np.where(((i==3)&(np.abs(p[:,2]-18.6)<.4))[:,None],W((.95,.80,.45)),T); T=np.where(((i==5)&(((ang(p)*4)%2)<.7))[:,None],W((.95,.86,.62)),T); return T*(1+.12*(f-.5))[:,None],.08,18,0*T
    return render(D,mat,190,230,18.,se=.66,off=(0,7.0),bump=bump,relax=.85,sky=(.54,.60,.74),ground=(.46,.54,.66))
def gift(k):
    b=(5.4,4.8,3.8); C=V(0,0,3.8); col=[(.74,.08,.06),(.05,.42,.62),(.88,.60,.10),(.42,.10,.58)][k]; rib=[(.97,.80,.32),(.96,.95,.90),(.72,.08,.07),(1.,.86,.36)][k]; R=rotz(.22); T=lambda p:(p-C)@R
    box=lambda p:rbox(T(p),(0,0,0),b,.35)+.10*(vnoise(p*.5)-.5); lid=lambda p:rbox(T(p),(0,0,3.0),(5.75,5.15,.95),.3); rb=lambda p:np.minimum(rbox(T(p),(0,0,.12),(1.0,5.3,4.05),.15),rbox(T(p),(0,0,.12),(5.9,1.0,4.05),.15))
    def bow(p):
        q=T(p)-V(0,0,4.6); m=np.full(len(p),99.,F)
        for a in (.5,-.5,np.pi+.5,np.pi-.5): u=q@rotz(a); e=np.hypot(np.hypot((u[:,0]-1.9)/1.6,(u[:,2]-.8)/.95)-1,0)*1.0; m=np.minimum(m,np.maximum(np.abs(e)*.95-.16,np.abs(u[:,1])-.62))
        return np.minimum(m,np.linalg.norm(q-V(0,0,.5),axis=1)-.72)*.75
    fs=[box,lid,rb,bow]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.85
    def mat(p,N,ao): i=pick(fs,p); q=T(p); f=fbm(p*1.5,3); a=np.where(((i==2)|(i==3))[:,None],W(rib),W(col)); s=np.where(np.abs(N@V(0,0,1))>.6,np.minimum(np.abs(((q[:,0])%2.6)-1.3),np.abs(((q[:,1])%2.6)-1.3)),9); u=((q[:,0]+q[:,1]*.5+q[:,2]*.9)%2.8); d=(np.hypot(((q[:,0]+1.3)%2.6)-1.3,((np.where(np.abs((N@R)[:,2])>.6,q[:,1],q[:,2])+1.3)%2.6)-1.3)<.42)&(i<2); a=np.where(d[:,None],W(rib),a); return a*(1+.22*(f-.5))[:,None],np.where(i>1,.6,.30),30,0*a
    return render(D,mat,150,150,18.,off=(0,3.0),relax=.85,**SKY)
def jug(k):
    H=[13.5,12.0][k]; z=lambda p:np.clip(p[:,2]/H,0,1); prof=lambda t:np.interp(t,[0,.08,.38,.62,.76,.86,1],[2.6,3.0,5.1,4.1,2.1,1.9,2.9]) if k==0 else np.interp(t,[0,.08,.45,.72,.85,1],[3.0,3.4,5.6,4.6,3.2,3.7])
    out=lambda p:np.maximum((R2(p)-prof(z(p)))*.75,np.maximum(-p[:,2],p[:,2]-H)); inn=lambda p:np.maximum((R2(p)-prof(z(p))+.55)*.75,(H*.72-p[:,2])); pot=lambda p:np.maximum(out(p),-inn(p)); hs=[np.array([[np.cos(t)*2.0+3.6,0,np.sin(t)*2.6+H*.70] for t in np.linspace(1.75,-1.45,9)],F)]; han=lambda p:capsm(p,[(a,b,.48) for a,b in zip(hs[0][:-1],hs[0][1:])]) if k==0 else np.full(len(p),9.,F)
    fs=[pot,han]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def bump(p): return .07*np.sin(p[:,2]*5.5+.4*np.sin(ang(p)*2))+.10*(fbm(p*1.2,4)-.5)
    def mat(p,N,ao):
        f=fbm(p*.6,4); a=mixc(W((.62,.31,.16)),W((.80,.47,.27)),ss(.3,.7,f)); t=z(p); an=ang(p); zz=np.abs(((an/(2*np.pi)*14)%1)*2-1); on=ss(.07,.045,np.abs(t-.50-.05*(zz*2-1)))+ss(.018,.010,np.abs(t-.60))+ss(.018,.010,np.abs(t-.39)); a=mixc(a,W((.95,.88,.72)) if k==0 else W((.10,.36,.40)),np.clip(on,0,1)*.9*(1-.5*ss(.5,.7,f))); g=ss(.80,.86,t+.05*(f-.5)); a=mixc(a,W((.10,.42,.44)) if k==0 else W((.86,.62,.22)),g); ins=(R2(p)<prof(t)-.3); a=a*np.where(ins,.35,1)[:,None]; return a,.16+.5*g,30,0*a
    return render(D,mat,150,170,16.,se=.72,off=(.4,4.8),bump=bump,relax=.8,**SKY)
def mill():
    """a millstone, right from above and lit evenly, because the picture turns"""
    r=R2; D=lambda p:np.minimum(np.maximum(np.maximum(r(p)-15,np.abs(p[:,2])-1.6),2.4-r(p)),np.maximum(np.abs(r(p)-15)-.7,np.abs(p[:,2])-1.3))*.9
    def gro(p): a=ang(p); q=r(p); s=(a/(2*np.pi)*10)%1; x=q*np.cos((s-.0)*2*np.pi/10); y=q*np.sin(s*2*np.pi/10); return ss(.30,.10,np.abs(((y+.0)%1.9)-.95))*(q>3.4)*(q<14)
    def bump(p): return -.35*gro(p)+.30*(fbm(p*.9,5)-.5)
    def mat(p,N,ao): f=fbm(p*.4,4); a=mixc(W((.46,.43,.39)),W((.70,.66,.58)),ss(.3,.7,f)); a=a*(1-.45*gro(p))[:,None]*(1+.3*(vnoise(p*4)-.5))[:,None]; q=r(p); a=np.where((q>14.4)[:,None],mixc(W((.28,.27,.27)),W((.42,.22,.12)),ss(.45,.65,fbm(p*1.3,3))),a); return a,.10,12,0*a
    return render(D,mat,300,300,32.,se=.9999,sun=norm(V(-.05,-.05,1)),sunc=(.70,.66,.60),bump=bump,relax=.9,sky=(.42,.42,.46),ground=(.30,.28,.26))
def bell():
    wood=lambda p:np.minimum(capsm(p,[(V(-6,0,0),V(-5.2,0,16),.85),(V(6,0,0),V(5.2,0,16),.85),(V(-7,0,15.6),V(7,0,15.6),.8)]),capsm(p,[(V(-6,-3,0),V(-5.6,0,8),.55),(V(6,-3,0),V(5.6,0,8),.55)])); t=lambda p:np.clip((p[:,2]-5)/9,0,1); pr=lambda u:np.interp(u,[0,.1,.35,.75,.95,1],[4.4,3.7,2.9,2.3,1.5,.2]); br=lambda p:np.maximum(np.maximum((R2(p)-pr(t(p)))*.75,np.maximum(5-p[:,2],p[:,2]-14)),-np.maximum((R2(p)-pr(t(p))+.45)*.75,p[:,2]-12)); ton=lambda p:np.minimum(capsule(p,(0,0,12),(0,0,4.8),.25),np.linalg.norm(p-V(0,0,4.5),axis=1)-.95); ring=lambda p:capsule(p,(0,0,13.8),(0,0,15.4),.5)
    fs=[wood,br,ton,ring]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def bump(p): i=pick(fs,p); return np.where(i==0,.22*(fbm(p*V(2.5,2.5,.4),4)-.5),np.where(i==1,.10*ss(.25,.1,np.abs(t(p)-.18)*9)+.10*ss(.25,.1,np.abs(t(p)-.62)*9)+.05*(fbm(p,3)-.5),0))
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*.9,4); a=np.stack([V(.44,.29,.17),V(.80,.52,.16),V(.25,.22,.2),V(.3,.27,.25)])[i]; pa=ss(.50,.68,f+.3*(1-ao)); a=np.where((i==1)[:,None],mixc(a,W((.22,.48,.40)),pa*.45),a*(1+.6*(f-.5))[:,None]); return a,np.where(i==1,.75*(1-.6*pa),.08),np.where(i==1,40,12),0*a
    return render(D,mat,190,200,19.,se=.66,off=(0,5.8),bump=bump,relax=.8,**SKY)
def chain():
    """a stretch of an anchor chain, 8 units, the pieces join"""
    P=8.; def_=None
    def link(p,x0,flat):
        q=p-V(x0,0,2.2); x=np.maximum(np.abs(q[:,0])-1.25,0); y=q[:,1] if flat else q[:,2]; z=q[:,2] if flat else q[:,1]; return np.hypot(np.hypot(x,y)-1.05,z)-.42
    def ch(p): q=p.copy(); q[:,0]=(q[:,0]+P*8)%P; m=np.minimum.reduce([link(q,x,f) for x,f in ((0,1),(2,0),(4,1),(6,0),(8,1))]); return m
    D=lambda p:ch(p)*.85; bump=lambda p:.16*(fbm(p*1.5,4)-.5)
    def mat(p,N,ao): f=fbm(np.stack([np.sin(p[:,0]*2*np.pi/P)*1.3,np.cos(p[:,0]*2*np.pi/P)*1.3+p[:,1],p[:,2]],-1)*.9,4); a=mixc(W((.34,.34,.36)),W((.55,.27,.13)),ss(.40,.62,f)); return a,.30,20,0*a
    return render(D,mat,120,90,8.,off=(0,1.2),bump=bump,relax=.8,**SKY)
def bollard():
    f0=lambda p:np.minimum(np.maximum(R2(p)-1.9+.05*p[:,2],np.maximum(-p[:,2],p[:,2]-6.5)),np.minimum(np.maximum(R2(p)-2.7,np.abs(p[:,2]-6.8)-.8)-.2,np.maximum(R2(p)-3.1,np.abs(p[:,2]-.5)-.5)-.15)); D=lambda p:f0(p)*.85
    def mat(p,N,ao): f=fbm(p*.9,4); a=mixc(W((.40,.40,.43)),W((.55,.26,.12)),ss(.40,.60,f)); return a,.3,20,0*a
    return render(D,mat,90,100,8.,off=(0,1.9),bump=lambda p:.15*(fbm(p*1.5,4)-.5),relax=.85,**SKY)
def anchor():
    R=rotx(-.95)@rotz(.35); C=V(0,0,3.2); T=lambda p:(p-C)@R; arc=[V(np.cos(t)*7.5,-1.5+np.sin(t)*6.8,0) for t in np.linspace(np.pi+.25,2*np.pi-.25,11)]
    fs=[lambda p:capsm(T(p),[(V(0,9,0),V(0,-8.2,0),1.05),(V(-4.6,6.4,0),V(4.6,6.4,0),.8)]+[(a,b,1.15) for a,b in zip(arc[:-1],arc[1:])]),lambda p:np.minimum(rbox(T(p)@rotz(.6),(-7.9,2.0,0),(1.7,.5,1.6),.2),rbox(T(p)@rotz(-.6),(7.9,2.0,0),(1.7,.5,1.6),.2)),lambda p:np.hypot(np.hypot(T(p)[:,0],T(p)[:,1]-11)-1.7,T(p)[:,2])-.5]; D=lambda p:np.maximum(np.minimum.reduce([f(p) for f in fs]),-p[:,2]-.1)*.8
    def mat(p,N,ao): f=fbm(p*.7,5); a=mixc(W((.30,.25,.24)),W((.62,.30,.14)),ss(.34,.60,f)); a=mixc(a,W((.86,.74,.55)),ss(2.2,.2,p[:,2])*.6); return a,.18,16,0*a
    return render(D,mat,210,190,23.,se=.74,off=(0,4.0),bump=lambda p:.28*(fbm(p*1.3,4)-.5),relax=.8,**SKY)
def ship():
    """a fishing boat left on the dry bed of the sea"""
    L=26.; wid=lambda x:6.2*np.clip(1-np.abs((x+2)/(L+2.5))**2.6,0,1); keel=lambda x:.6+5*np.clip((np.abs(x)-15)/12,0,1)**2; deck=lambda x:9.5+3.8*np.clip((x-4)/22,0,1)**1.7
    def hull(p): x,y,z=p.T; h=np.clip((z-keel(x))/(deck(x)-keel(x)+.01),0,1); w=wid(x)*(.35+.65*h**.55); return np.maximum(np.maximum((np.abs(y)-w)*.62,(z-deck(x))*.8),np.maximum((keel(x)-z)*.7,np.abs(x+0)-L))
    hol=lambda p:np.maximum(hull(p-V(0,0,2.0))+.7,-(p[:,2]-6)); cab=lambda p:np.minimum(rbox(p,(-9,0,13.8),(6.4,3.6,4.4),.3),rbox(p,(-9,0,18.4),(7.2,4.2,.35),.2)); mast=lambda p:np.minimum(capsule(p,(6,0,9),(6,0,30),.55,.35),np.minimum(capsule(p,(6,0,27),(-2,0,18.5),.16),capsule(p,(6,0,29),(24,0,13.5),.16))); chim=lambda p:np.maximum(np.hypot(p[:,0]+13,p[:,1])-1.4,np.abs(p[:,2]-21)-3.2)
    fs=[lambda p:np.maximum(hull(p),-hol(p)),cab,mast,chim]; Rr=rotx(-.16)@rotz(.18); T=lambda p:p@Rr; D=lambda p:np.maximum(np.minimum.reduce([f(T(p)) for f in fs]),-p[:,2])*.75
    pl=lambda q:ss(.16,.04,np.abs((q[:,2]%1.7)-.85)); win=lambda q:(np.abs(((q[:,0]+9)%3.2)-1.6)<.95)&(np.abs(q[:,2]-14.8)<1.1)&(np.abs(q[:,1])>3.4)
    def bump(p): q=T(p); i=pick(fs,q); return np.where(i==0,-.16*pl(q),0)+np.where((i==1)&win(q),-.3,0)+.22*(fbm(p*1.0,5)-.5)
    def mat(p,N,ao):
        q=T(p); i=pick(fs,q); f=fbm(p*.42,5); st=fbm(np.stack([q[:,0]*.9,q[:,1]*.1,q[:,2]*.12],-1)+4,4); paint=np.where((q[:,2]>deck(q[:,0])-2.0)[:,None],W((.82,.80,.72)),np.where((q[:,2]>4.6)[:,None],W((.10,.34,.44)),W((.50,.15,.10)))); a=np.where((i==0)[:,None],paint,np.stack([V(0,0,0),V(.80,.78,.70),V(.36,.24,.16),V(.62,.20,.12)])[i]); ru=ss(.46,.60,f*.55+st*.5); a=mixc(a,W((.42,.20,.10)),ru*.9); a=np.where(((i==1)&win(q))[:,None],W((.05,.06,.07)),a); a=mixc(a,W((.86,.74,.55)),ss(2.6,.2,p[:,2]+2*(f-.5))*.75); return a,.12,14,0*a
    return render(D,mat,420,280,58.,se=.55,off=(0,11.0),bump=bump,relax=.8,sky=(.86,.82,.76),ground=(.70,.58,.46),sunc=(1.25,1.12,.95))
def kazan():
    """a cauldron dug into the ground for көкпар, seen from above; the inside is dark"""
    r=R2; out=lambda p:np.maximum(ell(p,(0,0,1.8),(9.4,9.4,9.0)),p[:,2]-1.8); inn=lambda p:ell(p,(0,0,1.9),(8.4,8.4,8.0)); rim=lambda p:np.hypot(r(p)-9.0,p[:,2]-1.8)-.75; ear=lambda p:np.minimum(np.hypot(np.hypot(p[:,0]-10.4,p[:,1])-1.7,p[:,2]-1.8)-.5,np.hypot(np.hypot(p[:,0]+10.4,p[:,1])-1.7,p[:,2]-1.8)-.5); mound=lambda p:np.maximum(np.maximum(r(p)-12.6+.6*(vnoise(p*.6)-.5),p[:,2]-1.1*ss(13,9.5,r(p))),-p[:,2]-.3)
    fs=[lambda p:np.maximum(np.minimum(out(p),mound(p)),-inn(p)),rim,ear]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*.8,4); q=r(p); ea=(i==0)&(q>9.6); a=mixc(W((.16,.15,.15)),W((.36,.20,.12)),ss(.48,.66,f)); a=np.where(ea[:,None],W((.60,.42,.26))*(.6+.8*f)[:,None],a); a=a*np.where((i==0)&~ea,ss(-6,2,p[:,2])*.75+.10,1)[:,None]; return a,np.where(ea,.03,.35),18,0*a
    return render(D,mat,300,270,29.,off=(0,.6),bump=lambda p:.16*(fbm(p*1.4,4)-.5),relax=.75,**SKY)
def serke(i):
    """серке for the game: a stuffed leather bag with short legs, a sewn seam and a strap"""
    R=rotz(i*np.pi/12); C=V(0,0,4.1); T=lambda p:(p-C)@R; body=lambda p:smin(smin(ell(T(p),(-3.4,0,0),(5.0,4.2,3.9)),ell(T(p),(3.4,0,0),(5.0,4.2,3.9)),2.2),ell(T(p),(0,0,.1),(6,3.8,3.6)),1.)+.3*(vnoise(p*.55)-.5); legs=lambda p:capsm(T(p),[(V(sx*5.6,sy*2.6,-1.2),V(sx*8.0,sy*4.6,-2.3),1.0) for sx in(-1,1) for sy in(-1,1)]); strap=lambda p:np.maximum(np.abs(T(p)[:,0])-.85,np.abs(body(p)-.18)-.22); fs=[body,legs,strap]; D=lambda p:np.maximum(np.minimum.reduce([f(p) for f in fs]),-p[:,2])*.8
    seam=lambda p:np.abs(T(p)[:,1]+.35*np.sin(T(p)[:,0]*.7))
    def bump(p): i_=pick(fs,p); q=T(p); return np.where(i_==0,-.22*ss(.24,.05,seam(p))*(q[:,2]>0)+.16*ss(.18,.05,np.abs((q[:,0]%1.1)-.55))*ss(.75,.55,seam(p))*(q[:,2]>0),0)+.22*(fbm(p*1.1,5)-.5)
    def mat(p,N,ao): i_=pick(fs,p); q=T(p); f=fbm(p*.7,4); a=mixc(W((.36,.19,.09)),W((.66,.41,.21)),ss(.25,.75,f*.7+.3*ao)); a=np.where((i_==1)[:,None],a*.75,a); a=np.where((i_==2)[:,None],W((.72,.12,.08))*(1+.3*(f-.5))[:,None],a); th=(i_==0)*(q[:,2]>0)*ss(.18,.05,np.abs((q[:,0]%1.1)-.55))*ss(.75,.55,seam(p)); a=mixc(a,W((.93,.82,.58)),th); return a,.22,16,0*a
    return render(D,mat,170,160,23.,off=(0,2.2),bump=bump,relax=.8,**SKY)
def rail(v):
    """a stretch of a log fence, 12 units: 0 along the far and near edges, 1 along the sides"""
    P=12.
    def T(p): return p if not v else p[:,[1,0,2]]*V(1,-1,1)
    def logs(p): q=T(p); x=(q[:,0]+P*8)%P-P/2; w=.18*np.sin((q[:,0])*2*np.pi/P)*1.0; return np.minimum(np.hypot(q[:,1]+w,q[:,2]-1.7)-1.05,np.hypot(q[:,1]-w,q[:,2]-4.6)-.95)
    def post(p): q=T(p); x=(q[:,0]+P*8+P/2)%P-P/2; return np.maximum(np.hypot(x,q[:,1]*.9)-1.35,np.abs(p[:,2]-3.2)-3.4)-.12
    fs=[logs,post]; D=lambda p:np.minimum(logs(p),post(p))*.8; per=lambda q:np.stack([np.sin(q[:,0]*2*np.pi/P)*.9,np.cos(q[:,0]*2*np.pi/P)*.9+q[:,1]*2.6,q[:,2]*2.6],-1)
    bump=lambda p:.26*(fbm(per(T(p)),4)-.5)
    def mat(p,N,ao): i=pick(fs,p); f=fbm(per(T(p))*.8,4); a=mixc(W((.40,.26,.15)),W((.74,.54,.34)),ss(.3,.72,f)); top=(i==1)&(p[:,2]>6.2); a=np.where(top[:,None],W((.86,.68,.45))*(.8+.4*f)[:,None],a*(1-.18*(i==1))[:,None]); return a,.05,10,0*a
    return render(D,mat,132,110,12.,off=(0,2.4),bump=bump,relax=.8,**SKY) if not v else render(D,mat,90,132,12.*90/132,off=(0,1.9),bump=bump,relax=.8,**SKY)
def ata(i):
    """ата dances the қара жорға: eight frames"""
    q=i/8*2*np.pi; S=np.sin(q); hop=abs(np.cos(q))*.9; sw=1.0*S; tilt=.10*S; O=V(sw,0,hop); X=lambda p:(p-O-V(0,0,8))@np.array([[np.cos(tilt),0,np.sin(tilt)],[0,1,0],[-np.sin(tilt),0,np.cos(tilt)]],F).T+V(0,0,8)
    up=lambda k:.55+.75*k*S            # one hand goes up while the other goes down
    def armp(k): a=up(k); sh=V(k*2.9,.2,13.1+.35*k*S); el_=sh+V(k*3.0*np.cos(a*.6-.3),.5,3.0*np.sin(a*.6-.3)); ha=el_+V(k*2.4*np.cos(a+.55),.9,2.9*np.sin(a+.55)); return sh,el_,ha
    A=[armp(-1),armp(1)]
    robe=lambda p:smin(np.maximum(capsule(X(p),(0,0,4.6),(0,.1,12.6),4.5,2.75),3.0-X(p)[:,2]+.25*np.sin(ang(X(p))*7)),ell(X(p),(0,.1,11.6),(3.4,2.5,3.0)),.8)
    sl=lambda p:np.minimum.reduce([smin(capsule(X(p),a,b,1.15,1.05),capsule(X(p),b,c,1.05,1.30),.3) for a,b,c in A])
    hands=lambda p:np.minimum.reduce([np.linalg.norm(X(p)-(c+(c-b)/np.linalg.norm(c-b)*1.1),axis=1)-.85 for a,b,c in A])
    belt=lambda p:np.maximum(R2(X(p)*V(1,1.12,1))-3.75,np.abs(X(p)[:,2]-9.0)-.55)
    boots=lambda p:np.minimum.reduce([smin(capsule(p,(k*1.7+sw*.6,0,4),(k*2.0+(.5*k*(1+k*S)),.3,1.1+max(0,k*S)*1.5),1.15,1.0),capsule(p,(k*2.0+.5*k*(1+k*S),.3,.9+max(0,k*S)*1.5),(k*2.3+.5*k*(1+k*S),2.5,.9+max(0,k*S)*1.5),.95,.7),.4) for k in (-1,1)])
    H=V(.3*S,.5,16.6); head=lambda p:smin(ell(X(p)-H,(0,0,0),(2.05,1.95,2.3)),np.linalg.norm(X(p)-H-V(0,1.95,-.1),axis=1)-.55,.35)
    beard=lambda p:np.minimum.reduce([ell(X(p)-H,(0,1.25,-2.3),(1.6,1.2,2.4))+.35*(vnoise(p*V(3.2,3.2,1.1))-.5),ell(X(p)-H,(.75,2.05,-.75),(.95,.42,.38)),ell(X(p)-H,(-.75,2.05,-.75),(.95,.42,.38))])
    brow=lambda p:np.minimum(ell(X(p)-H,(.85,1.72,.75),(.62,.32,.22)),ell(X(p)-H,(-.85,1.72,.75),(.62,.32,.22))); eye=lambda p:np.minimum(np.linalg.norm(X(p)-H-V(.8,1.72,.28),axis=1)-.27,np.linalg.norm(X(p)-H-V(-.8,1.72,.28),axis=1)-.27)
    hat=lambda p:np.minimum(np.maximum(ell(X(p)-H,(0,-.1,1.7),(2.2,2.15,3.9)),1.7-(X(p)-H)[:,2]),np.maximum(ell(X(p)-H,(0,-.1,1.9),(2.6,2.4,.95)),1.45-(X(p)-H)[:,2]))
    fs=[robe,sl,hands,belt,boots,head,beard,brow,eye,hat]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.72
    def bump(p): i=pick(fs,p); u=X(p); return np.where(i==0,.22*np.sin(ang(u)*7+1)*ss(10,4,u[:,2])+.10*(fbm(p*1.6,3)-.5),np.where((i==6)|(i==7),.30*(vnoise(p*V(4,4,1.2))-.5),.09*(fbm(p*1.5,3)-.5)))
    def mat(p,N,ao):
        i=pick(fs,p); u=X(p); f=fbm(p*1.2,3); T=np.stack([V(.07,.30,.36),V(.07,.30,.36),V(.78,.53,.37),V(.86,.62,.18),V(.30,.13,.07),V(.80,.54,.38),V(.95,.95,.93),V(.93,.93,.92),V(.06,.04,.03),V(.96,.94,.87)])[i]
        x=np.abs(u[:,0]); fr=(i==0)&(N[:,1]>0); T=np.where((fr&(x<.95))[:,None],W((.95,.92,.84)),T); T=np.where((fr&(x>.95)&(x<1.55))[:,None]|((i==0)&(u[:,2]<4.4)&(u[:,2]>3.6))[:,None],W((.93,.68,.20)),T)
        zz=np.abs(((ang(u)/(2*np.pi)*16)%1)*2-1); T=np.where(((i==0)&(np.abs(u[:,2]-5.4-.7*zz)<.22)&~(fr&(x<1.55)))[:,None],W((.95,.74,.28)),T)
        cu=np.minimum.reduce([np.linalg.norm(u-c,axis=1) for a,b,c in A]); T=np.where(((i==1)&(cu<1.45))[:,None],W((.93,.68,.20)),T); h=u-H; T=np.where(((i==9)&((h[:,2]<2.4)|(np.abs(np.abs(((ang(h)/(2*np.pi)*4)%1)-.5)-.0)<.035)|(np.abs(h[:,2]-3.3-.5*np.abs(((ang(h)/(2*np.pi)*8)%1)*2-1))<.16)))[:,None],W((.10,.08,.09)),T)
        T=np.where(((i==5)&(np.hypot(np.abs(h[:,0])-1.15,h[:,2]+.45)<.55))[:,None],W((.86,.44,.32)),T); return T*(1+.22*(f-.5))[:,None],np.where((i==3),.5,.08),18,0*T
    return render(D,mat,200,216,21.,se=.42,off=(0,9.8),bump=bump,relax=.8,sun=norm(V(-.50,.55,.62)),sky=(.56,.56,.60),ground=(.34,.30,.26))
def petal(k):
    c=[(.86,.10,.07),(.97,.62,.10),(.93,.30,.10)][k]; D=lambda p:(np.maximum(ell(p,(0,0,0),(1.5,2.4,1.0)),-ell(p,(0,0,.75),(1.55,2.7,1.0))))*.7
    def mat(p,N,ao): t=ss(-2.2,2.2,p[:,1]); a=mixc(W(c),W((.98,.80,.30)) if k!=1 else W((1,.93,.6)),ss(.6,1,t)*.8); a=a*(1-.35*ss(.12,.02,np.abs(p[:,0])))[:,None]; return a*(1+.3*(vnoise(p*V(6,.8,1))-.5))[:,None],.25,20,.10*a
    return render(D,mat,64,64,5.6,se=.9,off=(0,0),relax=.8,**SKY)
def flake(k):
    def D(p):
        a=np.arctan2(p[:,1],p[:,0]); s=np.pi/3; b=np.abs((a+s/2)%s-s/2); r=R2(p); x=r*np.cos(b); y=r*np.sin(b); m=np.maximum(np.abs(y)-.17,np.abs(x-1.3)-1.4)
        for q,l in ((1.0,.75),(1.7,.62),(2.3,.35)) if k==0 else ((1.35,1.0),(2.2,.55)): d=np.abs((x-q)*.8-(y)*.6)-.13; m=np.minimum(m,np.maximum(d,y-l))
        return np.maximum(m,np.abs(p[:,2])-.18)*.7
    def mat(p,N,ao): a=np.tile(W((.80,.93,1.0)),(len(p),1)); return a,.9,30,.30*a
    return render(D,mat,72,72,6.4,se=.95,relax=.8,sky=(.6,.75,.95),ground=(.3,.5,.8))
def goldhorn():
    """a ram's horn ornament cast in gold, lying flat"""
    P=[]
    for m in (-1,1):
        t=np.linspace(0,1,12); B=lambda a,b,c,d,t:(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d
        for (a,b,c,d) in (((0,-1.2),(m*.4,4.6),(m*5.8,5.2),(m*5.6,1.2)),((m*5.6,1.2),(m*5.5,-1.5),(m*2.5,-1.5),(m*2.7,.8))): x=[B(V(*a),V(*b),V(*c),V(*d),u) for u in t]; P+= list(zip(x[:-1],x[1:]))
    P.append((V(0,-4.6),V(0,.6)))
    def D(p):
        m=np.full(len(p),99.,F)
        for a,b in P: q=p[:,:2]-a; e=b-a; h=np.clip(q@e/(e@e+1e-9),0,1); m=np.minimum(m,np.hypot(np.linalg.norm(q-h[:,None]*e,axis=1),p[:,2]*1.2)-.85)
        return m*.8
    def mat(p,N,ao): f=fbm(p*1.3,3); return mixc(W((.62,.36,.06)),W((1.0,.76,.24)),ss(.2,.7,f)),.95,26,W((.10,.06,.01))*np.ones((len(p),1),F)
    return render(D,mat,150,120,15.,se=.96,bump=lambda p:.10*(fbm(p*1.7,3)-.5),relax=.85,sky=(.62,.55,.42),ground=(.40,.26,.10))
JOBS={**{f"ata{i}":(lambda i=i:ata(i)) for i in range(8)},**{f"petal{i}":(lambda i=i:petal(i)) for i in range(3)},"flake0":lambda:flake(0),"flake1":lambda:flake(1),"goldhorn":goldhorn,"fir":fir,"snowman":snowman,**{f"gift{i}":(lambda i=i:gift(i)) for i in range(3)},"jug0":lambda:jug(0),"jug1":lambda:jug(1),"mill":mill,"bell":bell,"chain":chain,"bollard":bollard,"anchor":anchor,"ship":ship,"kazan":kazan,"rail0":lambda:rail(0),"rail1":lambda:rail(1),**{f"serke{i}":(lambda i=i:serke(i)) for i in range(12)}}
if __name__=="__main__":
    for n in sys.argv[2:]: a=JOBS[n](); img(a).save(f"{sys.argv[1]}/{n}.png"); print(n,flush=True)
