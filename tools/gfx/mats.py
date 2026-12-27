"""New materials for the asyks: not paint over bone but the whole thing made of something else. usage: mats.py big OUT [names] | part i/n OUT names | join OUT name"""
import sys, os, numpy as np
os.environ.setdefault("OMP_NUM_THREADS","1")
_a=sys.argv; sys.argv=["x"]; from march import *; import atlas as T; sys.argv=_a
A=T.A; B=T.B; dist=T.dist
def _curl(m,n=60): return np.concatenate([T.bez((0,1.9),(m*.3,-2.6),(m*4.6,-3.6),(m*4.5,-.7),n),T.bez((m*4.5,-.7),(m*4.4,1.4),(m*2.1,1.5),(m*2.1,-.4),n)])
_h1=np.concatenate([_curl(-1),_curl(1),np.linspace((0,1.9),(0,3.6),24)]); HORN=np.concatenate([_h1+np.array([0,-3.6]),-_h1+np.array([0,3.6])])*1.02      # the ram's horn again, drawn finely enough for a thin line
sf=lambda d,w,s=.28: np.clip((w-d)/s+.5,0,1)
def face(q,N):                                            # flat coordinates on the four big sides, and how far they can be trusted
    ny,nz=N[:,1],N[:,2]; top=np.abs(nz)>np.abs(ny); return q[:,0],np.where(top,q[:,1]*np.sign(nz),q[:,2]*np.sign(ny)),np.abs(N[:,0])<.8,top
def cell3(p):                                             # distance to the nearest and the second nearest of scattered points
    i=np.floor(p).astype(np.int64); f=p-i; d1=np.full(len(p),9.,F); d2=d1.copy(); idn=np.zeros(len(p),F)
    for a in (-1,0,1):
        for b in (-1,0,1):
            for c in (-1,0,1):
                j=i+np.array([a,b,c]); o=np.stack([march_hash(j,k) for k in (0,1,2)],-1); d=np.linalg.norm(np.array([a,b,c],F)+o-f,axis=1); n=d<d1; d2=np.where(n,d1,np.minimum(d2,d)); idn=np.where(n,march_hash(j,5),idn); d1=np.where(n,d,d1)
    return d1,d2,idn
import march as M
def march_hash(j,k): return M._hash(j[:,0]+k*57,j[:,1]+k*131,j[:,2]+k*17)
ENV_UP=V(.62,.74,.86)
def chrome(N,f,tint,low=(.10,.08,.07)):                            # a cheap mirror: sky above, dark ground below, a bright window from the sun's side
    R=f-2*(N@f)[:,None]*N; h=R[:,2]; sky=ss(-.15,.75,h); e=V(*low)*(1-sky)[:,None]+ENV_UP*sky[:,None]; w=np.clip(R@SUN,0,1); e=e+(w**6*.75+w**40*1.6)[:,None]*V(1,.93,.80); band=ss(.10,.02,np.abs(h-.06)); e=e*(1-.55*band)[:,None]; return e*tint
FV=norm(V(0,-(1-.84**2)**.5,-.84))
class Mat: pass
def lava():
    def bump(q): d1,d2,_=cell3(q*.33+fbm(q*.5,2)[:,None]*.35); c=d2-d1; return -.75*sf(c,.10,.16)+.28*(fbm(q*1.4,3)-.5)+.10*(fbm(q*5,2)-.5)
    def mat(q,N,Nw,ao):
        d1,d2,i=cell3(q*.33+fbm(q*.5,2)[:,None]*.35); c=d2-d1; heat=.55+.9*(fbm(q*.28+4,2)-.3); glow=sf(c,.085,.13)*np.clip(heat,.25,1.3); core=sf(c,.035,.05)*np.clip(heat,.3,1.2); n=fbm(q*2.2,3)
        a=V(.105,.090,.092)*(1+.9*(n-.5)+.5*(i-.5))[:,None]; em=glow[:,None]*V(1.25,.26,.03)+core[:,None]*V(1.1,.95,.35)+ss(.34,.02,c)[:,None]*V(.20,.030,.0)*np.clip(heat,0,1)[:,None]; return a*(1-.7*glow)[:,None],.42,14,em
    return bump,mat
def silver():
    def orn(q,N): u,v,ok,top=face(q,N); h=np.where(ok,sf(dist(v,u,HORN),.52,.5),0); r=np.hypot(u,v*1.0); ring=np.where(ok,sf(np.abs(np.abs(u)-7.1),.30,.35),0); g=np.where(ok,np.maximum(sf(np.hypot(u-9.6,v),1.45,.3),sf(np.hypot(u+9.6,v),1.45,.3)),0); beads=np.where(ok,sf(np.abs(np.abs(u)-8.0),.32,.3)*(np.sin(v*5.2)>-.2),0); return h,ring,g*top,beads
    def bump(q,N): h,ring,g,b=orn(q,N); return .38*h+.42*ring+.55*g+.35*b+.05*(fbm(q*2.0,3)-.5)
    def mat(q,N,Nw,ao):
        h,ring,g,b=orn(q,N); raised=np.clip(h+ring+b,0,1); dark=np.clip((1-raised)*ss(.95,.45,ao)*.9+(1-raised)*.42+.35*(fbm(q*1.3,3)-.5),0,1)*(1-g); al=V(.93,.94,.97)*(1-.62*dark)[:,None]; refl=chrome(Nw,FV,al,(.36,.36,.38))*1.12*(.40+.60*np.clip(ao,0,1))[:,None]; red=V(.50,.035,.02); a=al*.26*(1-g)[:,None]+red*g[:,None]*.75; em=refl*(1-g)[:,None]*.86+g[:,None]*(chrome(Nw,FV,V(1,.8,.75))*.25+red*.25); return a,.55,60,em
    return bump,mat
def leopard():
    def spots(q,N):
        w=q+.5*(np.stack([vnoise(q*.6),vnoise(q*.6+9),vnoise(q*.6+31)],-1)-.5); d1,d2,i=cell3(w*.30); ring=sf(np.abs(d1-.33),.105,.10)*ss(.26,.36,vnoise(q*1.0+3)); inn=sf(d1,.27,.12); s1,_,k=cell3(w*.62+40); dots=sf(s1,.20,.10)*(k>.52)*(d1>.52); return np.maximum(ring,dots),inn,i
    def bump(q): return .10*(vnoise(q*V(1.5,5,5))-.5)+.05*(fbm(q*3,3)-.5)
    def mat(q,N,Nw,ao):
        r,i,_=spots(q,N); fur=vnoise(q*V(1.6,7,7)); base=V(.90,.885,.85)*(1-.22*ss(.35,.8,fbm(q*.16+2,2)))[:,None]*(1+.14*(fur-.5))[:,None]; belly=ss(.75,.2,ao); a=base*(1-.30*belly)[:,None]; a=a*(1-.34*i[:,None]*V(.55,.75,1.0)); k=np.clip(r*(.85+.3*(fur-.5)),0,1); a=a*(1-k[:,None])+V(.060,.052,.055)*k[:,None]; return a,.32,26,0*a
    return bump,mat
