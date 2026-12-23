"""brick, fire and rocket for the samples. usage: objs.py brick N | fire | rocket [scale]"""
import sys, numpy as np
from march import *
try: Z=float(sys.argv[3])
except Exception: Z=1
def shade(D,w,h,span,off=(0,0),d0=.62,sun=SUN,blur=0):
    im,lm=render(D,lambda p,N,ao:(np.zeros((len(p),3),F),0,1,np.zeros((len(p),3),F)),w,h,span,off=off,ss_=1,relax=.9,sun=sun,floor=lambda q,light:np.repeat((1-light(sun*300,11)[1])[:,None],3,1))
    a=np.zeros((h,w,4),F); a[...,3]=np.maximum(lm[...,0],0)*d0; hit=im[...,3]>.5; a[hit,3]=d0; return a
def segs(p,A,B_):
    m=np.full(len(p),9.,F); k=np.zeros(len(p),int)
    for i,(a,b) in enumerate(zip(A,B_)): ba=b-a; h=np.clip((p-a)@ba/(ba@ba),0,1); d=np.linalg.norm(p-a-h[:,None]*ba,axis=1); q=d<m; m[q]=d[q]; k[q]=i
    return m,k
def brick(n,part=''):
    """a sun-dried brick: clay, straw, chipped corners"""
    g=np.random.RandomState(40+n); b=(8.6,6.4,4.4); yaw=g.uniform(-.07,.07); R=rotz(yaw); C=V(0,0,b[2])
    chips=[]
    for i in range(9):                                       # shallow breaks along the edges: the centre lies outside the brick
        r=g.uniform(1.2,3.0); o=r*g.uniform(.45,.72); sx,sy=g.choice([-1,1],2); e=g.randint(4); u=g.uniform(-.8,.8)
        c=[V(u*b[0],sy*(b[1]+o*.7),b[2]+o*.7),V(sx*(b[0]+o*.7),u*b[1],b[2]+o*.7),V(sx*(b[0]+o*.6),sy*(b[1]+o*.6),b[2]+o*.5),V(sx*(b[0]+o*.6),sy*(b[1]+o*.6),b[2]*u)][e]; chips.append((c,r))
    A=[];E=[]
    for i in range(95):
        f=g.randint(3); u,v=g.uniform(-.95,.95,2); c=[V(u*b[0],v*b[1],b[2]),V(u*b[0],b[1],v*b[2]),V((1 if u>0 else -1)*b[0],v*b[1],u*b[2])][f]; t=g.uniform(0,np.pi); l=g.uniform(.5,1.7); d=[V(np.cos(t),np.sin(t),.06),V(np.cos(t),.05,np.sin(t)),V(.05,np.cos(t),np.sin(t))][f]*l; A.append(c-d); E.append(c+d)
    def sd(q):
        d=rbox(q,(0,0,0),b,.8)+.75*(vnoise(q*.23+n*9)-.5)+.42*(vnoise(q*.6+n)-.5); w=1.3*(vnoise(q*.8+n*3)-.5)
        for c,r in chips: d=smax(d,-(np.linalg.norm((q-c)*V(1,1.2,1.1),axis=1)-r+w),.25)
        return d
    D=lambda p:sd((p-C)@R)*.85
    def bump(p): q=(p-C)@R; m,_=segs(q,A,E); return .34*(fbm(q*1.1,4)-.5)+.10*ss(.22,.05,m)-.09*ss(.60,.78,fbm(q*1.5+20,2))-.16*cr(q)
    def cr(q): x=np.abs(fbm(q*V(.28,.28,.28)+n*5+.5*vnoise(q*1.3)[:,None],2)-.5); return ss(.011,.002,x)*ss(.60,.70,fbm(q*.17+n*7,2))
    def mat(p,N,ao):
        q=(p-C)@R; m,k=segs(q,A,E); big=fbm(q*.25+n*3,3); f=fbm(q*1.9,4); a=V(.74,.50,.30)*(1+.5*(big[:,None]-.5)+.55*(f[:,None]-.5)); a=a*(1-.16*np.clip(-N[:,2]+.2,0,1))[:,None]
        fresh=np.zeros(len(q),F)
        for c,r in chips: fresh=np.maximum(fresh,ss(.35,.05,np.abs(np.linalg.norm((q-c)*V(1,1.2,1.1),axis=1)-r)))
        a=a*(1-fresh[:,None])+a*V(1.22,1.10,.95)*fresh[:,None]; st=ss(.17,.07,m); hue=(k%5)/5; a=a*(1-st[:,None])+(V(.86,.70,.38)*(1-hue[:,None]*.35))*st[:,None]; a=a*(1-.55*cr(q))[:,None]; dust=ss(.75,1,N[:,2])*ss(.45,.7,f)*.25; a=a*(1-dust[:,None])+V(.80,.64,.44)*dust[:,None]; return a,.03,8,0*a
    if part: return shade(D,150,120,36.,off=(3,b[2]*(1-.84**2)**.5-2))
    return render(D,mat,int(330*Z),int(330*Z),24.,off=(0,b[2]*(1-.84**2)**.5),bump=bump,relax=.8,sky=(.46,.46,.50),ground=(.42,.34,.27))
