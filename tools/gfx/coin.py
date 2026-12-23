"""the coin as a picture: raised light rim, beads, an asyk in the middle"""
import numpy as np
from march import *
def coin(n=240,ss_=3):
    N=n*ss_; x,y=np.meshgrid((np.arange(N)+.5)/N*2-1,(np.arange(N)+.5)/N*2-1); x*=1.06; y*=1.06; r=np.hypot(x,y); a=np.arctan2(y,x)
    t=-.5; u=x*np.cos(t)+y*np.sin(t); v=-x*np.sin(t)+y*np.cos(t); d=np.full_like(x,9.)
    for cx,cy,q in [(-.29,-.14,.17),(-.29,.15,.16),(.29,-.13,.165),(.29,.15,.17)]: d=smin(d,np.hypot(u-cx,v-cy)-q,.05)
    d=smin(d,np.maximum(np.abs(u)-.27,np.abs(v)-.135),.11)
    k=np.abs((a/(2*np.pi)*40)%1-.5)/40*2*np.pi*.72; bead=np.hypot(k,r-.72)
    h=.10*ss(1,.95,r)*ss(.80,.86,r)+.045*np.sqrt(np.clip(1-(bead/.040)**2,0,1))+.13*ss(.02,-.12,d)-.035*np.exp(-((np.hypot(u,v*.8)-.0)/.10)**2)+.004*fbm(np.stack([x*9,y*9,0*x],-1).reshape(-1,3).astype(F),3).reshape(N,N)
    gy,gx=np.gradient(h,1.06*2/N); L=norm(V(-.55,-.62,.62)); nn=np.sqrt(gx**2+gy**2+1); dif=np.clip((-gx*L[0]-gy*L[1]+L[2])/nn,0,1); H=norm(L+V(0,0,1)); sp=np.clip((-gx*H[0]-gy*H[1]+H[2])/nn,0,1)**26
    c=V(1.0,.70,.17)*(.38+.95*dif)[...,None]+V(1,.93,.66)*(.55*sp)[...,None]; field=(d>.02)*ss(.70,.64,r); c=c*(1-.12*field)[...,None]; c=c+(V(1,.95,.72)-c)*(.62*ss(.90,.93,r)*ss(1,.97,r))[...,None]
    im=np.concatenate([np.clip(c,0,1),ss(1.0,.985,r)[...,None]],-1); im[...,:3]*=im[...,3:]; im=im.reshape(n,ss_,n,ss_,4).mean((1,3)); im[...,:3]/=np.maximum(im[...,3:],1e-3); return im
if __name__=="__main__": img(coin()).save("out/coin.png")
