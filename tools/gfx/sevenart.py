"""«Жеті қазына»: the seven treasures of the steppe, each a small statuette on the same stand, under the light of the asyks. Our own figures. usage: sevenart.py OUTDIR [NAME...]"""
import sys
from cityart import *
import cityart
from chestart import goldm, gold, horn
SE=.36
def sm(k,*fs):
    def d(p):
        o=fs[0](p)
        for f in fs[1:]: o=smin(o,f(p),k)
        return o
    return d
def cap(a,b,r,r2=None): return lambda p:capsule(p,a,b,r,r2)
def chain(pts):
    """a limb: (x,y,z,r) one after another"""
    return [cap(a[:3],b[:3],a[3],b[3]) for a,b in zip(pts,pts[1:])]
def cap1(g): return g
def turq(own=.10): return plain((.10,.66,.64),1.2,50,.3,own)
def coral(): return plain((.86,.16,.10),1.0,44,.3,.06)
def oldgold(c=(1,.72,.30),k=.70):
    """gold with dark places in the hollows, so that the shape can be read"""
    def m(p,N,ao): f=fbm(p*.8,3); return tone(c,f,.32)*k*(.45+.55*ss(.35,.95,ao))[:,None],1.15,38,chrome(N,cityart.FV,V(1,.78,.40),(0,0,0))*.24*ao[:,None]
    return m
def silver(): return steel((.86,.88,.94),1.4)
def stand(R=8.6):
    """dark wood, a golden rim and turquoise in it"""
    G=goldm(); T=turq(); a=lambda p:np.arctan2(p[:,1],p[:,0])
    rim=lambda p:np.hypot(np.hypot(p[:,0],p[:,1])-R,p[:,2]-2.05)-.42
    gems=lambda p:(lambda t:np.linalg.norm(np.stack([np.hypot(p[:,0],p[:,1])-R-.1,(t-np.round(t/.5236)*.5236)*R,p[:,2]-1.0],-1),axis=1)-.52)(a(p))
    beads=lambda p:(lambda t:np.linalg.norm(np.stack([np.hypot(p[:,0],p[:,1])-R-.05,(t-.2618-np.round((t-.2618)/.5236)*.5236)*R,p[:,2]-1.0],-1),axis=1)-.30)(a(p))
    return [(lambda p:rev(p,[(0,R+.5),(.5,R+.5),(.9,R-.1),(1.7,R-.1),(2.1,R),(2.3,R-.1)]),wood((.36,.14,.08),0),"wood"),(rim,G),(lambda p:np.hypot(np.hypot(p[:,0],p[:,1])-R-.55,p[:,2]-.25)-.32,G),(gems,T),(beads,coral())]
def grass():
    f=lambda p:np.maximum(np.hypot(p[:,0],p[:,1])-7.6,np.abs(p[:,2]-2.35)-.25-.25*fbm(p*.6,3)); return (f,stone((.62,.52,.36)),"stone")