def fire(part):
    """a hearth of stones, charred logs, coals; the light on the ground is a layer of its own"""
    g=np.random.RandomState(5); st=[]
    for i in range(11): a=i/11*2*np.pi+g.uniform(-.1,.1); st.append((V(np.cos(a)*7.6,np.sin(a)*7.6,g.uniform(.5,1.)),V(g.uniform(1.8,2.5),g.uniform(1.3,1.8),g.uniform(1.0,1.5)),a+1.57+g.uniform(-.4,.4)))
    logs=[(V(np.cos(a)*5.6,np.sin(a)*5.6,.7),V(-np.cos(a)*1.1,-np.sin(a)*1.1,z),r) for a,z,r in [(.5,4.0,.95),(1.75,4.6,.85),(2.9,4.3,1.0),(4.2,3.9,.9),(5.5,4.7,.8)]]; coal=[(V(*(g.randn(2)*2.4),.25),g.uniform(.45,.85)) for _ in range(60)]
    def stones(p):
        m=np.full(len(p),99.,F)
        for c,r,a in st: m=np.minimum(m,ell((p-c)@rotz(a),(0,0,0),r))
        return m+.95*np.abs(vnoise(p*.52)-.5)+.75*(vnoise(p*.37+4)-.5)+.25*(vnoise(p*1.5)-.5)-.1
    def wood(p): m=np.full(len(p),99.,F);
    def wood(p):
        m=np.full(len(p),99.,F)
        for a,b,r in logs: m=np.minimum(m,capsule(p,a,b,r,r*.8))
        return m+.22*(vnoise(p*1.4)-.5)
    def coals(p):
        m=np.full(len(p),99.,F)
        for c,r in coal: m=np.minimum(m,np.linalg.norm((p-c)*V(1,1,1.25),axis=1)-r)
        return m+.18*(vnoise(p*2.2)-.5)
    D=lambda p:np.minimum(np.minimum(stones(p),wood(p)),np.minimum(coals(p),99))*.85
    def bump(p): w=wood(p)<np.minimum(stones(p),coals(p)); return np.where(w,.30*(fbm(p*V(1.6,1.6,1.6),3)-.5)-.18*ss(.05,.0,np.abs(fbm(p*1.1+3,2)-.5)),.18*(fbm(p*1.5,4)-.5))
    def mat(p,N,ao):
        s,w,c=stones(p),wood(p),coals(p); i=np.argmin(np.stack([s,w,c]),0); f=fbm(p*1.3,4)[:,None]; r=np.linalg.norm(p[:,:2],axis=1); a=np.where((i==0)[:,None],V(.56,.50,.47)*(1+.9*(f-.5)),np.where((i==1)[:,None],V(.30,.18,.11)*(1+.7*(f-.5)),V(.10,.07,.07)))
        soot=(i==0)*ss(8.4,5.6,r)*.6; a=a*(1-soot)[:,None]; char=(i==1)*ss(5.2,2.2,r); a=a*(1-.85*char)[:,None]
        gl=np.abs(fbm(p*1.5+9,3)-.5); cool=ss(3.2,6.5,r); hot=np.where(i==2,(ss(.20,.02,gl)*.85+.16)*(1-.75*cool),np.where(i==1,char*ss(.055,.0,gl)*.9,0)); em=np.stack([hot*1.6,hot**1.7*.75,hot**3*.22],-1); return a,.04,9,em
    P=[((-.6,.2,8.5),(1,.50,.18),3.6),((1.2,1.0,2.4),(1,.36,.09),2.0)]; night=dict(sunc=(.16,.17,.27),sky=(.13,.13,.24),ground=(.10,.06,.05))
    def floor(q,light):
        o=np.zeros((len(q),3),F)
        for pos,c,pw in P: r,s=light(pos); o+=(pw*(.12+.88*s)*(pos[2]/r)**.55/(1+(r/7.5)**2)**1.25)[:,None]*V(*c)
        o*=(.72+.56*fbm(q*V(.5,.5,1),3))[:,None]; o*=ss(33,16,np.linalg.norm(q[:,:2],axis=1))[:,None]; return o*1.0
    if part=="glow": return render(D,mat,150,134,66.,off=(0,1.),floor=floor,relax=.9,ss_=1,**night)[1]
    return render(D,mat,int(350*Z),int(292*Z),24.,off=(0,1.6),bump=bump,point=P,relax=.85,**night)
