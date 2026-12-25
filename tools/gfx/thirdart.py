"""things of the third hundred. usage: thirdart.py OUTDIR NAME..."""
import sys, numpy as np
from march import *
from mats import chrome
from things import W,mixc,pick,SKY
from trialart import R2,ang,capsm
from moreart import SK
def hive():
    """a hive of plaited straw with a small door"""
    H=11.5; R=lambda z:np.interp(z,[0,1,3,6,8.5,10.3,11.5],[5.2,5.7,6.1,5.6,4.3,2.6,.4]); coil=lambda p:.32*np.abs(np.sin(p[:,2]*2.35)); door=lambda p:np.maximum(np.hypot(p[:,0],(p[:,2]-2.0)*1.05)-1.35,3-p[:,1])
    D=lambda p:np.maximum(np.maximum((R2(p)-R(np.clip(p[:,2],0,H))-coil(p)),np.maximum(-p[:,2],p[:,2]-H)),-door(p))*.62; bump=lambda p:.16*(np.sin(ang(p)*26+np.floor(p[:,2]*.75)*2.1)*.5)+.16*(fbm(p*V(1.5,1.5,3),3)-.5)
    def mat(p,N,ao): f=fbm(np.stack([ang(p)*7,p[:,2]*2.2,0*p[:,2]],1),4); a=mixc(W((.62,.38,.12)),W((.98,.78,.36)),f); a=mixc(a,W((.38,.20,.06)),ss(.30,.0,np.abs(np.sin(p[:,2]*2.35)))*.7); a=np.where(((np.abs(p[:,2]-5.5)<.42)&(R2(p)>4))[:,None],W((.80,.16,.10)),a); a=np.where((np.hypot(p[:,0],(p[:,2]-2)*1.05)<1.5)[:,None]&(R2(p)<5.6)[:,None]&(p[:,1]>2)[:,None],W((.09,.05,.03)),a); return a,.12,14,a*.06
    return render(D,mat,130,150,15.5,off=(0,4.2),bump=bump,**SK)
def bee():
    body=lambda p:ell(p,(-1.2,0,3.4),(3.6,2.1,2.0)); hd=lambda p:ell(p,(3.0,0,3.6),(1.5,1.4,1.4)); w=lambda p:np.minimum(ell(p,(-.4,-2.6,5.6),(1.5,2.9,.28)),ell(p,(-.4,2.6,5.6),(1.5,2.9,.28))); an=lambda p:np.minimum(capsule(p,(3.9,.5,4.6),(5.1,1.0,5.5),.16),capsule(p,(3.9,-.5,4.6),(5.1,-1.0,5.5),.16)); st=lambda p:capsule(p,(-4.4,0,3.4),(-5.5,0,3.3),.4,.05)
    fs=[body,hd,w,an,st]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.75; bump=lambda p:.14*(vnoise(p*5)-.5)
    def mat(p,N,ao): i=pick(fs,p); s=np.sin(p[:,0]*1.95+.6)>0; a=np.where(s[:,None],W((1,.74,.10)),W((.12,.07,.05))); a=np.where((i==1)[:,None],W((.16,.10,.06)),a); a=np.where((i==2)[:,None],W((.86,.95,1)),a); a=np.where((i>2)[:,None],W((.10,.06,.05)),a); eye=(i==1)&(np.linalg.norm(p-V(3.9,1.0,4.0),axis=1)<.55); a=np.where(eye[:,None],W((1,1,1)),a); return a,np.where(i==2,.9,.3),30,a*.12
    return render(D,mat,120,110,13.,off=(0,2.6),bump=bump,**SK)