def dragon():
    def sc(q):                                            # scales run along the bone and lie over one another like tiles
        phi=np.arctan2(q[:,2],q[:,1])/np.pi*7.0; x=q[:,0]*.44; row=np.floor(x); best=np.full(len(q),-9.,F); e=np.zeros(len(q),F); idn=np.zeros(len(q),F)
        for k in (1,0,-1):
            r=row+k; s=phi+.5*(r%2); c=np.floor(s); du=(s-c-.5); dv=x-r-.10; d=np.hypot(du*1.0,np.where(dv>0,dv*.62,dv*1.2)); hgt=np.where(d<.60,1.0-.62*(dv+.4),-9); hgt=np.where(d<.60,hgt,-9); n=hgt>best; best=np.where(n,hgt,best); e=np.where(n,d,e); idn=np.where(n,M._hash(r.astype(np.int64),(c%14).astype(np.int64),np.zeros(len(q),np.int64)),idn)
        best=np.maximum(best,-.2); return best,e,idn
    def bump(q): h,e,_=sc(q); return .55*h-.35*ss(.50,.62,e)+.03*(fbm(q*4,2)-.5)
    def mat(q,N,Nw,ao):
        h,e,i=sc(q); edge=ss(.42,.56,e); g=V(.030,.33,.15)*(1-.0*i)[:,None]*(.65+.8*i)[:,None]; g=g*(1-ss(.1,.5,e)*.35)[:,None]+V(.10,.42,.05)*(ss(.7,1,i)*.35)[:,None]; gold=V(.95,.64,.17); a=g*(1-edge)[:,None]+gold*(edge*.55)[:,None]; em=chrome(Nw,FV,V(.35,.95,.55))*(.18*(1-edge))[:,None]*ao[:,None]+chrome(Nw,FV,gold)*(edge*.42)[:,None]*ao[:,None]; return a,.75,46,em
    return bump,mat
def amber():
    g=np.random.RandomState(3); bub=norm(g.randn(34,3))*(g.rand(34,1)**.5)*V(10,5.6,4.6); rr=.25+.45*g.rand(34)
    def bump(q): return .09*(fbm(q*.6,3)-.5)
    def mat(q,N,Nw,ao):
        d=2.6; inside=q-N*d+(FV@np.eye(3))*0; cloud=ss(.50,.74,fbm(inside*V(.22,.5,.5)+9,4)); L=np.clip(-(Nw@SUN)*.5+.5,0,1); up=np.clip(Nw[:,2]*.5+.5,0,1)
        a=V(.42,.115,.006)*(1-cloud)[:,None]+V(.70,.40,.10)*cloud[:,None]; a=a*(.75+.5*fbm(q*.3+3,2))[:,None]; glow=(.05+1.05*L**2.2)*(1-.5*cloud)+.10*up; em=glow[:,None]*V(1.05,.43,.035)
        m=np.zeros(len(q),F)
        for b,r in zip(bub,rr): e=np.linalg.norm((q-N*1.5)-b,axis=1); m=np.maximum(m,sf(np.abs(e-r),.07,.12)+.45*sf(e,r,.2))
        fl=sf(np.abs(vnoise(inside*V(.35,.9,.9)+20)-.5),.012,.03); em=em+m[:,None]*V(.42,.24,.05)+fl[:,None]*V(.30,.17,.03); fr=(1-np.clip(-(Nw@FV),0,1))**2.2; em=em+chrome(Nw,FV,V(1,.86,.66),(.02,.01,.0))*.26+fr[:,None]*V(.55,.20,.01)*.5; return a*.75,1.35,110,em
    return bump,mat
def ice():
    def bump(q): return .16*(fbm(q*.8,3)-.5)+.04*(fbm(q*3,2)-.5)
    def mat(q,N,Nw,ao):
        w=q-N*1.4+1.1*(fbm(q*.6,2)[:,None]-.5); d1,d2,i=cell3(w*.115+7); c=d2-d1; crack=sf(c,.012,.018)*ss(.30,.55,vnoise(q*.5+5)); veil=ss(.13,.0,c)*(.25+.75*i)*ss(.30,.6,vnoise(q*.4+5)); fro=ss(.50,.78,fbm(q*.42+3,4)); L=np.clip(-(Nw@SUN)*.5+.5,0,1); a=V(.16,.44,.62)*(1-fro)[:,None]+V(.80,.90,.97)*fro[:,None]*.8
        g=np.linalg.norm(((q*1.05)%2.6)-1.3-.8*(np.stack([M._hash(*(np.floor(q*1.05/2.6).astype(np.int64)+k).T) for k in (0,7,13)],-1)-.5),axis=1); bub=sf(g,.16,.10)*(1-fro)
        em=(.05+.62*L**2.0)[:,None]*V(.22,.72,.95)*(1-.4*fro)[:,None]+crack[:,None]*V(.50,.62,.68)+veil[:,None]*V(.10,.20,.25)+bub[:,None]*V(.25,.32,.36)+chrome(Nw,FV,V(.86,.95,1),(.03,.08,.12))*.34; fr=(1-np.clip(-(Nw@FV),0,1))**2.2; em=em+fr[:,None]*V(.30,.48,.56)*.8; return a*.7,1.4,100,em
    return bump,mat
def felt():
    def orn(q,N): u,v,ok,top=face(q,N); d=dist(v,u,HORN); h=np.where(ok,sf(d,1.05,.18),0); st=np.where(ok,sf(np.abs(d-1.42),.16,.16),0); band=np.maximum(sf(np.abs(np.abs(q[:,0])-10.9),1.25,.2),0); bst=sf(np.abs(np.abs(q[:,0])-9.3),.16,.16); return h,np.maximum(st,bst),band
    def bump(q,N): h,st,b=orn(q,N); return .34*np.maximum(h,b)+.36*st+.30*(fbm(q*2.4,4,.62)-.5)+.12*(vnoise(q*7)-.5)
    def mat(q,N,Nw,ao):
        h,st,b=orn(q,N); n=fbm(q*2.6+5,4,.65); k=np.maximum(h,b); w=V(.90,.86,.77)*(1+.30*(n-.5))[:,None]; r=V(.56,.055,.050)*(1+.45*(n-.5))[:,None]; a=w*(1-k)[:,None]+r*k[:,None]; a=a*(1-st)[:,None]+V(.12,.10,.16)*st[:,None]; fz=(1-np.clip(-(Nw@FV),0,1))**2; return a*(.55+.45*ao)[:,None],.02,6,a*fz[:,None]*.35
    return bump,mat
def china():
    def orn(q,N):
        u,v,ok,top=face(q,N); h=np.where(ok,sf(dist(v,u,HORN*1.0),.50,.22),0); r=np.hypot(u,v); dots=np.where(ok,sf(np.hypot(np.abs(u)-8.0,np.abs(np.abs(v)-2.6)),.62,.2),0); line=np.maximum(sf(np.abs(np.abs(q[:,0])-10.2),.20,.2),sf(np.abs(np.abs(q[:,0])-10.9),.12,.18)); gold=sf(np.abs(np.abs(q[:,0])-12.2),.75,.25); leaf=np.where(ok,sf(np.abs(np.hypot(np.abs(u)-5.4,v)-1.6),.16,.18)*(np.abs(u)>4.3),0); return np.clip(h+dots+line+leaf*.0,0,1),gold
    def bump(q,N): return .02*(fbm(q*.8,2)-.5)
    def mat(q,N,Nw,ao):
        b,g=orn(q,N); wash=.80+.45*(fbm(q*1.2,3)-.5); a=V(.93,.94,.95)*(1-b)[:,None]+V(.035,.115,.50)*(b*wash+b*(1-wash)*.0)[:,None]+V(.55,.66,.90)*(b*(1-np.clip(wash,0,1)))[:,None]; gd=V(.95,.68,.24); a=a*(1-g)[:,None]+gd*.35*g[:,None]; em=chrome(Nw,FV,V(1,1,1))*(.16*(1-g))[:,None]+chrome(Nw,FV,gd)*(.85*g)[:,None]*ao[:,None]; return a*.92,1.15,110,em
    return bump,mat