def flame(w=420,h=560,seed=3,t=0.):
    """tongues of flame torn by a rising noise; colours follow the heat. The picture is light: it is added to what lies under it"""
    x,y=np.meshgrid(((np.arange(w)+.5)/w-.5)*1.25,1.30-(np.arange(h)+.5)/h*1.60)
    def N(sx,sy,k,o=4):
        n=fbm(np.stack([x*sx+k,y*sy-t*2,np.full_like(x,seed+t*.5)],-1).reshape(-1,3).astype(F),o).reshape(h,w); return (n-n.mean())/n.std()
    up=np.clip(y+.12,0,None); X=x+.075*N(1.6,2.0,40,2)*up**.8+.030*N(5,4.2,60,3)*up; r=np.random.RandomState(seed); tot=np.zeros_like(x); rip=N(6.5,2.6,0); big=N(3.0,1.6,20)
    for cx,wd,ht,p in [(.0,.20,1.02,1),(-.17,.13,.66,1),(.17,.14,.76,1),(-.07,.13,.86,.8),(.27,.07,.40,.8),(-.28,.08,.42,.8),(.09,.10,.95,.6)]:
        v=np.clip((y+.17)/(ht+.17),0,1.2); wid=wd*np.clip(1-v,0,1)**.85*(1+1.1*v)*(.35+.65*ss(-.04,.22,v))+1e-3; c=cx*(1-.35*v); b=1-(np.abs(X-c)/wid)**1.7; tot+=p*np.clip(b+.20*rip*(.4+v)+.12*big,0,1.3)*np.clip(1.15-v,0,1)**.55*ss(1.02,.86,v)
    I=np.clip(tot*(.72+.17*rip),0,None); base=ss(-.24,-.06,y); I=I*base
    im=np.stack([1.25*ss(.0,.62,I),.92*ss(.12,1.35,I)**1.05,.62*ss(.75,2.1,I)**1.5],-1)
    s=np.random.RandomState(seed)
    for _ in range(13): cx=s.normal(0,.17); cy=s.uniform(.75,1.25); rr=s.uniform(.003,.0075); d=np.hypot(x-cx,(y-cy)*.62)/rr; im+=np.exp(-d*d)[...,None]*V(1.3,.75,.25)
    return np.clip(im,0,1)