def honey():
    """honey poured over an asyk: it is laid upon the bone, so it lets the light through"""
    drops=[(-4.2,1.6,1.9),(-1.6,2.5,1.5),(1.3,2.4,2.0),(4.1,1.4,1.5),(-3.0,-1.9,1.6),(2.6,-2.0,1.7)]
    def D(p):
        d=smin(ell(p,(-2.7,0,4.7),(3.6,2.9,1.6)),ell(p,(2.7,.2,4.7),(3.5,2.8,1.6)),1.6)
        for x,y,l in drops: d=smin(d,capsule(p,(x,y,4.6),(x*1.12,y*1.45,4.4-l*1.25),.78,.98),.8)
        return d*.7
    bump=lambda p:.10*(fbm(p*.8,3)-.5)
    def mat(p,N,ao): f=ss(2,6,p[:,2]); a=mixc(W((.80,.34,.02)),W((1,.70,.10)),f); return a,1.5,90,a*.30
    a=render(D,mat,130,110,14.5,off=(0,3.2),bump=bump,**SK); l=a[...,:3].mean(-1); a[...,3]*=np.clip(.66+.8*np.clip(l-.6,0,1),0,.97); return a
def snag():
    """the bare trunk of a spruce that stands in the lake"""
    br=[(4,.4,3.2),(6.5,2.6,2.6),(8,4.6,2.8),(10.2,1.4,2.2),(12,3.6,1.8),(14,5.6,1.4),(15.4,2.4,1.0)]
    tr=lambda p:capsule(p,(0,0,-.5),(.5,-.2,18),1.5,.35); bs=lambda p:np.minimum.reduce([capsule(p,(0,0,z),(np.cos(a)*l,np.sin(a)*l,z-.5+l*.12),.34,.12) for z,a,l in br]); ring=lambda p:np.abs(p[:,2]+.02)-.10+np.clip(R2(p)-3.6,0,9)
    fs=[tr,bs,ring]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.75; bump=lambda p:.30*(fbm(np.stack([ang(p)*3,p[:,2]*.3,0*p[:,2]],1),4)-.5)*(p[:,2]>.3)
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*V(1.8,1.8,.35),4); a=mixc(W((.36,.33,.32)),W((.86,.82,.76)),f); a=mixc(a,W((.10,.30,.32)),ss(3.0,.4,p[:,2])*.75); r=R2(p); w=.5+.5*np.cos(r*4.2); a=np.where((i==2)[:,None],mixc(W((.10,.52,.56)),W((.92,1,.98)),w),a); return a,np.where(i==2,.8,.08),22,a*.05
    a=render(D,mat,110,220,12.,off=(.2,7.4),bump=bump,**SK); return a
def tek(k):
    """glass that a falling star has melted out of the ground; the planes close all round, so the stone is as wide as its circle"""
    s=np.random.RandomState(3+k); a=np.arange(6)*np.pi/3+s.uniform(-.25,.25,6)+k*.5; n=np.concatenate([np.stack([np.cos(a),np.sin(a),s.uniform(-.1,.45,6)],1),np.stack([np.cos(a+.5)*.8,np.sin(a+.5)*.8,s.uniform(.7,1.2,6)],1),[[.12,-.1,1]]]).astype(F); n=norm(n); d=np.concatenate([s.uniform(3.9,4.7,6),s.uniform(3.5,4.3,6),[3.6]]).astype(F); C=V(0,0,2.4)
    D=lambda p:np.maximum(((p-C)@n.T-d).max(1),-p[:,2])*.85-.10; bump=lambda p:.14*(fbm(p*.7+4*k,3)-.5)-.22*ss(.76,.84,vnoise(p*1.3+9*k))
    def mat(p,N,ao): f=fbm(p*.34+6*k,3); a=mixc(W((.03,.20,.17)),W((.14,.56,.42)),ss(.3,.7,f)); a=mixc(a,W((.66,.98,.74)),ss(.02,.0,np.abs(fbm(p*.30+3,2)-.5))*.55); return a,1.7,60,a*.30+chrome(N,V(0,-(1-.84**2)**.5,-.84),V(.35,.85,.68),(0,0,0))*.16
    return render(D,mat,130,130,14.5,off=(0,2.4),bump=bump,**SK)