def bauble():                                              # New Year: mirror glass with golden snowflakes, ends in sparkling snow
    def flake(u,v,r):
        a=np.arctan2(v,u); s=np.pi/3; b=np.abs((a+s/2)%s-s/2); d=np.hypot(u,v); x=d*np.cos(b)/r; y=d*np.sin(b)/r; m=np.where(x<1,np.maximum(y,0),9.)
        for q,l in ((.38,.34),(.66,.25)): w=np.abs((x-q)*.80-y*.60); m=np.minimum(m,np.where((y<l)&(x>=q-.05),w,9.))
        return np.minimum(m,np.abs(d/r-.16))*r
    def orn(q,N):
        u,v,ok,top=face(q,N); f=np.where(ok,np.maximum(sf(flake(u,v,4.1),.20,.16),np.maximum(sf(flake(u-6.3,v-2.3,1.7),.13,.14),sf(flake(u+6.3,v+2.3,1.7),.13,.14))),0); x=np.abs(q[:,0]); band=np.maximum(sf(np.abs(x-9.6),.30,.12),np.maximum(sf(np.abs(x-10.5),.16,.10),sf(np.abs(x-8.7),.16,.10))); return f,band,ss(10.9,11.5,x+.7*(fbm(q*.9,3)-.5))
    def bump(q,N): f,b,sn=orn(q,N); return .16*f+.34*b+sn*(.45+.50*(fbm(q*1.6,4)-.5)+.12*(vnoise(q*7)-.5))
    def mat(q,N,Nw,ao):
        f,b,sn=orn(q,N); g=np.clip(f+b,0,1)*(1-sn); deep=.75+.5*(fbm(q*.35+3,2)-.5); red=V(1.0,.085,.07); gd=V(1.0,.74,.26); sp=(vnoise(q*9+7)>.86)*np.clip(1.4*(vnoise(q*3.1+1)-.2),0,1)
        a=V(.42,.018,.020)*(1-g)[:,None]+gd*.40*g[:,None]; a=a*(1-sn)[:,None]+V(.92,.95,.99)*sn[:,None]; fr=(1-np.clip(-(Nw@FV),0,1))**2.5
        em=(chrome(Nw,FV,red,(.05,.01,.02))*.62*deep[:,None]+chrome(Nw,FV,V(1,1,1),(0,0,0))*.10+fr[:,None]*V(.50,.05,.05)*.6)*((1-g)*(1-sn))[:,None]+chrome(Nw,FV,gd)*(.85*g)[:,None]+(sp*(.55*sn+.20*(1-sn)))[:,None]*V(1,1,1); return a*(1-.0*sn)[:,None],np.where(sn>.5,.25,1.3),np.where(sn>.5,20,120),em*(.35+.65*ao)[:,None]
    return bump,mat
# ---- the places past the hundredth level: each gives the сақа or the asyks what it is made of
_G=None
def hdist(a,b):                                           # the distance to the horn, looked up: the same picture, several times sooner
    global _G; st=.06; M_=300
    if _G is None: k=np.arange(-M_,M_+2,dtype=F)*st; A_,B_=np.meshgrid(k,k,indexing="ij"); _G=np.concatenate([dist(x,y,HORN) for x,y in zip(np.array_split(A_.ravel(),60),np.array_split(B_.ravel(),60))]).reshape(A_.shape).astype(F)
    x=np.clip(a/st+M_,0,2*M_-.01); y=np.clip(b/st+M_,0,2*M_-.01); i=x.astype(int); j=y.astype(int); f=x-i; g=y-j; return (_G[i,j]*(1-f)+_G[i+1,j]*f)*(1-g)+(_G[i,j+1]*(1-f)+_G[i+1,j+1]*f)*g
def cyl(q,rows): return q[:,0],(np.arctan2(q[:,2],q[:,1])/(2*np.pi)+.5)*rows      # along the bone, and round it: rows meet without a seam
def poly(u,v,P):                                          # distance to a closed outline, below nought inside
    P=np.asarray(P,F); d=np.full(len(u),1e9,F); s=np.ones(len(u),F); p=np.stack([u,v],-1); n=len(P)
    for i in range(n):
        a,b=P[i],P[(i+1)%n]; e=b-a; w=p-a; h=np.clip((w@e)/(e@e),0,1); d=np.minimum(d,((w-h[:,None]*e)**2).sum(-1)); c=(a[1]>v)!=(b[1]>v); x=e[0]*(v-a[1])/(e[1] if e[1] else 1e-9)+a[0]; s=np.where(c&(u<x),-s,s)
    return s*np.sqrt(d)
def seg(u,v,L):
    d=np.full(len(u),1e9,F)
    for ax,ay,bx,by,r in L: p=np.stack([u-ax,v-ay],-1); e=np.array([bx-ax,by-ay],F); h=np.clip((p@e)/(e@e),0,1); d=np.minimum(d,np.linalg.norm(p-h[:,None]*e,axis=1)-r)
    return d
def sauran():                                              # bricks of clay, and among them glazed ones that draw rhombs
    ROW=30; BW=2.0
    def br(q):
        x,y=cyl(q,ROW); r=np.floor(y); s=x/BW+.5*(r%2); c=np.floor(s); fx=np.abs(s-c-.5); fy=np.abs(y-r-.5); joint=np.maximum(ss(.40,.46,fx),ss(.32,.44,fy)); k=c*2+(r%2); a=np.abs((k+100)%10-5)+np.abs((r%10)-5); i=M._hash(c.astype(np.int64)+50,r.astype(np.int64),np.zeros(len(q),np.int64)); return joint,a,i
    def bump(q): j,a,i=br(q); g=(a==4)|(a==0); return -.30*j+.10*g*(1-j)+.10*(fbm(q*2.2,3)-.5)*(1-.7*g)
    def mat(q,N,Nw,ao):
        j,a,i=br(q); tq=(a==4)*1.; co=(a==0)*1.; en=ss(10.6,11.0,np.abs(q[:,0])); tq=np.maximum(tq,en); co=co*(1-en); g=(tq+co)*(1-j*.85); clay=V(.66,.405,.235)*(.72+.55*i+.35*(fbm(q*1.5,3)-.5))[:,None]; gl=V(.02,.50,.52)*tq[:,None]+V(.02,.10,.46)*co[:,None]; gl=gl*(.75+.5*i)[:,None]; wear=ss(.66,.72,fbm(q*.8+5,3))*.7; g=g*(1-wear)
        al=(clay*(1-g)[:,None]+gl*g[:,None])*(1-.55*j)[:,None]; em=chrome(Nw,FV,V(.55,1,1))*(.30*g*(1-j)*ao)[:,None]; return al,.06+1.1*g,np.where(g>.4,70,8),em
    return bump,mat
