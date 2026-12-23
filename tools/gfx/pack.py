"""puts the pictures of things.py into one sheet: things.webp + things.json, and the coin. usage: pack.py DIR_WITH_PNG OUTDIR"""
import sys, json
from PIL import Image
SRC,OUT=sys.argv[1:3]
S={"hearth":(24,0,1.6,330),"glow":(66,0,1,300),"rocket":(34,4.2,14,300),"rocketsh":(70,14,6,150),"steam":(28,.5,-2.1,230),"bricksh":(36,3,.387,110),"drum":(30,0,6.2,210),"wagon":(27,0,5,250),"loco":(27,0,5,250),"paddle":(30,0,2.7,190),"cap":(24,0,2.6,180),"apple":(26,-.4,9.2,220)}
for i in range(10): S[f"flame{i}"]=(17,0,7.05,150)
for i in range(3): S[f"brick{i}"]=(24,0,2.387,130); S[f"planet{i}"]=(30,0,6.51,190)
for i in range(2): S[f"snow{i}"]=(24,0,2.387,130); S[f"spruce{i}"]=S[f"spruceS{i}"]=S[f"larch{i}"]=(22,0,11.1,150)
for i in range(4): S[f"ram{i}"]=(28,1.4,5.6,190); S[f"rider{i}"]=(34,-.2,8.6,230)
W=1500; I={n:Image.open(f"{SRC}/{n}.png").convert("RGBA") for n in S}; I={n:(i if i.width<=S[n][3] else i.resize((S[n][3],round(i.height*S[n][3]/i.width)),Image.LANCZOS)) for n,i in I.items()}
def gain(i,k,b=0): c=i.split(); return Image.merge("RGBA",[q.point(lambda v:min(255,int(255*(v/255)**(1-b)*k))) for q in c[:3]]+[c[3]])
for n in I:                                                # what stands far from the lamp of the field would drown in its dark edges
    if n.startswith("spruceS"): I[n]=gain(I[n],1.35,.38)
    elif n.startswith(("spruce","larch")): I[n]=gain(I[n],1.25,.28)
    elif n in("apple","loco","wagon","rocket") or n.startswith(("ram","rider")): I[n]=gain(I[n],1.1,.15)
x=y=h=0; M={}
for n in sorted(I,key=lambda n:-I[n].height):
    i=I[n]
    if x+i.width+2>W: x=0; y+=h+2; h=0
    M[n]=[x,y,i.width,i.height,*S[n][:3]]; x+=i.width+2; h=max(h,i.height)
A=Image.new("RGBA",(W,y+h)); [A.paste(I[n],tuple(M[n][:2])) for n in I]; A.save(f"{OUT}/things.webp",quality=80,method=6,alpha_quality=85); json.dump(M,open(f"{OUT}/things.json","w"),separators=(",",":"))
c=Image.open(f"{SRC}/coin.png").resize((66,66),Image.LANCZOS); c.save(f"{OUT}/coin.webp",quality=86,method=6)
for i in range(3): Image.open(f"{SRC}/rock{i}.png").save(f"{OUT}/rock{i}.webp",quality=80,method=6)
print(A.size)