# ---------- Жүйрік ат
def horse():
    G=oldgold(); D=oldgold((.95,.56,.20),.55)
    body=sm(1.0,eg((0,0,12.2),(5.4,2.2,2.5)),eg((3.7,0,12.7),(2.7,2.05,2.7)),eg((-3.9,0,12.6),(2.8,2.25,2.7)),*chain([(4.6,0,13.6,2.0),(6.6,0,16.4,1.45),(8.3,0,18.4,1.05)]))
    head=sm(.45,*chain([(8.0,0,18.5,1.15),(9.6,0,17.5,.85),(11.1,0,16.4,.62)]),eg((8.7,0,17.7),(1.1,.85,1.15)))
    legs=[f for q in ([(4.6,1.2,11.4,1.35),(8.0,1.3,10.2,.78),(10.6,1.3,8.2,.46),(11.4,1.3,7.4,.55)],[(4.0,-1.2,11.2,1.35),(6.8,-1.3,8.6,.76),(4.9,-1.3,6.8,.45),(4.3,-1.3,6.9,.5)],[(-4.6,1.2,11.6,1.6),(-6.6,1.3,8.4,.85),(-9.4,1.3,7.2,.5),(-10.8,1.3,5.8,.44),(-11.3,1.3,5.5,.55)],[(-4.2,-1.2,11.4,1.6),(-4.6,-1.3,7.9,.82),(-7.4,-1.3,6.3,.48),(-8.6,-1.3,4.9,.44),(-9.1,-1.3,4.7,.55)]) for f in chain(q)]
    ears=[cap((8.0,m*.45,19.2),(7.8,m*.6,20.5),.36,.10) for m in (-1,1)]
    mane=[cap((8.1-.42*i,0,19.1-.62*i),(5.4-.55*i,.25*np.sin(i*2),18.8-.72*i),.62,.14) for i in range(9)]
    tail=[f for y in (-.5,0,.5) for f in chain([(-6.2,0,13.7,.60),(-7.8,y*.5,14.9,.62),(-9.6,y,15.0+y*.4,.58),(-11.6,y*1.4,14.2+y*.9,.46),(-13.6,y*1.6,13.2+y*1.7,.10)])]
    g=np.random.RandomState(5); post=[]
    for k in range(24):
        a=g.uniform(-1,1); x=a*3.0+g.uniform(-.5,.5); y=g.uniform(-1.4,1.8); h=g.uniform(6.6,8.6)-abs(a)*2.2; b=g.uniform(-2.6,-1.0); post+=chain([(x,y,2.2,.26),(x+b*.25,y,2.2+h*.55,.24),(x+b,y,2.2+h,.10)])
    sad=lambda p:np.maximum(sm(.6,eg((-.1,0,12.5),(2.9,2.5,2.6)),eg((-1.9,0,15.0),(.5,1.4,.8)),eg((1.5,0,15.0),(.45,1.2,.8)))(p),11.4-p[:,2])
    return stand()+[grass(),(sm(.7,body,head,*legs),G),(sm(.25,*ears),G),(sm(.35,*mane),D),(sm(.4,*tail),D),(lambda p:np.minimum.reduce([f(p) for f in post]),D),(sad,deco(plain((.72,.10,.08),.5,20),(lambda p,N:np.abs(p[:,2]-12.0)<.32,(1,.74,.30)))),(eg((8.95,.86,18.05),(.24,.16,.24)),turq()),(rods(((9.7,.86,17.3),(9.7,-.86,17.3),.2)),turq())]
# ---------- Құмай тазы
def hound():
    G=oldgold((1,.74,.34)); D=oldgold((.95,.56,.20),.55)
    body=sm(1.1,eg((2.6,0,10.9),(3.0,1.7,2.7)),eg((-.9,0,12.0),(3.6,1.2,1.45)),eg((-3.9,0,11.6),(2.1,1.55,2.1)),*chain([(4.0,0,12.6,1.35),(6.0,0,15.4,1.0),(6.9,0,16.8,.95)]))
    head=sm(.4,eg((7.2,0,17.2),(1.4,.95,1.05)),*chain([(7.4,0,17.2,.85),(9.4,0,16.6,.56),(11.2,0,16.1,.38)]))
    legs=[f for q in ([(3.6,.95,9.6,.95),(3.7,1.0,6.6,.52),(3.9,1.0,3.4,.36),(4.6,1.0,3.0,.42)],[(3.0,-.95,9.6,.95),(5.6,-1.0,8.0,.5),(5.2,-1.0,5.8,.36),(5.6,-1.0,5.3,.4)],[(-4.2,1.0,11.0,1.45),(-3.0,1.05,8.0,.72),(-5.6,1.05,5.8,.40),(-5.4,1.05,3.3,.34),(-4.7,1.05,3.0,.42)],[(-4.4,-1.0,11.0,1.45),(-4.4,-1.05,7.8,.72),(-7.2,-1.05,6.0,.40),(-7.2,-1.05,3.3,.34),(-6.5,-1.05,3.0,.42)]) for f in chain(q)]
    tail=chain([(-5.6,0,12.0,.55),(-7.2,0,10.6,.44),(-8.9,0,10.1,.40),(-10.4,0,10.8,.36),(-11.2,0,12.1,.32),(-11.0,0,13.4,.28),(-10.1,0,14.0,.24),(-9.3,0,13.6,.20),(-9.2,0,12.9,.14)])
    ears=[sm(.4,*chain([(6.7,m*.75,17.7,.5),(6.0,m*1.25,16.2,.62),(5.7,m*1.35,14.5,.42)])) for m in (-1,1)]
    collar=lambda p:(lambda q:np.hypot(np.hypot(q[:,1],q[:,2]*.95+q[:,0]*.0)-1.18,q[:,0])-.28)((p-V(5.25,0,14.35))@np.array([[.56,0,-.83],[0,1,0],[.83,0,.56]],F).T)
    return stand()+[grass(),(sm(.6,body,head,*legs,*tail),G),(lambda p:np.minimum(ears[0](p),ears[1](p)),D),(collar,plain((.74,.10,.08),.8,26)),(eg((6.2,.95,13.6),(.42,.42,.42)),turq()),(eg((7.95,.78,17.5),(.22,.16,.22)),turq())]