def tengri():                                              # red rock at sunrise, snow on every crest
    def sn(q): return ss(.30,.44,A.ridge(q)*.75+.85*(fbm(q*.42+3,4)-.5)+.10*(fbm(q*2.2,3)-.5)+.16)
    def rk(q): return fbm(q*V(.55,.9,.9)+7,4)
    def bump(q): s=sn(q); r=np.abs(fbm(q*.62+2,4)-.5)*2; return (1-s)*(1.25*r+.22*(fbm(q*2.6,3)-.5))+s*(.55+.12*(fbm(q*.9,3)-.5))
    def mat(q,N,Nw,ao):
        s=sn(q); n=rk(q); st=.5+.5*np.sin(q[:,0]*1.1+q[:,2]*.9+5*n); up=ss(-9,9,q[:,0]*.75+4*(n-.5)); warm=V(.80,.235,.115)*(1-up)[:,None]+V(.60,.13,.21)*up[:,None]; a=warm*(.55+.55*n+.25*st)[:,None]; a=a*(1-s)[:,None]+V(.93,.90,.95)*s[:,None]; lit=np.clip(Nw@SUN,0,1); em=(s*lit**1.5)[:,None]*V(.20,.10,.045)+((1-s)*lit)[:,None]*V(.10,.025,.01)+(s*(1-lit)*.10)[:,None]*V(.35,.35,.95); return a,.12+.25*s,22,em
    return bump,mat
def lantern():                                             # paper with a light inside it, and black figures of the shadow theatre
    YURT=[(0,4.1),(1.0,3.9),(1.15,3.2),(3.1,2.2),(5.0,.8),(5.5,-.1),(5.2,-3.3),(0,-3.3)]; DOOR=[(-1.05,-3.6),(1.05,-3.6),(1.05,-.9),(0,-.3),(-1.05,-.9)]      # a yurt with a light in its door: one half of it, and the door
    def fig(q,N):
        u,v,ok,top=face(q,N); h=np.maximum(poly(np.abs(u),-v,YURT),-poly(u,-v,DOOR)); h=np.maximum(h,.16-np.abs(v+.75)); o=hdist(v,u)-.62; d=np.where(top,h,o); f=np.where(ok,ss(.16,-.12,d),0); x=np.abs(q[:,0]); wood=np.maximum(ss(.28,.12,np.abs(x-9.0)),np.maximum(ss(.20,.08,np.abs(x-9.9)),ss(11.2,11.5,x))); return f,wood
    def bump(q,N): f,w=fig(q,N); return .30*w+.07*(fbm(q*3,3)-.5)+.05*np.sin(q[:,0]*4.2)
    def mat(q,N,Nw,ao):
        f,w=fig(q,N); r=np.hypot(q[:,0]*.62,0); core=np.exp(-(q[:,0]/8.5)**2)*(.55+.45*np.clip(-(Nw@FV),0,1)); fib=.86+.30*(fbm(q*V(3.2,1.2,1.2),4)-.5)+.12*(vnoise(q*5)-.5); rib=1-.16*ss(.75,.95,np.sin(q[:,0]*4.2)); g=core*fib*rib; k=np.clip(f+w,0,1); em=g[:,None]*(V(1.35,.62,.13)+V(.25,.42,.28)*(core**3)[:,None])*(1-k)[:,None]; a=V(.70,.44,.20)*(1-k)[:,None]*.35+V(.055,.028,.022)*f[:,None]+V(.16,.045,.028)*(w*(1-f))[:,None]; em=em+(w*.25)[:,None]*chrome(Nw,FV,V(1,.55,.35)); return a,.10+.8*w,40,em
    return bump,mat
def wood():                                                # the qobyz: dark carved wood, bone inlay, two strings of horsehair
    def orn(q,N):
        u,v,ok,top=face(q,N); d=hdist(v,u); cut_=np.where(ok&~top,sf(d,.50,.4),0); x=np.abs(q[:,0]); inlay=np.maximum(sf(np.abs(x-8.7),.34,.12),sf(np.abs(x-10.9),.22,.12)); y=np.abs(np.abs(v)-.95); st=np.where(ok&top&(x<11.6),sf(y,.26,.14),0); br=np.where(ok&top,sf(np.maximum(np.abs(np.abs(u)-5.2)-.42,np.abs(v)-2.4),0,.2),0); return cut_,inlay,st,br
    def bump(q,N): c,i,s,b=orn(q,N); return -.55*c+.10*i+.55*s*(.8+.2*np.sin(q[:,0]*9))+.42*b*(1-s)+.06*(fbm(q*V(.8,4,4),3)-.5)
    def mat(q,N,Nw,ao):
        c,i,s,b=orn(q,N); w=q+.8*(fbm(q*.35,2)[:,None]-.5); rg=np.sin(np.hypot(w[:,1]*1.0+3.5,w[:,2]*1.15-2.2)*5.2+3.5*fbm(q*V(.12,.6,.6),2)); gr=fbm(q*V(.55,5,5)+3,3); a=V(.36,.135,.048)*(.80+.24*rg+.75*(gr-.5))[:,None]; a=a*(1-.78*c)[:,None]; bone=V(.88,.80,.64)*(1+.3*(gr-.5))[:,None]; k=np.clip(i+b,0,1)*(1-s); a=a*(1-k)[:,None]+bone*k[:,None]; a=a*(1-s)[:,None]+V(.80,.72,.58)*(.55+.45*np.sin(q[:,0]*9))[:,None]*s[:,None]; em=chrome(Nw,FV,V(1,.62,.40),(.03,.02,.01))*(.20*(1-c)*(1-s)*ao)[:,None]; return a,.75*(1-s*.7),54,em
    return bump,mat
def nacre():                                               # mother of pearl: the colour turns with the slope
    def bump(q): return .10*(fbm(q*.45,2)-.5)+.02*np.sin(fbm(q*.20+2,2)*60)
    def mat(q,N,Nw,ao):
        c=np.clip(-(Nw@FV),0,1); f=fbm(q*.17+2,2); t=c*1.15+f*1.5+q[:,0]*.035; ph=2*np.pi*(t[:,None]+V(0,.33,.67)); ir=.5+.5*np.cos(ph); line=.5+.5*np.sin(f*70); a=V(.90,.87,.88)*(1-.07*line)[:,None]*(.80+.22*ir); R=chrome(Nw,FV,V(1,1,1),(.26,.24,.30)); em=R*(.15+.26*ir)*(.35+.65*ao)[:,None]+((1-c)**1.6)[:,None]*(V(.34,.20,.40)+.30*ir)*.55; return a*.74,1.1,80,em
    return bump,mat
