import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np
from march import *
from things import W,mixc,pick,SKY
from trialart import R2,ang
from PIL import Image,ImageDraw,ImageFont
import glob
SS=int(__import__('os').environ.get('SS','1'))
PAINT={"white":(.84,.91,1.0),"red":(.78,.10,.10),"black":(.06,.06,.08)}
def plate_img():
    f=[p for p in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in p and 'Sans' in p and 'Oblique' not in p and 'Italic' not in p]; F_=sorted(f,key=lambda p:('Condensed' not in p and 'Narrow' not in p))[0]
    w,h=1040,224; im=Image.new("RGB",(w,h),(248,249,246)); d=ImageDraw.Draw(im); d.rounded_rectangle((6,6,w-7,h-7),26,outline=(16,18,22),width=9)
    big=ImageFont.truetype(F_,176); mid=ImageFont.truetype(F_,128); sm=ImageFont.truetype(F_,54)
    d.rounded_rectangle((26,34,130,98),6,fill=(0,160,190)); d.ellipse((62,50,94,82),fill=(255,210,40)); d.text((78,150),"KZ",font=sm,fill=(16,18,22),anchor="mm")
    d.line((872,14,872,h-15),fill=(16,18,22),width=8); d.text((502,h/2+2),"909 ZLO",font=big,fill=(16,18,22),anchor="mm"); d.text((952,h/2+2),"13",font=mid,fill=(16,18,22),anchor="mm"); im.save('plate.png'); print(F_, big.getlength("909 ZLO")); return np.asarray(im,F)/255
