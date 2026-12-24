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
MATS=dict(shyrsha=bauble,janartau=lava,zerger=silver,barys=leopard,aidahar=dragon,kariptas=amber,muz=ice,kiiz=felt,kese=china)
NB={"shyrsha","zerger","kiiz","kese"}                                  # these need to know which side of the bone a point lies on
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
            a=np.array(S).astype(F); m=a[...,3:]>40; mean=(a[...,:3]*m).sum((0,1))/m.sum(); u=np.where(a[...,3:]>2,a[...,:3],mean); o=Image.fromarray(np.concatenate([u,a[...,3:]],-1).clip(0,255).astype(np.uint8),"RGBA"); o.save(f"{OUT}/x_{name}.webp",quality=dict(janartau=46,kiiz=48,barys=55).get(name,62),alpha_quality=20,method=6,exact=True); print(name,os.path.getsize(f"{OUT}/x_{name}.webp")//1024,"KB")
    if job=="four":                                        # the large pictures for the collection: four sides of one material
        for name in names:
            for k,roll in dict(buk=0,alshy=-np.pi/2,shik=np.pi,taike=np.pi/2).items(): img(one(name,-.45,roll,200,40.,0,1)).save(f"{OUT}/f_{name}_{k}.png"); print(name,k,flush=True)
    if job=="skins":
        S=Image.new("RGBA",(800,200*len(names)))
        for j,name in enumerate(names):
            for i,k in enumerate(("buk","alshy","shik","taike")): S.paste(Image.open(f"{OUT}/f_{name}_{k}.png"),(i*200,j*200))
        S.save(f"{OUT}/skins.webp",quality=78,alpha_quality=60,method=6); print(os.path.getsize(f"{OUT}/skins.webp")//1024,"KB")