def neon():                                                # black lacquer with burning tubes
    def tubes(q,N):
        u,v,ok,top=face(q,N); d=np.where(ok,hdist(v,u),9.); x=np.abs(q[:,0]); return d,np.minimum(np.abs(x-8.9),np.abs(x-10.3)),np.abs(x-9.6)
    def bump(q,N): d,r,_=tubes(q,N); t=np.minimum(d,r); return .55*np.sqrt(np.clip(1-(t/.50)**2,0,1))
    def mat(q,N,Nw,ao):
        d,r,_=tubes(q,N); lit=lambda t:(ss(.40,.20,t),np.exp(-np.clip(t-.25,0,None)*1.05)); (h,hg),(c,cg)=lit(d),lit(r); flick=.92+.16*(vnoise(q*.8)-.5); em=(h*flick)[:,None]*V(1.20,.52,.95)+(hg**1.15*.62)[:,None]*V(1.0,.05,.50)+c[:,None]*V(.55,1.10,1.20)+(cg*.52)[:,None]*V(.0,.55,.95); k=np.clip(h+c,0,1); em=em+chrome(Nw,FV,V(.72,.62,1.0),(.03,.02,.06))*(.34*(1-k)*ao)[:,None]; return np.zeros((len(q),3),F)+V(.022,.016,.040),1.2,90,em
    return bump,mat
def graffiti():                                            # concrete, and paint from a can over it
    P=np.array([(1.0,.10,.50),(.05,.72,.95),(1.0,.80,.06),(.46,.16,.90),(.20,.86,.36),(1.0,.36,.08)],F); ST=[(3.5*(1 if i%2==0 else .43)*np.sin(i*np.pi/5),3.5*(1 if i%2==0 else .43)*np.cos(i*np.pi/5)) for i in range(10)]
    def paint(q,N):
        u,v,ok,top=face(q,N); w=q+.9*(np.stack([vnoise(q*.35),vnoise(q*.35+9),vnoise(q*.35+21)],-1)-.5); d1,d2,i=cell3(w*V(.155,.21,.21)+11); e=d2-d1; mk=ss(.42,.47,fbm(q*.26+6,2)+.10*(vnoise(q*2.6)-.5)+.06*ss(9,4,np.abs(q[:,0]))); s=np.where(ok&top,poly(u,v,ST),9.); return i,e,mk,s
    def bump(q,N): return .16*(fbm(q*1.8,4,.6)-.5)-.45*ss(.20,.08,cell3(q*.75+3)[0])
    def mat(q,N,Nw,ao):
        i,e,mk,s=paint(q,N); n=fbm(q*2.4+3,4,.6); con=V(.52,.52,.53)*(.80+.55*(n-.5))[:,None]; col=P[np.clip((i*6).astype(int),0,5)]; fade=.72+.55*ss(.0,.45,e); a=col*fade[:,None]; line=ss(.085,.055,e); hi=ss(.16,.14,e)*ss(.10,.12,e)*(vnoise(q*.9)>.52); a=a*(1-line)[:,None]+V(.03,.02,.05)*line[:,None]; a=a*(1-.8*hi)[:,None]+.8*hi[:,None]*V(1,1,1); k=mk*(1-.35*ss(.60,.70,n)); a=con*(1-k)[:,None]+a*k[:,None]
        o=ss(.62,.50,s); f=ss(.05,-.07,s); a=a*(1-o)[:,None]+V(1,1,1)*o[:,None]; o2=ss(.34,.22,s); a=a*(1-o2)[:,None]+V(.03,.02,.05)*o2[:,None]; a=a*(1-f)[:,None]+(V(1,.86,.10)*(1-ss(-2,2.4,q[:,1]*0+s*0+q[:,0]*.5))[:,None]+V(1,.30,.40)*ss(-2,2.4,q[:,0]*.5)[:,None])*f[:,None]; sp=np.maximum(k,o); return a*.92,.10+.35*sp,26,a*(.10*sp)[:,None]
    return bump,mat
def dough():                                               # baursaks: fried gold, darker on the ribs, a pale seam round the waist
    def seam(q): w=.8*(fbm(q*.5+2,3)-.5); return ss(2.2,.5,np.abs(q[:,2]+.6*np.sin(q[:,0]*.5)+w*2))
    def blis(q): d1,_,i=cell3(q*.55+5); return ss(.42,.12,d1)*(i>.45)
    def bump(q): return .42*blis(q)+.34*(fbm(q*.7,3)-.5)+.07*(fbm(q*3.2,3)-.5)-.30*seam(q)*.4
    def mat(q,N,Nw,ao):
        s=seam(q); b=blis(q); br=np.clip(.52*A.ridge(q)+.95*(fbm(q*.42+8,4)-.32)+.22*b,0,1); a=V(.93,.56,.185)*(1-br)[:,None]+V(.50,.185,.045)*br[:,None]; a=a*(1-.62*s)[:,None]+V(.97,.80,.50)*(.62*s)[:,None]; a=a*(1+.18*(fbm(q*3,3)-.5))[:,None]; lit=np.clip(-(Nw@SUN)*.5+.5,0,1); return a,.30,18,a*(.10+.10*lit)[:,None]*V(1.2,.8,.4)
    return bump,mat
def floes():                                               # white plates of the river in spring, dark water between them
    def fl(q): w=q+.8*(fbm(q*.5,2)[:,None]-.5); d1,d2,i=cell3(w*.225+17); return d2-d1,i
    def bump(q): e,i=fl(q); p=ss(.06,.15,e); return p*(.80+.30*i+.10*(fbm(q*1.6,3)-.5))+(1-p)*.05*(fbm(q*1.2,2)-.5)
    def mat(q,N,Nw,ao):
        e,i=fl(q); p=ss(.07,.13,e); rim=ss(.24,.12,e)*p; n=fbm(q*.9+3,4); a=V(.93,.96,.99)*(1-.16*ss(.45,.7,n))[:,None]*(.90+.16*i)[:,None]; a=a*(1-.55*rim)[:,None]+V(.30,.70,.86)*(.55*rim)[:,None]; wat=V(.010,.085,.17); a=a*p[:,None]+wat*(1-p)[:,None]; L=np.clip(-(Nw@SUN)*.5+.5,0,1); em=(rim*(.10+.35*L))[:,None]*V(.12,.55,.75)+((1-p)*.55)[:,None]*chrome(Nw,FV,V(.35,.75,1.0),(.0,.03,.06)); return a,.35+.9*(1-p),np.where(p>.5,26,80),em
    return bump,mat
def mirror():                                              # small mirrors with the lamps of the dance floor in them
    ROW=30; BW=1.22; LAMP=np.array([(1.0,.14,.62),(.10,.80,1.0),(1.0,.78,.16),(.62,.28,1.0)],F)
    def tl(q): x,y=cyl(q,ROW); r=np.floor(y); s=x/BW; c=np.floor(s); return np.maximum(ss(.40,.46,np.abs(s-c-.5)),ss(.40,.46,np.abs(y-r-.5))),(c+60).astype(np.int64),r.astype(np.int64)
    def bump(q): return -.22*tl(q)[0]
    def mat(q,N,Nw,ao):
        j,c,r=tl(q); h=np.stack([M._hash(c,r,np.full(len(q),k)) for k in (1,2,3,4)],-1); Nt=norm(Nw+.42*(h[:,:3]-.5)); R=Nt; refl=chrome(Nt,FV,V(.92,.95,1.05),(.06,.05,.11)); l=LAMP[np.clip((h[:,3]*4).astype(int),0,3)]; on=(h[:,0]*7.13%1>.60)*1.; em=refl*.80*(1-.62*on)[:,None]+l*(on*(.35+.75*h[:,1]))[:,None]; em=em*(1-.93*j)[:,None]*(.35+.65*ao)[:,None]; return np.zeros((len(q),3),F)+V(.06,.06,.08),1.3*(1-j),60,em
    return bump,mat
