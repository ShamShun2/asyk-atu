"""«Сандық», shut and open, under the light of the asyks. usage: chestart.py OUTDIR"""
import sys
from cityart import *
import cityart
red=lambda:deco(wood((.62,.16,.09),0),)
gold=(1,.74,.30)
def goldm():
    def m(p,N,ao): f=fbm(p*.9,3); return tone(gold,f,.35)*.66,1.3,46,chrome(N,cityart.FV,V(1,.78,.40),(0,0,0))*.30*ao[:,None]
    return m
def lid(p,A=7.6,B=5.0,z=7.2,H=4.6,g=0):   # half barrel along x
    q=p-V(0,0,z); r=(np.hypot(q[:,1]/(B+g),q[:,2]/(H+g))-1)*min(B,H)
    return np.maximum(np.maximum(r,-q[:,2]),np.abs(q[:,0])-(A+g*0))*.8
def bandlid(x,w,g=.28): return lambda p:np.maximum(lid(p,20,g=g),np.abs(p[:,0]-x)-w)*.9
import mats
def horn(c,sc):
    # two curls made of small spheres
    pts=[]
    for m in (-1,1):
        for i in range(44):
            t=i/43; an=t*6.0; r=1.75*(1-.60*t); pts.append((m*(1.75-np.cos(an)*r)*sc,(np.sin(an)*r+.5)*sc,.40*sc*(1-.25*t)))
    pts+= [(0,(.5-.22*i)*sc,.40*sc) for i in range(12)]
    P=np.array(pts,F)
    def d(p):
        o=np.full(len(p),9.,F)
        for x,z,r in P: o=np.minimum(o,np.linalg.norm(p-V(c[0]+x,c[1],c[2]+z),axis=1)-r)
        return o
    return d
def chest():
    A,B=7.6,5.0; G=goldm(); R=wood((.50,.10,.06),0); P=[(bx(0,0,0,A,B,7.0,.35),R,"wood"),(lambda p:lid(p),wood((.54,.115,.07),0,9.),"wood")]
    for x in (-5.6,5.6): P+= [(bx(x,0,0,.62,B+.26,7.1,.12),G),(bandlid(x,.62),G)]
    P+=[(bx(0,0,6.45,A+.24,B+.24,.75,.12),G),(bx(0,0,-.05,A+.24,B+.24,.8,.12),G)]
    P+=[(bx(0,B+.35,4.3,1.5,.45,3.4,.25),G),(rods(((0,B+.95,6.1),(0,B+.95,6.15),.52),((0,B+.95,5.9),(0,B+.95,4.9),.26)),rubber((.10,.06,.05)))]
    P+=[(horn((-3.25,B+.10,3.1),.66),G),(horn((3.25,B+.10,3.1),.66),G)]
    return P
def openchest(a=1.15):
    """the lid goes back on its hinge, and the inside shines"""
    A,B=7.6,5.0; G=goldm(); P=chest(); c,k=np.cos(a),np.sin(a); hy,hz=-B-.1,7.2; R=np.array([[1,0,0],[0,c,k],[0,-k,c]],F)
    back=lambda f:(lambda p:f((p-V(0,hy,hz))@R.T+V(0,hy,hz)))
    hollow=lambda f:cut(f,bx(0,0,1.2,A-.9,B-.9,9,.2)); o=[]
    for i,q in enumerate(P):
        if i in (1,3,5): f=q[0] if i!=1 else (lambda p,f=q[0]:np.maximum(f(p),-lid(p,A-.8,B-.8,7.1,3.7))); o.append((back(f),)+tuple(q[1:]))
        elif i in (0,2,4,6): o.append((hollow(q[0]),)+tuple(q[1:]))
        else: o.append(q)
    r=np.random.RandomState(3); L=[(r.uniform(-6,6),r.uniform(-3.4,3.4),r.uniform(3.6,5.4),r.uniform(1.0,1.7)) for _ in range(26)]
    heap=lambda p:np.minimum.reduce([ell(p,(x,y,z),(q,q,q*.5)) for x,y,z,q in L]+[rbox(p,(0,0,2.6),(6.6,4.0,1.4),.3)])
    o.append((heap,lambda p,N,ao:(tone(gold,fbm(p,3),.3)*.6,1.2,40,W((1,.62,.16))*(.55+.25*ao)[:,None]+chrome(N,cityart.FV,V(1,.78,.40),(0,0,0))*.3)))
    return o
if __name__=="__main__":
    O=sys.argv[1]; lamp=[((9,9,12),(1,.8,.5),.5)]
    img(make(turned_all(chest(),.38),300,262,20.5,4.6,se=.40,glim=lamp)).save(O+"/chest.png")
    img(make(turned_all(openchest(),.38),300,330,20.5,6.6,se=.40,glim=lamp+[((0,0,9),(1,.72,.25),1.6)])).save(O+"/chest1.png")