# ---------- Қыран бүркіт
def eagle():
    G=oldgold(); D=oldgold((.95,.56,.20),.55); P=[]
    body=sm(.9,eg((0,0,10.6),(2.3,1.9,3.9)),eg((0,.5,14.6),(1.45,1.45,1.6)))
    beak=sm(.2,cap((0,1.5,14.7),(0,2.6,14.4),.62,.40),cap((0,2.6,14.4),(0,2.9,13.6),.36,.10))
    arms=[sm(.5,*chain([(m*1.4,-.1,12.6,1.25),(m*5.0,-.5,15.6,1.0),(m*7.8,-.7,17.6,.7)])) for m in (-1,1)]
    def feathers(row,n,l0,l1,y,w):
        L=[]
        for m in (-1,1):
            for i in range(n):
                t=i/(n-1); bx0=(1.6+6.4*t) if row else (1.4+5.6*t); bz=12.6+5.2*t; an=np.interp(t,[0,.5,1],[-1.45,-1.05,-.02 if row else -.35]); l=(l0+(l1-l0)*t)*(1-.34*max(0,t-.62)/.38); L.append(((m*bx0,y,bz),(m*(bx0+np.cos(an)*l),y-.25,bz+np.sin(an)*l),w,w*.42))
        def d(p):
            o=np.full(len(p),99.,F); q=p*V(1,2.1,1)
            for a,b,r,r2 in L: o=np.minimum(o,capsule(q,(a[0],a[1]*2.1,a[2]),(b[0],b[1]*2.1,b[2]),r,r2))
            return o*.62
        return d
    tail=lambda p:np.minimum.reduce([capsule(p*V(1,1.8,1),(x*.4,-.9*1.8,7.6),(x*1.5,-1.0*1.8,3.4),.8,.55) for x in (-1.6,-.8,0,.8,1.6)])*.7
    legs=[f for m in (-1,1) for f in chain([(m*1.1,.4,8.2,1.0),(m*1.35,.7,6.2,.62),(m*1.35,.9,4.8,.36)])+[cap((m*1.35,.9,4.7),(m*1.35+k,1.9-abs(k)*.5,4.3),.32,.16) for k in (-.7,0,.7)]]
    rock=lambda p:ell(p,(0,0,2.8),(4.2,3.2,2.0))+.8*(fbm(p*.45+4,3)-.5)
    chest=lambda p,N:(np.sin(p[:,0]*3.4+np.floor(p[:,2]/.8)*1.57)*np.cos(p[:,2]*3.9)>.35)&(p[:,1]>.6)&(p[:,2]<13)
    return stand()+[grass(),(rock,stone((.50,.46,.42)),"stone"),(sm(.35,body),deco(G,(chest,(.55,.30,.10)))),(sm(.4,arms[0]),G),(sm(.4,arms[1]),G),(feathers(1,9,6.6,6.9,-1.0,1.28),D),(feathers(0,8,3.9,3.6,-.45,1.10),G),(tail,D),(sm(.25,*legs),plain((1,.74,.22),1,30)),(beak,plain((.98,.80,.34),1.1,34)),(eg((-.72,1.62,15.1),(.27,.2,.27)),turq()),(eg((.72,1.62,15.1),(.27,.2,.27)),turq())]