# ---------- the lights of the sky: given for stars won on the levels
def _stars(q,N,L,LINK=()):                               # distance to the nearest star of a drawing on the four big sides, and to the lines between them
    u,v,ok,top=face(q,N); d=np.full(len(q),9.,F); l=np.full(len(q),9.,F); big=np.zeros(len(q),F)
    for x,y,r in L: e=np.hypot(u-x,v-y)/r; big=np.where(e<d,r,big); d=np.minimum(d,e)
    for i,j in LINK:
        a=np.array(L[i][:2],F); b=np.array(L[j][:2],F); ab=b-a; h=np.clip(((u-a[0])*ab[0]+(v-a[1])*ab[1])/(ab@ab),0,1); l=np.minimum(l,np.hypot(u-a[0]-h*ab[0],v-a[1]-h*ab[1]))
    return np.where(ok,d,9.),np.where(ok,l,9.)
def dusk():                                                # Шолпан, the evening star: a stone of the afterglow, and the star itself low over the edge
    def bump(q): return .08*(fbm(q*.5,3)-.5)+.02*(fbm(q*3,2)-.5)
    def mat(q,N,Nw,ao):
        t=np.clip(.52+q[:,0]*.052+.30*(fbm(q*.30+3,3)-.5)+.10*Nw[:,2],0,1); C=np.array([(.055,.035,.20),(.36,.07,.34),(.86,.16,.26),(1.,.46,.18),(1.,.84,.50)],F); x=t*4; i=np.clip(x.astype(int),0,3); a=C[i]+(C[i+1]-C[i])*(x-i)[:,None]
        st=((march_hash(np.floor(q*2.0).astype(np.int64),1)>.972)*(np.linalg.norm(q*2.0-np.floor(q*2.0)-.5,axis=1)<.26))*np.clip(1-2.2*t,0,1)
        u,v,ok,top=face(q,N); X=u+5.4; Y=v-.2; r=np.hypot(X,Y); ray=np.exp(-r*.75)*np.exp(-np.minimum(np.abs(X),np.abs(Y))**2*22)+np.exp(-(r/.62)**2)*1.3+.30*np.exp(-(r/2.0)**2); ray=np.where(ok,ray,0)
        return a*.80,1.1,70,a*.16+ray[:,None]*V(1,.94,.84)+(st*.9)[:,None]*V(.9,.9,1)+chrome(Nw,FV,V(1,.72,.75),(.06,.01,.10))*.20
    return bump,mat
def iron():                                                # Темірқазық, the pole star, "the iron stake": iron from the sky, with the crossed plates every such stone has inside
    AX=[(1,0,.25),(.5,.87,-.2),(-.5,.87,.3)]
    def pl(q):
        o=np.zeros(len(q),F); w=q
        for k,(x,y,z) in enumerate(AX): n=norm(V(x,y,z)); s=w@n*(.50+.09*k)+k*3.1; f=np.abs(s-np.floor(s)-.5); o=np.maximum(o,ss(.385,.43,f)*ss(.30,.36,vnoise(q*.30+k*11))*(.55+.45*march_hash(np.stack([np.floor(s).astype(np.int64)]*3,-1),k)))
        return o
    def bump(q): return .20*pl(q)+.05*(fbm(q*2.2,3)-.5)
    def mat(q,N,Nw,ao):
        o=pl(q); f=fbm(q*.8+5,3); a=V(.20,.24,.33)*(.75+.6*f)[:,None]; a=a*(1-o)[:,None]+V(.72,.80,.95)*o[:,None]; d,l=_stars(q,N,[(0,0,1.)]); return a*.62,1.1+.5*o,55,chrome(Nw,FV,V(.72,.84,1.05),(.02,.03,.07))*(.30+.35*o)[:,None]
    return bump,mat
DIP=[(-8.0,2.4,.62),(-4.9,1.5,.58),(-2.2,.6,.60),(.6,-.4,.56),(1.6,-3.1,.62),(6.4,-2.9,.66),(6.6,.6,.72)]; DIPL=[(0,1),(1,2),(2,3),(3,4),(4,5),(5,6),(6,3)]
def dipper():                                              # Жетіқарақшы, the seven robbers: the Plough in gold on night lacquer
    def bump(q,N): d,l=_stars(q,N,DIP,DIPL); return .50*np.sqrt(np.clip(1-(d/1.)**2,0,1))+.16*ss(.20,.08,l)
    def mat(q,N,Nw,ao):
        d,l=_stars(q,N,DIP,DIPL); g=np.maximum(ss(1.05,.9,d),ss(.21,.13,l)); f=fbm(q*.35+2,3); a=V(.012,.03,.13)*(.7+.9*f)[:,None]+V(.02,.05,.10)*np.clip(Nw[:,2],0,1)[:,None]; sm=((march_hash(np.floor(q*2.1).astype(np.int64),1)>.985)*(np.linalg.norm(q*2.1-np.floor(q*2.1)-.5,axis=1)<.30))*1.
        a=a*(1-g)[:,None]+V(1,.70,.24)*(.80*g)[:,None]; halo=np.exp(-np.clip(d-1,0,9)**2*1.4); return a,1.2,80,(halo*.20)[:,None]*V(1,.75,.30)+(sm*.8*(1-g))[:,None]*V(.8,.9,1)+chrome(Nw,FV,V(1,.80,.42)*1.,(.1,.05,.0))*(.30*g)[:,None]+chrome(Nw,FV,V(.3,.45,.9),(0,.01,.04))*(.16*(1-g))[:,None]
    return bump,mat
PLE=((-.3,.1,1.),(3.2,.7,.78),(3.5,-.5,.52),(-2.3,-1.3,.70),(-4.6,.3,.86),(-3.0,1.7,.74),(-5.2,1.9,.50))
def pleiad():                                              # Үркер, the Pleiades: the seven of them in blue mist
    def bump(q): return .07*(fbm(q*.6,2)-.5)
    def mat(q,N,Nw,ao):
        f=fbm(q*.42+6,4); a=V(.012,.07,.24)*(.35+1.3*f)[:,None]; u,v,ok,top=face(q,N); em=np.zeros((len(q),3),F)
        for x,y,k in PLE:
            x*=1.55; y*=1.4; k*=1.7; X=u-x; Y=v-y; r=np.hypot(X,Y)/k; ray=np.exp(-r*1.25)*np.exp(-(np.minimum(np.abs(X),np.abs(Y))/k)**2*60)+np.exp(-(r/.40)**2)*1.5; em+=np.where(ok,ray,0)[:,None]*V(.92,.97,1)+np.where(ok,.55*np.exp(-(r/1.5)**2)*(.35+1.2*fbm(q*V(.5,1.6,1.6)+9,4)),0)[:,None]*V(.16,.50,1)
        w=ss(.42,.75,fbm(q*.30+20,4)); st=((march_hash(np.floor(q*2.3).astype(np.int64),1)>.982)*(np.linalg.norm(q*2.3-np.floor(q*2.3)-.5,axis=1)<.27))*1.
        return a,1.3,85,em+(w*.24)[:,None]*V(.10,.40,.90)+(st*.7)[:,None]*V(.8,.9,1)+chrome(Nw,FV,V(.45,.70,1.1),(0,.02,.08))*.20
    return bump,mat