def rod():
    """a lightning rod: a post, a copper ball and a point"""
    base=lambda p:np.maximum(R2(p)-np.interp(p[:,2],[0,1.2,1.6],[3.2,2.7,1.0]),np.maximum(-p[:,2],p[:,2]-1.6)); pole=lambda p:capsule(p,(0,0,0),(0,0,13),.55,.42); b=lambda p:np.linalg.norm(p-V(0,0,13.2),axis=1)-1.5; tip=lambda p:capsule(p,(0,0,14.4),(0,0,18.4),.42,.06); rg=lambda p:np.minimum.reduce([np.hypot(R2(p)-.75,p[:,2]-z)-.3 for z in (4,8,11)])
    fs=[base,pole,b,tip,rg]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*1.4,3); a=np.stack([W((.52,.50,.50)),W((.40,.26,.16)),W((.95,.50,.22)),W((1,.84,.44)),W((.92,.56,.28))]).reshape(-1,3)[i]*(.8+.4*f)[:,None]; return a,np.where(i>1,1.2,.15),46,a*.10
    return render(D,mat,90,220,9.6,off=(0,7.8),**SK)
def cap():
    """a nightcap for an asyk that is asleep"""
    c=lambda p:smin(capsule(p,(0,0,1.4),(1.6,.1,4.6),2.7,1.2),capsule(p,(1.6,.1,4.6),(5.0,.6,4.2),1.0,.55),.8); band=lambda p:np.hypot(R2(p)-2.75,(p[:,2]-.7)*.9)-.75; pom=lambda p:np.linalg.norm(p-V(5.9,.7,3.7),axis=1)-1.25
    fs=[lambda p:np.maximum(c(p),.2-p[:,2]),band,pom]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8; bump=lambda p:np.where(pick(fs,p)>0,.35*(vnoise(p*3)-.5),.12*(fbm(p*2,3)-.5))
    def mat(p,N,ao): i=pick(fs,p); s=np.sin(p[:,0]*1.6+p[:,2]*2.2)>.35; a=np.where(s[:,None],W((.98,.92,.80)),W((.16,.42,.74))); a=np.where((i>0)[:,None],W((1,.96,.88)),a); return a,.08,12,a*.08
    return render(D,mat,120,110,13.,off=(1.2,2.6),bump=bump,**SK)
def target():
    """a mark on the ground: plaited straw with painted rings"""
    D=lambda p:np.maximum(R2(p)-9.6,np.maximum(-p[:,2],p[:,2]-.9))*.8; bump=lambda p:.18*np.sin(R2(p)*9)*.5+.12*(vnoise(np.stack([ang(p)*24,R2(p)*3,0*p[:,2]],1))-.5)
    def mat(p,N,ao): r=R2(p); f=fbm(np.stack([ang(p)*9,r*3,0*r],1),3); i=np.clip((r/1.92).astype(int),0,4); C=np.stack([W((1,.80,.20)),W((.86,.14,.10)),W((.97,.94,.86)),W((.10,.42,.60)),W((.97,.94,.86))]).reshape(-1,3); a=C[i]*(.72+.42*f)[:,None]; a=np.where((r>9.0)[:,None],W((.66,.44,.18)),a); return a,.08,14,0*a
    return render(D,mat,190,164,21.,off=(0,.1),bump=bump,**SK)
def clay(k):
    """a block of a clay wall with a tooth on top"""
    s=3+k; q=lambda p:p; D=lambda p:np.minimum(rbox(p,(0,0,4.0),(4.3,2.7,4.0),.5),rbox(p,(0,.0,8.6),(2.2,2.3,1.9),.45))*.8; bump=lambda p:.35*(fbm(p*.8+9*s,4)-.5)+.12*(vnoise(p*4)-.5)-.18*ss(.10,.02,np.abs((p[:,2]%2.3)-1.15))*(p[:,2]<7.6)
    def mat(p,N,ao): f=fbm(p*.5+5*s,4); a=mixc(W((.62,.42,.24)),W((.93,.74,.48)),ss(.28,.72,f)); a=mixc(a,W((.44,.28,.16)),ss(1.6,.2,p[:,2])*.6); a=mixc(a,W((.99,.86,.62)),ss(.6,.95,N[:,2])*.45); return a,.04,10,0*a
    return render(D,mat,110,130,12.4,off=(0,4.4),bump=bump,**SK)