def rocket(part=""):
    """a rocket on its pad beside a steel tower: metal sheets, rivets, frost, soot"""
    Rk=V(0,0,0); T=V(7.4,-6.6,0); cen=V(1.6,-1.6,0); ta=.5
    def prof(z): return 3.0-3.0*np.clip((z-34)/12.5,0,1)**1.9+.35*ss(28.4,29.1,z)*ss(35,34,z)
    def body(p): r=np.hypot(p[:,0],p[:,1]); return np.maximum(np.maximum((r-prof(p[:,2]))*.86,1.2-p[:,2]),p[:,2]-46.5)
    def boost(p):
        a=np.arctan2(p[:,1],p[:,0])-ta; k=np.pi/2; a=(a+k/2)%k-k/2; r=np.hypot(p[:,0],p[:,1]); x=r*np.cos(a); y=r*np.sin(a); z=p[:,2]; t=np.clip((z-1.5)/21,0,1); return np.maximum((np.hypot(x-(5.0-2.6*t),y)-(2.15*(1-t**1.7)+.12))*.88,np.maximum(1.3-z,z-22.4))
    def bell(p): 
        a=np.arctan2(p[:,1],p[:,0])-ta; k=np.pi/2; a=(a+k/2)%k-k/2; r=np.hypot(p[:,0],p[:,1]); return np.maximum(np.hypot(r*np.cos(a)-5,r*np.sin(a))-1.5+.25*(p[:,2]-1),np.abs(p[:,2]-1.3)-.6)
    def tower(p):
        q=p-T; h=33.; z=q[:,2]; u=np.abs(q[:,:2]); w=2.1; legs=np.linalg.norm(u-w,axis=1)-.27; c=4.2; zz=(z%c)/c; tri=np.abs(zz*2-1); o=np.maximum(u[:,0],u[:,1]); face=np.abs(o-w); al=np.where(u[:,0]>u[:,1],q[:,1],q[:,0]); ring=np.hypot(face,(np.minimum(zz,1-zz))*c)-.20; di=np.hypot(face,(np.abs(al)-w*tri)*.8)-.15; m=np.minimum(legs,np.where(np.abs(al)<w+.2,np.minimum(ring,di*.8),9)); m=np.maximum(m,z-h); m=np.maximum(m,-z)
        for za in (14.7,27.3): m=np.minimum(m,rbox(p,(4.6,-4.2,za),(.5,2.6,.35),.1))
        return np.minimum(m,rbox(p,(T[0],T[1],h+.3),(2.7,2.7,.35),.1))
    def pad(p): r=np.hypot(p[:,0]-cen[0],p[:,1]-cen[1]); return np.maximum(np.maximum(r-11.4,p[:,2]-.9),-.6-p[:,2])
    fs=[pad,tower,bell,boost,body]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def bump(p):
        i=np.argmin(np.stack([f(p) for f in fs]),0); z=p[:,2]; a=np.arctan2(p[:,1],p[:,0]); sz=np.abs((z%4.6)-2.3); sa=np.abs(((a+.3*np.floor(z/4.6))/(2*np.pi)*7)%1-.5); seam=np.maximum(ss(.11,.03,sz),ss(.022,.006,sa)); riv=ss(.13,.05,np.hypot(sz-.32,(((a*3.0)%.62)-.31)))
        m=-.11*seam+.07*riv+.05*(vnoise(p*V(.8,.8,.25))-.5); return np.where(i>=3,m,np.where(i==0,.10*(fbm(p*1.4,4)-.5)-.16*ss(.07,.0,np.abs(((p[:,0]-cen[0])%7.2)-3.6)),0))
    def mat(p,N,ao):
        i=np.argmin(np.stack([f(p) for f in fs]),0); z=p[:,2]; a=np.arctan2(p[:,1],p[:,0]); n=fbm(p*.7,4); st=fbm(np.stack([a*7,z*.22,a*0],-1)+3,3); W=lambda c:V(*c)[None]
        al=np.where((i==4)[:,None],W((.80,.81,.80)),W((.62,.64,.66))); red=W((.66,.13,.075)); al=np.where(((i==4)&(z>38.6))[:,None],red,al); al=np.where(((i==3)&(z<9)&(z>4.6))[:,None],red,al); bd=(i==4)&(np.abs(z-24.8)<2.6); al=np.where(bd[:,None],W((.03,.42,.47)),al)
        sf=N[:,1]<0; d=np.hypot((a-1.57)*3,(z-24.8)); al=np.where((bd&(d<1.35))[:,None],W((.93,.68,.12)),al); al=np.where(((i==4)&(np.abs(z-34.2)<.45))[:,None],W((.12,.13,.15)),al); al=np.where(((i==4)&(np.abs(z-19.4)<.35))[:,None],W((.2,.21,.23)),al)
        al=al*(1+.45*(n-.5)+.30*(st-.5))[:,None]; soot=(i>=3)*np.clip(ss(13,1.5,z)*(.35+.9*st),0,.85); al=al*(1-soot[:,None])+W((.07,.065,.06))*soot[:,None]; fr=(i==4)*ss(12,16,z)*ss(24,21,z)*ss(.44,.60,n+.25*(st-.5)); al=al*(1-fr[:,None])+W((.93,.97,1))*fr[:,None]
        ru=fbm(p*1.1+7,4); al=np.where((i==1)[:,None],W((.50,.13,.07))*(1-.6*ss(.5,.62,ru))[:,None]+W((.20,.12,.08))*.6*ss(.5,.62,ru)[:,None],al); al=np.where((i==2)[:,None],W((.16,.14,.13)),al)
        rr=np.hypot(p[:,0]-cen[0],p[:,1]-cen[1]); an=np.arctan2(p[:,1]-cen[1],p[:,0]-cen[0]); pc=W((.44,.45,.47))*(1+.7*(n-.5))[:,None]; hz=((an/(2*np.pi)*26)%1<.5); pc=np.where((rr>10.1)[:,None],np.where(hz[:,None],W((.80,.56,.08)),W((.07,.07,.08)))*(.75+.5*n)[:,None],pc); b0=ss(9,3,np.hypot(p[:,0],p[:,1])+3*(n-.5)); pc=pc*(1-.8*b0)[:,None]; al=np.where((i==0)[:,None],pc,al)
        return al,np.where(i>=3,.42*(1-soot)*(1-.7*fr),np.where(i==1,.12,.05)),np.where(i>=3,38,14),0*al
    off=(4.2,14.)
    if part: return shade(D,240,240,70.,off=(14,6),d0=.6,sun=norm(V(-.60,-.10,.95)))
    return render(D,mat,int(360*Z),int(480*Z),34.,off=off,bump=bump,relax=.8,sun=norm(V(-.60,.02,.74)),sunc=(1.22,1.16,1.06),sky=(.40,.46,.58))