def galaxy():                                              # Құс жолы, "the way of the birds": the Milky Way from end to end
    def bump(q): return .08*(fbm(q*.6,3)-.5)
    def mat(q,N,Nw,ao):
        w=.9*(fbm(q*.28,3)-.5)*9; b=np.abs(q[:,1]*.62+q[:,2]*.70+q[:,0]*.18+w*.8); c=np.exp(-(b/4.6)**2); f=fbm(q*.55+4,5); g=fbm(q*.9+31,4); dust=ss(.50,.66,fbm(q*.62+50,5))*c; a=V(.022,.010,.06)*(.6+f)[:,None]
        neb=(c*(.35+1.1*f))[:,None]*(V(.62,.20,.85)*(1-g)[:,None]+V(.16,.50,.95)*g[:,None])*1.0+((c**3)*(.2+1.1*f))[:,None]*V(1,.80,.70)*.75; neb=neb*(1-.78*dust)[:,None]; o=np.zeros(len(q),F)
        for k,(z,t) in enumerate(((1.5,.982),(2.6,.975),(4.2,.965))): j=np.floor(q*z).astype(np.int64); r=march_hash(j,k+2); o=np.maximum(o,(r>t-.02*c)*np.exp(-(np.linalg.norm(q*z-j-.5,axis=1)/.22)**2)*(1.1-.2*k))
        return a,1.3,80,neb+o[:,None]*V(.95,.95,1)+chrome(Nw,FV,V(.55,.50,1.0),(.01,0,.04))*.15
    return bump,mat
def sun():                                                 # Күн: boiling gold
    def gr(q): w=q+1.0*(fbm(q*.55,3)[:,None]-.5)*V(1,1,1); d1,d2,i=cell3(w*.95); e1,e2,j=cell3(w*.36+9); return ss(.0,.42,d2-d1),i,ss(.0,.30,e2-e1)
    def bump(q): g,i,G=gr(q); return .14*g+.22*G+.10*(fbm(q*2.0,3)-.5)
    def mat(q,N,Nw,ao):
        g,i,G=gr(q); b=fbm(q*.24+8,4); h=np.clip(.10+.34*g+.30*G+.9*(b-.42)+.12*i,0,1); C=np.array([(.50,.035,.0),(.95,.20,.01),(1.,.52,.03),(1.,.82,.24),(1.,.97,.66)],F); x=h*4; k=np.clip(x.astype(int),0,3); a=C[k]+(C[k+1]-C[k])*(x-k)[:,None]; L=np.clip(-(Nw@FV),0,1); rim=(1-L)**2.2
        return a*.45,.25,24,a*(.60+.18*L)[:,None]+rim[:,None]*V(1,.38,.03)*.9
    return bump,mat
def qazyna():                                              # Жеті қазына, the prize for all seven treasures: turquoise enamel poured between threads of gold, seven stones set in it
    GEM=[(0,0,1.75,1),(-5.0,2.5,1.0,0),(5.0,2.5,1.0,0),(-5.0,-2.5,1.0,0),(5.0,-2.5,1.0,0),(-9.4,0,1.25,1),(9.4,0,1.25,1)]
    def parts(q,N):
        u,v,ok,top=face(q,N); hd=dist(v,u*1.0,HORN*.98); th=np.where(ok,sf(np.abs(hd-.62),.20,.22),0); inn=np.where(ok,sf(hd,.52,.2),0)
        ax=np.abs(q[:,0]); ring=np.maximum(sf(np.abs(ax-6.9),.24,.25),sf(np.abs(ax-7.9),.24,.25)); phi=np.arctan2(q[:,2],q[:,1]); bead=sf(np.abs(ax-7.4),.34,.25)*(np.sin(phi*22)>-.35)
        d=np.full(len(q),9.,F); red=np.zeros(len(q),F)
        for x,y,r,c in GEM: e=np.where(ok,np.hypot(u-x,v-y)-r,9); n=e<d; d=np.where(n,e,d); red=np.where(n,c,red)
        st=sf(d,0,.2); bez=sf(np.abs(d-.24),.26,.22)*(1-st); fil=sf(np.abs(np.sin(q[:,0]*1.25+1.2*np.sin(phi*3))*.5+.5-.5),.055,.08)*(ax<6.6)*(1-np.clip(inn+th+st+bez,0,1))*.85
        return th,inn,ring,bead,st,bez,red,d,fil
    def bump(q,N): th,inn,ring,bead,st,bez,red,d,fil=parts(q,N); return .34*th+.40*ring+.42*bead+.46*bez+.62*st*np.sqrt(np.clip(-d/1.2,0,1))+.12*fil+.06*inn+.03*(fbm(q*2,3)-.5)
    def mat(q,N,Nw,ao):
        th,inn,ring,bead,st,bez,red,d,fil=parts(q,N); ends=ss(6.6,6.9,np.abs(q[:,0])); f=fbm(q*.5+3,3); gold=np.clip(np.maximum.reduce([th,inn,ring,bead,bez,ends,fil]),0,1)*(1-st)
        sea=(V(.0,.20,.24)*(1-f)[:,None]+V(.01,.47,.46)*f[:,None])*(.75+.5*f)[:,None]; g=V(1.,.68,.22)*(1-.35*ss(.9,.4,ao))[:,None]; stone=np.where(red[:,None]>.5,V(.62,.03,.03),V(.02,.55,.62)); a=sea*(1-gold-st)[:,None]+g*.30*gold[:,None]+stone*st[:,None]*.8
        em=chrome(Nw,FV,g,(.34,.17,.04))*(gold*.80*(.45+.55*np.clip(ao,0,1)))[:,None]+chrome(Nw,FV,V(.25,.85,.90),(0,.04,.05))*(.22*(1-gold-st))[:,None]+chrome(Nw,FV,np.where(red[:,None]>.5,V(1,.35,.3),V(.4,1,1)),(.02,.0,.0))*(.34*st)[:,None]+stone*(.35*st)[:,None]
        return a,.9,70,em
    return bump,mat
MATS=dict(qazyna=qazyna,sholpan=dusk,temirqazyq=iron,jetiqar=dipper,urker=pleiad,qusjoly=galaxy,kun=sun,sauran=sauran,tengri=tengri,kolenke=lantern,qobyz=wood,injy=nacre,neon=neon,graffiti=graffiti,baursaq=dough,sen=floes,disko=mirror,shyrsha=bauble,janartau=lava,zerger=silver,barys=leopard,aidahar=dragon,kariptas=amber,muz=ice,kiiz=felt,kese=china)
NB={"qazyna","jetiqar","shyrsha","zerger","kiiz","kese","kolenke","qobyz","neon","graffiti"}                                  # these need to know which side of the bone a point lies on
def one(name,yaw,roll,px,span=T.SPAN,oy=T.OY,ctr=0,ss_=2):
    bump,mat=MATS[name](); R=rotz(yaw)@rotx(roll); C=V(0,0,B.surf_low(rotx(roll))); D=lambda p:B.sdf((p-C)@R); I=np.eye(3,dtype=F)*.5
    def nrm(q): return norm(np.stack([B.sdf(q+I[i])-B.sdf(q-I[i]) for i in range(3)],-1))
    bp=(lambda p:(lambda q:bump(q,nrm(q)))((p-C)@R)) if name in NB else (lambda p:bump((p-C)@R))
    def m(p,N,ao): q=(p-C)@R; return mat(q,nrm(q),N,ao)
    return render(D,m,px,px,span,z0=0,off=(0,oy+ctr*C[2]*(1-.84**2)**.5),bump=bp,ss_=ss_)