def reed():
    """a clump of reeds with brown heads"""
    R=np.random.RandomState(11); st=[(R.uniform(-2.6,2.6),R.uniform(-1.8,1.8),R.uniform(-.28,.28),R.uniform(-.12,.12),R.uniform(9.5,14.5)) for _ in range(13)]
    stems=lambda p:np.minimum.reduce([capsule(p,(x,y,0),(x+a*h*.9,y+b*h*.9,h),.34,.20) for x,y,a,b,h in st]); heads=lambda p:np.minimum.reduce([capsule(p,(x+a*h*.80,y+b*h*.80,h*.86),(x+a*h*.93,y+b*h*.93,h*1.03),.66) for x,y,a,b,h in st[::2]]); lv=lambda p:np.minimum.reduce([capsule(p,(x*.8,y*.8,0),(x*.8+np.sign(a+1e-3)*h*.38,y+b*h,h*.62),.42,.05) for x,y,a,b,h in st]); m=lambda p:ell(p,(0,0,0),(4.2,3.4,1.0))
    fs=[stems,heads,lv,m]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.75
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*V(1.5,1.5,.5),3); t=np.clip(p[:,2]/12,0,1); a=mixc(W((.20,.36,.12)),W((.78,.84,.38)),t*.7+f*.3); a=np.where((i==1)[:,None],mixc(W((.36,.18,.08)),W((.62,.36,.16)),f),a); a=np.where((i==3)[:,None],W((.26,.24,.12)),a); return a,.12,16,a*.05
    return render(D,mat,130,190,15.,off=(0,5.9),relax=.6,**{k:v for k,v in SK.items() if k!='relax'})
def barrel():
    """a barrel that rolls over the deck"""
    q=lambda p:p-V(0,0,4.1); pr=lambda x:4.0-.075*x*x*.6; D=lambda p:np.maximum(np.hypot(q(p)[:,1],q(p)[:,2])-pr(q(p)[:,0]),np.abs(q(p)[:,0])-5.0)*.8; bump=lambda p:.10*(fbm(np.stack([p[:,0]*.3,np.arctan2(q(p)[:,2],q(p)[:,1])*4,0*p[:,0]],1),4)-.5)+.22*(np.abs(np.abs(q(p)[:,0])-3.5)<.55)+.18*(np.abs(np.abs(q(p)[:,0])-1.1)<.35)
    def mat(p,N,ao): c=q(p); a0=np.arctan2(c[:,2],c[:,1]); f=fbm(np.stack([c[:,0]*.3,a0*5,0*a0],1),4); a=mixc(W((.40,.20,.09)),W((.86,.55,.28)),f); a=a*(1-.55*ss(.06,.0,np.abs(((a0/(2*np.pi)*14)%1)-.5)-.44+.0)*0)[:,None]; h=(np.abs(np.abs(c[:,0])-3.5)<.55)|(np.abs(np.abs(c[:,0])-1.1)<.35); a=np.where(h[:,None],W((.34,.36,.40)),a); return a,np.where(h,.9,.15),30,a*.05
    return render(D,mat,130,110,13.,off=(0,3.4),bump=bump,**SK)