# ---------- Ер жігіт: the helmet, the shield and the sabre of a brave man
def brave():
    G=goldm(); S=steel((.80,.84,.92),1.4); H=V(0,1.6,0)
    dome=lambda p:rev(p-H,[(7.6,4.75),(9.4,4.75),(11.6,4.2),(13.6,2.9),(15.2,1.45),(16.6,.62),(17.6,.42)])
    ribs=lambda p:(lambda q,a:np.maximum(rev(q,[(7.6,4.95),(9.4,4.98),(11.6,4.42),(13.6,3.1),(15.2,1.62),(16.6,.72)]),np.abs(a-np.round(a/1.0472)*1.0472)*np.hypot(q[:,0],q[:,1])-.30))(p-H,np.arctan2(p[:,1]-1.6,p[:,0]))
    band=lambda p:np.maximum(np.abs(np.hypot(p[:,0],p[:,1]-1.6)-4.85)-.32,np.abs(p[:,2]-8.2)-.95)-.08
    mail=lambda p:(lambda r,a:np.maximum(np.maximum(np.abs(r-4.7-.18*(7.6-p[:,2]))-.22,np.abs(p[:,2]-5.3)-2.5),2.1-np.abs(p[:,0])-99*(p[:,1]<1.6))*.8)(np.hypot(p[:,0],p[:,1]-1.6),0)
    rings=lambda p,N:(np.sin(p[:,2]*7.5)*np.sin(np.arctan2(p[:,1]-1.6,p[:,0])*34+np.floor(p[:,2]*2.39)*3.14)>.15)
    nose=lambda p:rbox(p,(0,6.55,6.5),(.42,.26,2.1),.2); tip=eg((0,1.6,17.9),(.62,.62,.85))
    sh=lambda p:(lambda r:np.maximum(r-8.0,np.abs(p[:,1]+3.6-.045*(64-r*r)*.45)-.42)*.85)(np.hypot(p[:,0],p[:,2]-10.8)); rim=lambda p:np.hypot(np.hypot(p[:,0],p[:,2]-10.8)-7.9,p[:,1]+3.5)-.55
    star=lambda p,N:(lambda r,a:(np.abs(r-5.9-.55*np.cos(a*8))<.42)|((r>3.4)&(r<4.0)))(np.hypot(p[:,0],p[:,2]-10.8),np.arctan2(p[:,2]-10.8,p[:,0]))
    th=np.linspace(0,1,15); blade=[(9.8-19.5*t,-5.0,4.2+15.5*t+2.4*np.sin(np.pi*t),.78-.42*t**3) for t in th]
    def bl(p): q=p*V(1,2.4,1); return np.minimum.reduce([capsule(q,(a[0],a[1]*2.4,a[2]),(b[0],b[1]*2.4,b[2]),a[3],b[3]) for a,b in zip(blade,blade[1:])])*.5
    hilt=[(rods(((9.8,-5,4.2),(12.6,-5,3.1),.62)),plain((.30,.12,.08),.5,20)),(rods(((8.6,-5,2.7),(10.6,-5,5.9),.45)),G),(eg((13.0,-5,2.9),(.85,.7,.85)),G)]
    plume=[cap((0,1.6,18.4),(1.0+.9*k,1.6,21.0+.3*k),.30,.62) for k in (-1,0,1)]
    return stand()+[(sh,deco(plain((.58,.10,.08),.35,16),(star,(1,.74,.30)))),(rim,G),(bl,S),*hilt,(dome,S,"dent"),(ribs,G),(band,deco(G,(lambda p,N:np.abs(np.abs(p[:,2]-8.2)-.62)<.1,(.40,.20,.08)))),(mail,deco(steel((.60,.63,.70),1.0),(rings,(.20,.21,.25)))),(nose,G),(tip,G),(sm(.4,*plume),cloth((.80,.10,.08)),"cloth"),(lambda p:np.minimum.reduce([ell(p,(np.sin(a)*5.15,1.6+np.cos(a)*5.15,8.2),(.55,.55,.55)) for a in (-1.05,-.52,.52,1.05)]),turq()),(eg((0,6.8,9.0),(.62,.4,.62)),coral())]