def pose(names,yaw,roll,px,se=.84,ss_=2,steps=120,tmax=140,be=.05,relax=.75):
    """the same as one(), for many materials at once: the shape, the shade and the hollows are counted only once"""
    from march import SUN
    R=rotz(yaw)@rotx(roll); C=V(0,0,B.surf_low(rotx(roll))); D=lambda p:B.sdf((p-C)@R); I=np.eye(3,dtype=F); ce=(1-se*se)**.5; W=px*ss_; k=T.SPAN/W; sunc=V(.95,.88,.77); sky=V(.40,.41,.46); ground=V(.22,.20,.18)
    X,Y=np.meshgrid((np.arange(W)+.5-W/2)*k,(np.arange(W)+.5-W/2)*k-T.OY); f=V(0,-ce,-se); up=V(0,-se,ce); o=(-Y[...,None]*up+X[...,None]*V(1,0,0)-f*70).reshape(-1,3).astype(F); t=np.full(len(o),38.,F); act=np.arange(len(o))
    for _ in range(steps):
        d=D(o[act]+t[act,None]*f); t[act]+=d*relax; act=act[(d>.012)&(t[act]<tmax)]
        if not len(act): break
    P=o+t[:,None]*f; hit=t<tmax; hit[hit]=np.abs(D(P[hit]))<.25; p=P[hit]; e=.15; N0=norm(np.stack([D(p+I[i]*e)-D(p-I[i]*e) for i in range(3)],-1)); g0=np.stack([D(p+I[i]*be)-D(p-I[i]*be) for i in range(3)],-1)
    ao=np.ones(len(p),F)
    for hh,ww in ((.5,.5),(1.3,.3),(3,.15),(6,.07)): ao-=ww*np.clip(hh-D(p+N0*hh),0,hh)
    ao=np.clip(ao,.12,1); r=np.ones(len(p),F); s=np.full(len(p),.25,F)
    for _ in range(26): d=D(p+N0*.12+SUN*s[:,None]); r=np.minimum(r,np.where(s<30,np.clip(9*d/s,0,1),1)); s=s+np.clip(d,.12,2.2)
    J=I*.5; nrm=lambda q:norm(np.stack([B.sdf(q+J[i])-B.sdf(q-J[i]) for i in range(3)],-1)); q=(p-C)@R; nq=nrm(q); res=[]
    for name in names:
        bump,mat=MATS[name](); bp=(lambda p:bump((p-C)@R,nq)) if name in NB else (lambda p:bump((p-C)@R)); N=norm(g0-np.stack([bp(p+I[i]*be)-bp(p-I[i]*be) for i in range(3)],-1))
        alb,sp,gl,em=mat(q,nq,N,ao); hh=norm(SUN-f); col=alb*((np.clip(N@SUN,0,1)*r)[:,None]*sunc+(ao*np.clip(N[:,2]*.5+.5,0,1))[:,None]*sky+(ao*(1-np.clip(N[:,2]*.5+.5,0,1)))[:,None]*ground)+(np.clip(N@hh,0,1)**gl*r*sp)[:,None]*V(1,.96,.88)*.95
        fr=(1-np.clip(-(N@f),0,1))**4; col+=(fr*ao*(.12+sp*.5))[:,None]*sky; col+=em; col=np.clip(col,0,None); col=col*1.12/(1+.16*col); out=np.zeros((W*W,4),F); out[hit,:3]=np.clip(col,0,1)**.95; out[hit,3]=1
        im=out.reshape(W,W,4); im[...,:3]*=im[...,3:]; im=im.reshape(px,ss_,px,ss_,4).mean((1,3)); im[...,:3]/=np.maximum(im[...,3:],1e-4); res.append(im)
    return res
if __name__=="__main__":
    job,OUT=sys.argv[1:3]; names=sys.argv[3].split(",") if len(sys.argv)>3 else list(MATS)
    if job=="big":
        import multiprocessing as mp
        def f(n):
            for k,(roll,yaw) in dict(buk=(0,-.45),alshy=(-np.pi/2,-.45)).items(): img(one(n,yaw,roll,300,40.,0,1)).save(f"{OUT}/{n}_{k}.png")
        with mp.Pool(4) as P: P.map(f,names,1)
    if job=="part":                                        # every pose of the materials: a share of them
        i,n=map(int,sys.argv[4].split("/"))
        for name in names: os.makedirs(f"{OUT}/{name}",exist_ok=True)
        for k in range(i,T.YAW*T.ROLL,n):
            left=[a for a in names if not os.path.exists(f"{OUT}/{a}/{k}.png")]
            if left:
                for a,m in zip(left,pose(left,2*np.pi*(k%T.YAW)/T.YAW,2*np.pi*(k//T.YAW)/T.ROLL,126)): fn=f"{OUT}/{a}/{k}.png"; img(m).save(fn+".tmp","PNG"); os.replace(fn+".tmp",fn)
    if job=="join":
        for name in names:
            Z=126; rows=-(-T.YAW*T.ROLL//T.COLS); S=Image.new("RGBA",(T.COLS*Z,rows*Z))
            for k in range(T.YAW*T.ROLL): S.paste(Image.open(f"{OUT}/{name}/{k}.png"),(k%T.COLS*Z,k//T.COLS*Z)) if os.path.exists(f"{OUT}/{name}/{k}.png") else print("no",k,end=" ")
            a=np.array(S).astype(F); a[...,:3]=np.minimum(255,a[...,:3]*dict(disko=1.5,sauran=1.18).get(name,1)); m=a[...,3:]>40; mean=(a[...,:3]*m).sum((0,1))/m.sum(); u=np.where(a[...,3:]>2,a[...,:3],mean); o=Image.fromarray(np.concatenate([u,a[...,3:]],-1).clip(0,255).astype(np.uint8),"RGBA"); o.save(f"{OUT}/x_{name}.webp",quality=dict(janartau=46,kiiz=48,barys=55,disko=40,sauran=48,sen=46,tengri=50,graffiti=52).get(name,62),alpha_quality=20,method=6,exact=True); print(name,os.path.getsize(f"{OUT}/x_{name}.webp")//1024,"KB")
    if job=="four":                                        # the large pictures for the collection: four sides of one material
        for name in names:
            for k,roll in dict(buk=0,alshy=-np.pi/2,shik=np.pi,taike=np.pi/2).items(): img(one(name,-.45,roll,200,40.,0,1)).save(f"{OUT}/f_{name}_{k}.png"); print(name,k,flush=True)
    if job=="skins":
        S=Image.new("RGBA",(800,200*len(names)))
        for j,name in enumerate(names):
            for i,k in enumerate(("buk","alshy","shik","taike")): S.paste(Image.open(f"{OUT}/f_{name}_{k}.png"),(i*200,j*200))
        S.save(f"{OUT}/skins.webp",quality=78,alpha_quality=60,method=6); print(os.path.getsize(f"{OUT}/skins.webp")//1024,"KB")