def snake(k):
    """a joint of a snake, or its head with a forked tongue"""
    if k: body=lambda p:ell(p,(0,0,3.2),(4.3,3.7,3.0)); fs=[body]
    else:
        body=lambda p:smin(ell(p,(-1,0,3.3),(4.0,3.6,2.8)),ell(p,(2.6,0,3.0),(3.4,2.9,2.1)),1.2); eyes=lambda p:np.minimum(np.linalg.norm(p-V(3.2,1.9,4.4),axis=1),np.linalg.norm(p-V(3.2,-1.9,4.4),axis=1))-.72; tg=lambda p:np.minimum.reduce([capsule(p,(5.6,0,2.6),(8.0,0,2.5),.24),capsule(p,(8.0,0,2.5),(9.4,.8,2.6),.2,.08),capsule(p,(8.0,0,2.5),(9.4,-.8,2.6),.2,.08)]); fs=[body,eyes,tg]
    D=lambda p:np.minimum.reduce([f(p) for f in fs])*.8; sc=lambda p:np.hypot(((p[:,0]*1.0+.5*(np.floor(p[:,1]*1.1)%2))%1)-.5,((p[:,1]*1.1)%1)-.5); bump=lambda p:.16*ss(.5,.1,sc(p))
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*.7,3); a=mixc(W((.12,.34,.18)),W((.52,.72,.30)),ss(.5,.1,sc(p))*.6+f*.4); z=np.abs(np.sin(p[:,0]*.75))*(np.abs(p[:,1])<2.4); a=mixc(a,W((.95,.76,.22)),ss(.72,.9,z)*.85); a=np.where((i==1)[:,None],W((1,.82,.20)),a); a=np.where((i==2)[:,None],W((.90,.14,.16)),a); pu=(i==1)&(np.abs(p[:,0]-3.35)<.2); a=np.where(pu[:,None],W((.04,.04,.04)),a); return a,.6,34,a*.06
    return render(D,mat,130,110,16.,off=(1.6,2.6),bump=bump,**SK)
def weight():
    """a bronze weight of a merchant"""
    D=lambda p:np.minimum(np.maximum(R2(p)-np.interp(p[:,2],[0,.7,5.4,6.4],[3.7,4.1,3.3,2.2]),np.maximum(-p[:,2],p[:,2]-6.4)),np.hypot(np.hypot(p[:,0],p[:,2]-7.4)-1.55,p[:,1])-.52)*.7; bump=lambda p:.12*(fbm(p*1.1,3)-.5)
    def mat(p,N,ao): f=fbm(p*.8,3); a=mixc(W((.52,.34,.12)),W((.95,.70,.30)),f); an=ang(p); o=(np.abs(p[:,2]-3.2)<1.1)&(np.abs(np.hypot((((an/(2*np.pi)*7)%1)-.5)*3.2,p[:,2]-3.2)-.72)<.2); a=np.where(o[:,None],W((.24,.13,.05)),a); return a,1.1,40,a*.05
    return render(D,mat,100,146,10.6,off=(0,3.8),bump=bump,**SK)
def floe(k):
    """a sheet of ice that floats, seen from above; k=1: a broken one, only pieces"""
    rr=lambda p:8.4+1.1*np.sin(ang(p)*3+1+2*k)+.8*np.sin(ang(p)*5+2.3)+.35*np.sin(ang(p)*11); base=lambda p:np.maximum(R2(p)-rr(p),np.abs(p[:,2]-.7)-.75)
    cr=lambda p:np.minimum.reduce([np.abs(p[:,0]*np.sin(t)-p[:,1]*np.cos(t)+.9*(vnoise(p*.5+t)-.5)*2) for t in (.3,1.35,2.4)])
    D=(lambda p:base(p)*.7) if not k else (lambda p:np.maximum(base(p),1.0-cr(p)-.03*0)*.7); bump=lambda p:.35*(fbm(p*.6+3*k,4)-.5)+.12*(vnoise(p*3)-.5)
    def mat(p,N,ao): f=fbm(p*.35+5*k,4); c=ss(.03,.0,np.abs(fbm(p*.3+2,3)-.5)); a=mixc(W((.62,.84,.95)),W((.97,1,1)),ss(.3,.62,f)); a=mixc(a,W((1,1,1)),c*.7); a=mixc(a,W((.30,.62,.80)),ss(.75,.35,N[:,2])*.8); return a,.6,40,a*.10
    return render(D,mat,190,140,21.,off=(0,.3),bump=bump,**SK)