# ---------- Сұлу әйел: сәукеле, the high headdress of a bride
def bride():
    G=goldm(); RED=(.70,.07,.08); C=V(0,.4,0); prof1=[(5.0,4.7),(6.4,4.75),(9.0,4.25),(13.0,3.15),(17.2,2.15),(18.4,2.05)]
    cone1=lambda p:rev(p-C,prof1); an=lambda p:np.arctan2(p[:,1]-.4,p[:,0]); rad=lambda z,e=0:np.interp(z,[q[0] for q in prof1],[q[1] for q in prof1])+e
    def ring(z,r,e=.05): return lambda p:np.hypot(np.hypot(p[:,0],p[:,1]-.4)-rad(z,e),p[:,2]-z)-r
    def studs(z,n,r,o=0): return lambda p:(lambda a:np.linalg.norm(np.stack([np.hypot(p[:,0],p[:,1]-.4)-rad(z,.12),(a-o-np.round((a-o)/(2*np.pi/n))*(2*np.pi/n))*rad(z),p[:,2]-z],-1)*V(1.7,1,1),axis=1)*.6-r*.6)(an(p))
    fur=lambda p:np.hypot(np.hypot(p[:,0],p[:,1]-.4)-4.75,(p[:,2]-5.3)*.9)-1.05-.35*(vnoise(p*2.2)-.5)
    curl=lambda p,N:(lambda u,v:np.abs(np.hypot(u-np.round(u/2.4)*2.4,v)-.72)<.17)(an(p)*rad(p[:,2]),p[:,2]-11.2)
    veil=lambda p:(lambda r,R0:np.maximum(np.maximum(np.abs(r-R0-.22*np.sin(an(p)*15))-.14,p[:,1]-.2),np.maximum(2.6-p[:,2],p[:,2]-18.2))*.55)(np.hypot(p[:,0],p[:,1]-.4),2.5+.27*(18.2-p[:,2])+.010*(18.2-p[:,2])**2)
    def white(p,N,ao): a=tone((.98,.95,.88),fbm(p*.6,3),.12); lace=(np.abs(p[:,2]-3.4)<.28)|(np.abs(p[:,2]-4.3)<.12); a=np.where(lace[:,None],W((1,.74,.30)),a); return a,.12,12,a*.30
    hang=[]; 
    for m in (-1,1):
        for k,(dx,dy,l) in enumerate(((5.3,2.2,6),(5.9,.9,7),(4.6,3.4,5))): hang+= [((m*dx,dy,4.5-.62*i),.30 if i<l-1 else .52,(i+k)%3) for i in range(l) if 4.5-.62*i>2.3]
    H=lambda c:(lambda p:np.minimum.reduce([np.linalg.norm(p-V(*q),axis=1)-r for q,r,k in hang if k==c]))
    top=lambda p:rev(p-C,[(18.2,2.35),(18.8,2.45),(19.2,1.6),(19.5,.8)])
    pl=[(lambda p,a=a:(lambda q:ell(q,(0,0,2.2),(.62,.30,2.3)))((p-V(0,.4,19.0))@np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]],F).T@np.diag(V(1,1,1)))) for a in (-.95,-.48,0,.48,.95)]
    front=lambda p:np.maximum(np.abs(np.hypot(p[:,0],p[:,2]-7.9)-1.35)-.28,np.abs(p[:,1]-5.0)-.35)
    return stand()+[(cap((0,.4,2.2),(0,.4,6),1.6,2.4),wood((.40,.18,.09),0),"wood"),(cone1,deco(cloth(RED),(curl,(1,.74,.30))),"cloth"),(veil,white),(fur,cloth((.34,.18,.10)),"leaf"),(lambda p:np.minimum.reduce([f(p) for f in (ring(6.9,.26),ring(8.9,.20),ring(13.4,.24),ring(15.0,.20),ring(17.4,.26))]),G),(studs(7.9,14,.52),turq()),(studs(14.2,10,.42),coral()),(studs(16.2,8,.42,.39),turq()),(H(0),G),(H(1),coral()),(H(2),turq()),(top,G),(lambda p:np.minimum.reduce([f(p) for f in pl]),deco(cloth((1.0,.97,.90)),(lambda p,N:p[:,2]>22.1,(.30,.18,.12))),"cloth"),(front,G),(eg((0,5.15,7.9),(1.0,.5,1.0)),coral())]