def car(color="white",turn=.30,plate=True,px=460):
    P=np.asarray(W(PAINT[color])).reshape(3); TX=plate_img() if plate else None; M=rotz(turn); q=lambda p:p@M
    I=np.interp
    def body(c):
        x,y,z=np.abs(c[:,0]),c[:,1],c[:,2]; top=I(y,[-13,-12.4,-8,5,9,11.6,12.8],[4.9,5.35,5.55,5.35,4.95,4.45,3.7]); w=I(z,[.9,1.8,3.2,4.4,5.4],[4.55,5.0,5.15,4.95,4.5])*(1-.10*ss(8.5,13,np.abs(y))); ln=12.9-.10*x**1.7*.42; a=smax(x-w,z-top,.7); a=smax(a,np.abs(y+.05)-ln,1.1); return smax(a,.95-z,.4)
    def cab(c):
        x,y,z=np.abs(c[:,0]),c[:,1],c[:,2]; top=I(y,[-10,-8.6,-5.4,-3.5,-.6,1.4,6.2,7],[4.6,5.3,7.55,8.0,8.12,7.85,5.2,4.6]); return smax(smax(smax(x-(4.35-.42*(z-5.2)),z-top,.55),np.maximum(-9.2-y,y-6.6),.2),4.2-z,.2)
    wh=lambda c:np.minimum.reduce([np.maximum(np.hypot(c[:,1]-a,c[:,2]-2.0)-2.0,np.abs(np.abs(c[:,0])-4.45)-.62) for a in (-7.9,8.1)]); arch=lambda c:np.minimum.reduce([np.maximum(np.hypot(c[:,1]-a,c[:,2]-2.1)-2.38,3.2-np.abs(c[:,0])) for a in (-7.9,8.1)])
    mir=lambda c:ell(np.stack([np.abs(c[:,0]),c[:,1],c[:,2]],1),(4.95,3.9,5.75),(.85,.40,.48)); pl=lambda c:rbox(c,(0,13.0,2.62),(3.05,.16,.72),.1)
    shell=lambda c:np.maximum(smin(body(c),cab(c),.35),-arch(c)); fs=[lambda p:shell(q(p)),lambda p:wh(q(p)),lambda p:mir(q(p)),lambda p:pl(q(p))]; D=lambda p:np.minimum.reduce([f(p) for f in fs])*.62
    def mat(p,N,ao):
        c=q(p); n=N@M; i=pick(fs,p); x=np.abs(c[:,0]); y,z=c[:,1],c[:,2]; a=np.tile(P,(len(p),1)).astype(F); sp=np.full(len(p),.75,F); gl=np.full(len(p),44.,F); em=np.zeros((len(p),3),F); s=i==0
        def put(k,col,spec=None,gloss=None,e=0):
            a[k]=np.asarray(W(col)).reshape(3); 
            if spec is not None: sp[k]=spec
            if gloss is not None: gl[k]=gloss
            em[k]=np.asarray(W(col)).reshape(3)*e
        G=(.035,.055,.085); up=z>5.42
        side=s&up&(n[:,0]**2>.30)&(z<7.35)&(y>-7.3+.95*(z-5.4))&(y<4.9-1.55*(z-5.4))&(np.abs(y+1.5)>.17); put(side,G,1.5,70)
        put(s&up&(n[:,1]>.36)&(z<7.55)&(x<3.95-.40*(z-5.4)),G,1.6,80); put(s&up&(n[:,1]<-.30)&(z<7.3)&(x<3.6-.38*(z-5.4)),G,1.5,70)
        gls=s&up&(a.max(1)<.2); sh=.5+.5*np.sin((c[:,0]*.9+z*1.3+y*.35)*1.05); em[gls]=(np.asarray(W((.16,.26,.38))).reshape(3)*(ss(5.3,7.7,z)*.75+.12+.55*ss(.80,.98,sh))[:,None])[gls]
        fr=s&(y>10.6)&(n[:,1]>.12)
        lamp=fr&(x>2.75)&(x<4.75)&(np.abs(z-(3.95+.10*(x-2.75)))<.40); put(lamp,(.80,.90,.97),1.6,60,.28); put(lamp&(np.hypot((x-3.75),(z-4.02))<.27),(1,1,.94),1,40,.9)
        put(fr&(x<=2.75)&(np.abs(z-3.95)<.30),(.05,.06,.075),.8,40); put(fr&(x<=2.7)&(np.abs(z-3.95)<.17)&(np.abs(((x*.8)%1)-.5)*2+np.abs(z-3.95)*4.5<.62),(.80,.84,.88),1.4,50); lo=fr&(x<3.5)&(z>1.2)&(z<1.95); up_=fr&(x<2.6)&(np.abs(z-3.42)<.0);  put(lo,(.05,.055,.065),.5,30); put(lo&(((x*1.15)%1)<.16),(.24,.26,.29),.8,30)
        put(fr&(np.hypot(x-4.25,(z-2.35)*1.1)<.36),(1,.97,.80),1,30,.35)
        sd=s&(np.abs(n[:,0])>.6)&(z<5.3)&(z>1.5); put(sd&((np.abs(y-3.6+.06*(z-3))<.055)|(np.abs(y+1.5)<.055)|((np.abs(y+6.0+.35*(z-3))<.055)&(z>3.4))),(.25,.27,.30),.2,20); put(sd&(np.abs(z-4.55)<.10)&((np.abs(y+.2)<.55)|(np.abs(y+5.0)<.55)),(.70,.73,.76),1.4,50)
        put(s&(z<1.5)&(n[:,2]<.6),(.10,.10,.12),.3,20); put(s&(np.abs(y-9.2)<3.4)&(n[:,2]>.7)&(np.abs(x-(3.2-.05*(y-6)))<.045),(.55,.58,.62),.5,30)
        k=i==1; r=np.minimum(np.hypot(y+7.9,z-2.0),np.hypot(y-8.1,z-2.0)); th=np.where(y<0,np.arctan2(z-2,y+7.9),np.arctan2(z-2,y-8.1)); put(k,(.045,.045,.05),.12,10); rim=k&(r<1.38)&(x>4.3); put(rim,(.10,.10,.12),.4,24); put(rim&((np.abs(np.sin(th*2.5))<.38)|(r<.42)|(r>1.18)),(.74,.77,.80),1.4,50)
        put((i==2)&(n[:,1]>.55),(.90,.90,.92),.8,40)
        if plate:
            k=(i==3)&(n[:,1]>.5); u=np.clip((c[k,0]+3.05)/6.1,0,.9999); v=np.clip((3.34-z[k])/1.44,0,.9999)
            if FLIP: u=1-u
            a[k]=TX[(v*TX.shape[0]).astype(int),(u*TX.shape[1]).astype(int)]**2.0; em[k]=a[k]*.42; sp[k]=.15
        else: put(i==3,(.92,.93,.92),.2,20)
        return a,sp,gl,em
    H=int(px*.86); return render(D,mat,px,H,27.,sun=norm(V(-.55,.30,.78)),se=.5,off=(0,3.9),relax=.8,steps=170,sky=(.52,.54,.60),ground=(.30,.28,.26),ss_=SS)
if __name__=="__main__":
    FLIP=False; img(car(sys.argv[1],float(sys.argv[2]),True,int(sys.argv[4]) if len(sys.argv)>4 else 460)).save(sys.argv[3])