def lantern():
    """a clay lamp with a small flame"""
    b=lambda p:np.maximum(R2(p)-np.interp(p[:,2],[0,.8,2.6,4.2,4.8],[3.4,3.9,4.6,3.6,3.7]),np.maximum(-p[:,2],p[:,2]-4.8)); f=lambda p:ell(p*V(1,1,1)-V(0,0,0),(.25*0,0,8.2),(1.25,1.25,3.0)); w=lambda p:capsule(p,(0,0,4.4),(0,0,6.2),.4)
    fs=[b,f,w]; D=lambda p:np.minimum.reduce([q(p) for q in fs])*.75; bump=lambda p:.14*(fbm(p*1.2,3)-.5)
    def mat(p,N,ao): i=pick(fs,p); q=fbm(p*.7,3); a=mixc(W((.50,.24,.12)),W((.86,.50,.28)),q); st=np.abs(((ang(p)/(2*np.pi)*9)%1)-.5)<.16; a=np.where(((i==0)&st&(np.abs(p[:,2]-2.6)<.7))[:,None],W((.98,.86,.58)),a); t=np.clip((p[:,2]-5.4)/5.4,0,1); fl=mixc(W((1,.92,.55)),W((1,.46,.10)),t); a=np.where((i==1)[:,None],fl,a); a=np.where((i==2)[:,None],W((.1,.06,.04)),a); return a,.3,20,np.where((i==1)[:,None],fl*1.2,a*.05)
    return render(D,mat,90,130,11.,off=(0,4.0),bump=bump,**SK)
def pennant():
    """a red flag on a pole that is stuck into a heap of snow and stones"""
    pole=lambda p:capsule(p,(0,0,0),(0,0,17),.34); fl=lambda p:np.maximum(np.maximum(np.abs(p[:,1]-.7*np.sin(p[:,0]*.7))-.22,np.abs(p[:,2]-14.2)-(2.5-.28*p[:,0])),np.maximum(-p[:,0],p[:,0]-8)); h=lambda p:smin(ell(p,(0,0,0),(5.6,4.4,2.6)),ell(p,(2.6,1,0),(3.4,3.2,2.2)),1.0)
    fs=[pole,fl,h]; D=lambda p:np.minimum.reduce([q(p) for q in fs])*.6; bump=lambda p:.3*(fbm(p*.8,4)-.5)*(p[:,2]<3.2)
    def mat(p,N,ao): i=pick(fs,p); f=fbm(p*.6,3); a=np.where((i==0)[:,None],W((.55,.36,.20)),np.where((i==1)[:,None],mixc(W((.72,.08,.08)),W((.95,.22,.14)),f),mixc(W((.40,.46,.56)),W((1,1,1)),ss(.05,.45,N[:,2]+.4*(f-.5))))); return a,.12,14,a*.05
    return render(D,mat,130,170,16.,off=(2.0,6.0),relax=.6,bump=bump,**{k:v for k,v in SK.items() if k!='relax'})
JOBS={"floe0":lambda:floe(0),"floe1":lambda:floe(1),"lantern":lantern,"pennant":pennant,"target":target,"clay0":lambda:clay(0),"clay1":lambda:clay(1),"reed":reed,"barrel":barrel,"shead":lambda:snake(0),"sjoint":lambda:snake(1),"weight":weight,"hive":hive,"bee":bee,"honey":honey,"snag":snag,"tek0":lambda:tek(0),"tek1":lambda:tek(1),"rod":rod,"ncap":cap}
if __name__=="__main__":
    for n in sys.argv[2:]: a=JOBS[n](); img(a).save(f"{sys.argv[1]}/{n}.png"); print(n,flush=True)