# ---------- Ақыл-білім: an open book, a reed pen and a lamp
def wisdom():
    G=goldm(); t=.66; ca,sa=np.cos(t),np.sin(t); R=np.array([[1,0,0],[0,-sa,ca],[0,ca,sa]],F); O=V(-.6,.6,8.6)
    B=lambda p:(p-O)@R.T            # u right, v = up along the page, w out of the page
    q=B
    puff=lambda u:1.15*np.exp(-((np.abs(u)-2.3)/2.3)**2)+.35
    pages=lambda p:(lambda b:np.maximum(np.maximum(np.abs(b[:,0])-7.0,np.abs(b[:,1])-4.7),np.maximum(b[:,2]-puff(b[:,0])*ss(0,.5,np.abs(b[:,0])),-.35-b[:,2]))*.7)(q(p))
    cover=lambda p:(lambda b:np.maximum(np.maximum(np.abs(b[:,0])-7.6,np.abs(b[:,1])-5.25),np.abs(b[:,2]+.62)-.30)-.1)(q(p))
    corn=lambda p:(lambda b:np.maximum(np.maximum(np.maximum(np.abs(b[:,0])-7.75,np.abs(b[:,1])-5.4),np.abs(b[:,2]+.62)-.48),11.6-np.abs(b[:,0])-np.abs(b[:,1])))(q(p))
    def text(p,N): b=q(p); u,v=b[:,0],b[:,1]; l=(np.abs((v+.2)/.92-np.round((v+.2)/.92))<.17)&(np.abs(v)<3.7)&(np.abs(u)>1.0)&(np.abs(u)<6.2)&(b[:,2]>-.1); w=vnoise(np.stack([u*1.7,np.round((v+.2)/.92)*9.1,0*u+(u>0)*5],-1))>.34; return l&w&~((u<0)&(np.hypot(u+3.6,v-1.4)<2.4))
    def orn(p,N): b=q(p); r=np.hypot(b[:,0]+3.6,b[:,1]-1.4); a=np.arctan2(b[:,1]-1.4,b[:,0]+3.6); return (b[:,2]>-.1)&((np.abs(r-1.9)<.16)|(np.abs(r-1.1-.35*np.cos(a*6))<.17))
    page=deco(cloth((.95,.87,.68)),(text,(.26,.15,.10)),(orn,(.75,.14,.08)))
    rest_=(bx(-.6,.8,2.2,5.0,2.0,2.4,.3),wood((.42,.19,.09),0),"wood"); back1=(rods(((-4.4,-4.4,2.4),(-4.4,-2.0,10.4),.5),((3.2,-4.4,2.4),(3.2,-2.0,10.4),.5)),wood((.42,.19,.09),0),"wood")
    lamp=lambda p:sm(.4,eg((6.0,4.6,4.4),(1.7,1.7,1.05)),cap((7.0,4.9,4.6),(8.4,5.4,5.3),.62,.42),cap((6.0,4.6,2.4),(6.0,4.6,4.2),.9,.5),lambda p:np.hypot(np.hypot(p[:,0]-4.3,p[:,2]-4.7)-.75,p[:,1]-4.1)-.22)(p)
    fire1=lambda p:rev(p-V(8.5,5.45,0),[(5.5,.10),(6.0,.52),(6.6,.48),(7.4,.20),(8.0,.02)])
    pen=(rods(((-6.4,5.4,2.8),(-1.6,6.0,3.2),.26)),wood((.80,.58,.28),0)); nib=(cap((-1.6,6.0,3.2),(-.5,6.1,3.1),.24,.05),plain((.12,.10,.10)))
    return stand()+[rest_,back1,(cover,plain((.10,.36,.34),.5,20)),(corn,G),(pages,page),(lamp,oldgold()),(fire1,glow((1,.62,.16),1.6)),pen,nib]
