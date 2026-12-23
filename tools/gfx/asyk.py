"""the asyk as a real bone: pores, polish, stains; natural, painted and bronze. usage: asyk.py big | set kind yaw,roll[;yaw,roll...]"""
import sys, numpy as np, os
os.environ.setdefault("OMP_NUM_THREADS","1")
from march import *
_a=sys.argv; sys.argv=[_a[0],"out"]; import render_bone as B; sys.argv=_a
g=np.random.RandomState(12)
# foramina: the little holes every knucklebone has, thickest at the ends and in the pits
def seeds(n):
    d=norm(g.randn(n*4,3).astype(F)); t=np.full(len(d),24.,F)
    for _ in range(70): t-=B.sdf(d*t[:,None])*.8
    q=d*t[:,None]; w=.02+.5*(np.abs(q[:,0])>9)*(np.abs(q[:,1])<3.4)+2.2*(np.abs(q[:,1])<3)*(np.abs(q[:,0])<4)*(np.abs(q[:,2])>2)+1.2*(q[:,1]<-3.5)*(np.abs(q[:,0])<5)*(np.abs(q[:,2])<3); w/=w.sum(); i=g.choice(len(q),n,False,w); return q[i],(.10+.24*g.rand(n)**3).astype(F)
PQ,PR=seeds(90)
def pits(q):
    m=np.full(len(q),9.,F)
    for c,r in zip(PQ,PR): m=np.minimum(m,np.linalg.norm(q-c,axis=1)/r)
    return m
def rough(q): return .15*(fbm(q*.5,3)-.5)+.10*(fbm(q*V(.55,2.6,2.6)+5,3)-.5)+.03*(fbm(q*4.5,2)-.5)      # the grain runs along the bone
CK=[(V(*a),V(*b)) for a,b in [((-6.5,-7,3.8),(3,-6.6,4.6)),((2,-3.6,6.2),(9.5,-6,8.0)),((-11,4.6,5.6),(-4,3.4,6.0)),((4,7.6,-2),(11,7.7,1.6)),((-10,7.4,2.5),(-3,7.6,-.4)),((5,3,7.2),(12,4.9,6.6)),((-3,-5,-6),(6,-6.5,-5.5))]]
def cracks(q):                                            # a few hairlines where a dry bone splits, thin at both ends
    w=q+.55*(np.stack([vnoise(q*.9),vnoise(q*.9+9),vnoise(q*.9+31)],-1)-.5); m=np.zeros(len(q),F)
    for a,b in CK: ba=b-a; h=np.clip((w-a)@ba/(ba@ba),0,1); d=np.linalg.norm((w-a-h[:,None]*ba),axis=1); L=ba/np.linalg.norm(ba); m=np.maximum(m,ss(2.2,.6,d)*ss(.085,.0,np.abs((w-a)@norm(np.cross(L,V(.1,.3,1)))))*np.clip(4*h*(1-h),0,1)**.5)
    return m
def ridge(q,h=1.5):                                       # how sharply the surface turns outward here: these places are rubbed first
    I=np.eye(3,dtype=F)*h; return sum(B.sdf(q+I[i])+B.sdf(q-I[i]) for i in range(3))/(h*h)-6*B.sdf(q)/(h*h)
def one(kind,yaw,roll,px,span=40.,paint=(.60,.095,.05),ctr=1,oy=0,**kw):
    R=rotz(yaw)@rotx(roll); C=V(0,0,B.surf_low(rotx(roll))); D=lambda p:B.sdf((p-C)@R)*1.0
    def bump(p): q=(p-C)@R; m=pits(q); return rough(q)*(.8 if kind!="bronze" else 1.5)-.30*ss(1.25,.45,m)-.07*cracks(q)
    def mat(p,N,ao):
        q=(p-C)@R; m=pits(q); 
        cav=np.clip(1-ao,0,1); conv=ss(.22,.72,ridge(q))
        big=fbm(q*.22+3,3); mid=fbm(q*.9+7,4); fine=fbm(q*3.4,3)
        bone=V(.93,.845,.665)*(1+.16*(mid[:,None]-.5)+.10*(fine[:,None]-.5)); stain=ss(.40,.74,big)*.45+cav*.85; bone=bone*(1-stain[:,None])+bone*V(.80,.60,.36)*stain[:,None]
        bone=bone*(1-.62*cracks(q))[:,None]; hole=ss(1.35,.55,m); bone=bone*(1-hole[:,None]*V(.62,.72,.80)); worn=ss(.25,.7,conv+.35*(mid-.5))
        if kind=="bone": return bone*(1+.05*worn[:,None]),.10+.30*worn*(1-hole),18+40*worn,0*bone
        if kind=="bronze":
            pat=ss(.42,.62,mid*.55+big*.45+cav*.55-.42*conv+.06); br=V(.62,.40,.17)*(1+.3*(mid[:,None]-.5)); gr=V(.20,.36,.27)*(1+.5*(fine[:,None]-.5)); a=br*(1-pat[:,None])+gr*pat[:,None]; a=a*(1-.6*hole)[:,None]; return a*(1-.25*cav)[:,None],(1-pat)*(.75+.35*worn),14+34*(1-pat),0*a
        # paint: soaked into the hollows, rubbed off where the hand and the ground touch
        grain=fbm(q*V(.7,2.8,2.8)+11,4); wv=.50*conv+.62*grain+.42*(big-.5)-.55*cav; off=ss(.60,.67,wv); thin=ss(.36,.62,wv); c=V(*paint)*(1+.30*(mid[:,None]-.5)+.22*(fine[:,None]-.5)); c=c*(1-.45*cav)[:,None]; c=c*(1-.35*thin)[:,None]+bone*V(1,.52,.36)*(.35*thin)[:,None]
        a=c*(1-off[:,None])+bone*V(1.0,.90,.80)*off[:,None]; a=a*(1-.55*hole)[:,None]; return a,.10+.28*worn,16+34*worn,0*a
    return render(D,mat,px,px,span,z0=0,off=(0,oy+ctr*C[2]*(1-.84**2)**.5),bump=bump,**kw)
if __name__=="__main__":
    if sys.argv[1]=="big":
        from multiprocessing import Pool
        def f(a): n,k,y,r,px=a; img(one(k,y,r,px)).save(f"out/{n}.png")
        J=[("bone_a","bone",-.45,-np.pi/2,460),("bone_b","bone",-.45,0,460),("red_b","red",-.45,0,460),("bronze_a","bronze",-.45,-np.pi/2,460)]
        import multiprocessing as mp; P=[mp.Process(target=f,args=(j,)) for j in J]; [p.start() for p in P]; [p.join() for p in P]