def puffs(w,h,P,seed=1):
    """steam: soft balls with torn edges, lit from the upper left"""
    x,y=np.meshgrid(np.arange(w)+.5,np.arange(h)+.5); out=np.zeros((h,w,4),F); n=fbm(np.stack([x*.05,y*.05,0*x+seed],-1).reshape(-1,3).astype(F),5).reshape(h,w)-.5; n2=fbm(np.stack([x*.022,y*.022,0*x+seed+9],-1).reshape(-1,3).astype(F),4).reshape(h,w)-.5
    for cx,cy,r,al in P:
        dx=(x-cx)/r+1.2*n2; dy=(y-cy)/r+1.2*n; d=np.hypot(dx,dy); a=ss(1.02,.35,d+.9*n)*al; l=np.clip(.78-.24*(dx*.62+dy*.78)+.75*n,.45,1.1); c=V(.70,.76,.88)*l[...,None]+V(.26,.22,.15)*(l[...,None]**2); A=a+out[...,3]*(1-a); out[...,:3]=(c*a[...,None]+out[...,:3]*(out[...,3]*(1-a))[...,None])/np.maximum(A,1e-4)[...,None]; out[...,3]=A
    return np.clip(out,0,1)
def steam():
    g=np.random.RandomState(8); P=[]
    for i in range(46): t=g.uniform(-1,1); P.append((240+t*165+g.normal(0,12),140-g.uniform(0,60)*abs(t)**.7,g.uniform(24,50)*(1-.2*abs(t)),g.uniform(.45,.9)*(1-.4*abs(t))))
    a=puffs(480,230,sorted(P,key=lambda p:p[1])); y,x=np.mgrid[0:230,0:480]; a[...,3]*=ss(0,26,y)*ss(229,196,y)*ss(0,40,x)*ss(479,440,x); return a
if __name__=="__main__":
    k=sys.argv[1]
    if k=="brick": img(brick(int(sys.argv[2]))).save(f"out/brick{sys.argv[2]}.png")
    if k=="hearth": img(fire("")).save("out/hearth.png")
    if k=="glow": img(fire("glow")).resize((600,536),Image.BICUBIC).save("out/glow.png")
    if k=="flame": [img(flame(seed=int(sys.argv[2])+k)).save(f"out/flame{k}.png") for k in range(3)]
    if k=="bone":                      # objs.py bone x px : every cell the scenes ask for (cells.json), a share of them per process
        import json; from asyk import one
        L=json.load(open("cells.json")); n,m=map(int,sys.argv[2].split("/")); px=int(sys.argv[3])
        for q in L[n::m]:
            d,y,r=q.split(":"); a=one({"red":"red","bone":"bone","bronze":"bronze"}[d],int(y)*2*np.pi/24,int(r)*2*np.pi/12,px,42.,ctr=0); (a if hasattr(a,"save") else img(a)).save(f"out/c_{d}_{y}_{r}.png")
    if k=="rocket": img(rocket()).save("out/rocket.png")
    if k=="rocketsh": img(rocket("s")).save("out/rocketsh.png")
    if k=="bricksh": img(brick(0,"s")).save("out/bricksh.png")
    if k=="steam": img(steam()).save("out/steam.png")