# ---------- Берен мылтық: a long matchlock on its two horns
def rifle():
    G=goldm(); S=steel((.62,.66,.76),1.3); A=V(-13.2,0,6.6); B=V(13.4,0,16.4); u=norm(B-A); at=lambda s,dz=0:tuple(A+u*s+V(-u[2],0,u[0])*dz)
    w=wood((.50,.20,.09),0); L=float(np.linalg.norm(B-A))
    barrel=rods((at(8.0,.35),at(L,.35),.62)); stock=sm(.5,cap(at(6.0,-.35),at(20.5,-.2),.80,.52),cap(at(1.6,-1.0),at(7.0,-.3),1.15,.80),cap(at(-.6,-2.0),at(2.2,-1.0),1.55,1.15))
    bands=lambda p:np.minimum.reduce([(lambda q:np.maximum(np.linalg.norm(q-(q@u)[:,None]*u,axis=1)-1.02,np.abs(q@u)-.42))(p-V(*at(s,.05))) for s in (9.4,13.0,16.6,20.2)]); muzz=lambda p:(lambda q:np.maximum(np.linalg.norm(q-(q@u)[:,None]*u,axis=1)-.95,np.abs(q@u)-.55))(p-V(*at(L-.6,.35)))
    lock=[(eg(at(7.6,.9),(1.1,.8,.75)),G),(rods((at(6.6,1.2),at(5.6,2.6),.24),(at(5.6,2.6),at(6.7,3.2),.24)),G),(rods((at(6.4,-1.3),at(6.9,-2.5),.26)),G)]
    legs=[cap(at(17.0,-.6),(3.4,2.9,2.6),.52,.34),cap(at(17.0,-.6),(6.9,-2.6,2.6),.52,.34)]; tipz=[cap((3.4,2.9,3.6),(3.4,2.95,2.3),.42,.2)]
    butt=(cap(at(-.9,-2.6),(-7.6,1.0,2.6),.01,.01),w)
    prop=(sm(.5,cap((-7.0,0,2.2),(-7.0,0,6.6),.75,.55),eg((-7.0,0,3.0),(2.0,1.8,.9))),wood((.36,.15,.08),0),"wood")
    inlay=lambda p,N:(lambda q,s:(np.abs(s-3.4)<.24)|(np.abs(s-1.4)<.2)|((s>4.2)&(s<5.6)&(np.abs((q-(s[:,None]*u))[:,2]+.6)<.26)))(p-A,(p-A)@u)
    bag=[(sm(.4,eg((1.2,4.4,3.6),(1.7,1.2,1.5)),cap((1.2,4.4,4.6),(1.2,4.3,5.8),.7,.5)),plain((.55,.26,.12),.3,16),"cloth"),(tor((1.2,4.35,5.2),2,.72,.2),G),(eg((1.2,5.5,3.7),(.5,.3,.5)),turq())]
    shot=[(eg((x,5.3+y,2.75),(.55,.55,.55)),steel((.45,.47,.54),1.2)) for x,y in ((-2.2,.4),(-3.4,-.1),(-2.7,-.9))]
    return stand()+[grass(),(stock,deco(w,(inlay,(1,.80,.42))),"wood"),(barrel,S),(bands,G),(muzz,G),*lock,(sm(.3,*legs),w),prop,*bag,*shot]
FIG=dict(erjigit=(brave,0,8.8),suluaiel=(bride,0,9.6),tazy=(hound,.30,8.4),aqyl=(wisdom,0,6.6),beren=(rifle,.16,8.6),juirik=(horse,.22,9.4),qyran=(eagle,0,9.6))
def one(n,w=300):
    f,yaw,oy=FIG[n]; return make(turned_all(f(),yaw) if yaw else f(),w,w,31.5,oy,se=SE,glim=[((9,12,14),(1,.8,.5),.55),((-13,3,10),(.45,.75,1),.30)])
if __name__=="__main__":
    O=sys.argv[1]
    for n in sys.argv[2:] or FIG: img(one(n)).save(f"{O}/g_{n}.png"); print(n,flush=True)
