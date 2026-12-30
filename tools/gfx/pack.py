"""puts the pictures of things.py into one sheet: things.webp + things.json, and the coin. usage: pack.py DIR_WITH_PNG OUTDIR"""
import sys, json
from PIL import Image
SRC,OUT=sys.argv[1:3]
S={"hearth":(24,0,1.6,330),"glow":(66,0,1,300),"rocket":(34,4.2,14,300),"rocketsh":(70,14,6,150),"steam":(28,.5,-2.1,230),"bricksh":(36,3,.387,110),"drum":(30,0,6.2,210),"wagon":(27,0,5,250),"loco":(27,0,5,250),"paddle":(30,0,2.7,190),"cap":(24,0,2.6,180),"apple":(26,-.4,9.2,220)}
for i in range(10): S[f"flame{i}"]=(17,0,7.05,150)
for i in range(3): S[f"brick{i}"]=(24,0,2.387,130); S[f"planet{i}"]=(30,0,6.51,190)
for i in range(2): S[f"snow{i}"]=(24,0,2.387,130); S[f"spruce{i}"]=S[f"spruceS{i}"]=S[f"larch{i}"]=(22,0,11.1,150)
for i in range(4): S[f"ram{i}"]=(28,1.4,5.6,190); S[f"rider{i}"]=(34,-.2,8.6,230)
if sys.argv[3:]==["extra"]:                                 # pack.py DIR OUT trial: the sheet of the trial page
    S={"fir":(25,0,11.6,220),"snowman":(18,0,7,150),"mill":(32,0,0,300),"bell":(19,0,5.8,170),"chain":(8,0,1.2,64),"bollard":(8,0,1.9,64),"anchor":(23,0,4,190),"ship":(58,0,11,400),"kazan":(29,0,.6,300),"jug0":(16,.4,4.8,130),"jug1":(16,.4,4.8,130),"rail0":(12,0,2.4,100),"rail1":(12*90/132,0,1.9,68)}
    for i in range(3): S[f"gift{i}"]=(18,0,3,140)
    for i in range(8): S[f"ata{i}"]=(21,0,9.8,180)
    for i in range(3): S[f"petal{i}"]=(5.6,0,0,44)
    for i in range(2): S[f"flake{i}"]=(6.4,0,0,52)
    S["goldhorn"]=(15,0,0,130)
    for i in range(12): S[f"serke{i}"]=(23,0,2.2,170)
if sys.argv[3:]==["show"]:                                 # the sheet of the second set of animations
    S={"ram":(25,0,.6,300),"star":(6.6,0,0,60)}
    for i in range(8): S[f"leo{i}"]=(37.4,-1.6,8.2,250)
    for i in range(4): S[f"yurt{i}"]=(33,0,6.3,370)
    for i in range(2): S[f"ice{i}"]=(17,0,3.9,130)
    for i in range(3): S[f"puff{i}"]=(8,0,0,72)
if sys.argv[3:]==["more"]:                                 # the things of the second hundred
    S={"baursak0":(17,0,3.4,110),"baursak1":(17,0,3.4,110),"kese0":(18,0,2.4,130),"kese1":(18,0,2.4,130),"icecube0":(20,0,3.9,140),"icecube1":(20,0,3.9,140),"ears":(11.5,0,4.6,90),"tramp":(20,0,1.6,170),"stump":(16,0,2.6,120),"snowball":(16,0,3.2,160),"balbal0":(17,0,6.4,140),"balbal1":(17,0,6.4,140),"leaf":(8.6,0,4.9,110),"ant0":(14.5,.6,1.2,110),"ant1":(14.5,.6,1.2,110),"sled":(18,.5,1.4,130),"ball":(12.5,0,2.9,120),"post":(5,0,5.4,48),"keeper":(15.5,0,3.6,150),"gear0":(28.5,0,0,230),"gear1":(19.5,0,0,190),"hand":(23.5,5.2,0,220),"drake":(14,0,4.9,150),"joint":(13,0,3.6,110),"egg":(11.5,0,4.3,110),"feather":(6.4,0,0,56),"plate0":(15,0,.5,140),"plate1":(15,0,.5,140),"gift3":(18,0,3,140),"cannon":(15,0,2.6,130),"podium":(13.5,0,2.2,120),"jball0":(11,0,2.6,100),"jball1":(11,0,2.6,100),"jball2":(11,0,2.6,100),"clam0":(20,0,7,170),"clam1":(19,0,2.6,160),"fish":(17,-1.2,3.9,130),"coral":(11,0,3.6,100),"whirl":(22,0,0,190),"doll0":(12.5,0,5.6,110),"doll1":(12.5,0,5.6,110),"doll2":(12.5,0,5.6,110),"tloco":(14,0,3.6,130),"twagon1":(13,0,3,120),"twagon2":(13,0,3,120),"cube0":(15,0,3.2,120),"cube1":(15,0,3.2,120),"car":(27,0,3.9,460),"carno":(20,0,0,420)}
if sys.argv[3:]==["third"]:                                # the things of the third hundred
    S={"hive":(15.5,0,4.2,130),"bee":(13,0,2.6,96),"honey":(14.5,0,3.2,120),"snag":(12,.2,7.4,110),"tek0":(14.5,0,2.4,120),"tek1":(14.5,0,2.4,120),"rod":(9.6,0,7.8,90),"ncap":(13,1.2,2.6,100),
       "target":(21,0,.1,170),"clay0":(12.4,0,4.4,90),"clay1":(12.4,0,4.4,90),"reed":(15,0,5.9,110),"barrel":(13,0,3.4,120),"shead":(16,1.6,2.6,115),"sjoint":(16,1.6,2.6,115),"weight":(10.6,0,3.8,90),"floe0":(21,0,.3,150),"floe1":(21,0,.3,150),"lantern":(11,0,4.0,70),"pennant":(16,2.0,6.0,95)}
if sys.argv[3:]==["party"]:                                # the sheet of the third set of animations
    S={"drop":(6.2,0,3.0,40),"fly":(22,0,14.4,190)}
    for i in range(2): S[f"note{i}"]=(15.5,[1.2,1.6][i],[5.2,5.6][i],120)
    for i in range(3): S[f"splat{i}"]=(32,0,0,250)
    for i in range(4): S[f"ball{i}"]=(24,0,11.4,200)
    for i in range(5): S[f"crown{i}"]=(36,0,5.0,240)
if sys.argv[3:]==["oyin"]:                                 # the land of games
    S={"pin":(6.4,0,4.2,96),"pinlie":(5.4,0,0,80),"stone0":(11.6,0,1.1,160),"stone1":(11.6,0,1.5,160),"dart0":(9.6,1.3,4.6,110),"dart1":(9.6,1.3,4.6,110),"spring0":(15.4,0,6.4,200),"spring1":(15.4,0,5.2,200),"hub":(7.4,0,1.9,100),"blade":(15.2,7.2,0,200),"mole":(16,0,4.6,200),"gflag":(10.2,3.2,7.0,120),"broom":(13,3.4,6.6,160),"gcup":(11,0,0,140)}
    for i in range(4): S[f"bump{i}"]=(12.6,0,1.6,180)
    try: S.update(eval(open(SRC+"/more.txt").read()))
    except FileNotFoundError: pass
if sys.argv[3:]==["city"]: S=eval(open(SRC+"/more.txt").read())      # the night city, sizes come from cityart.py
if sys.argv[3:]==["jol"]:                                  # the road of Er Tostik: horses and what comes later (roadart.py)
    S=eval(open(SRC+"/more.txt").read())
NAME=sys.argv[3] if len(sys.argv)>3 else "things"
W=1500; I={n:Image.open(f"{SRC}/{n}.png").convert("RGBA") for n in S}; I={n:(i if i.width<=S[n][3] else i.resize((S[n][3],round(i.height*S[n][3]/i.width)),Image.LANCZOS)) for n,i in I.items()}
def gain(i,k,b=0): c=i.split(); return Image.merge("RGBA",[q.point(lambda v:min(255,int(255*(v/255)**(1-b)*k))) for q in c[:3]]+[c[3]])
for n in I:                                                # what stands far from the lamp of the field would drown in its dark edges
    if n.startswith("spruceS"): I[n]=gain(I[n],1.35,.38)
    elif n.startswith(("spruce","larch")): I[n]=gain(I[n],1.25,.28)
    elif n in("fir","ship","bell"): I[n]=gain(I[n],1.2,.25)
    elif n.startswith(("ice0","ice1","balbal","doll","fish")) or n=="ram": I[n]=gain(I[n],1.25,.28)
    elif n=="reed": I[n]=gain(I[n],1.3,.2)
    elif n.startswith("clay"): I[n]=gain(I[n],1.12,.12)
    elif n=="hpost": I[n]=gain(I[n],1.45,.34)
    elif n[:2] in("hb","hk","hr") and n!="hpost": I[n]=gain(I[n],1.12,.14)
    elif n in("barrel","weight"): I[n]=gain(I[n],1.2,.25)
    elif n in("apple","loco","wagon","rocket") or n.startswith(("ram","rider")): I[n]=gain(I[n],1.1,.15)
x=y=h=0; M={}
for n in sorted(I,key=lambda n:-I[n].height):
    i=I[n]
    if x+i.width+2>W: x=0; y+=h+2; h=0
    M[n]=[x,y,i.width,i.height,*S[n][:3]]; x+=i.width+2; h=max(h,i.height)
A=Image.new("RGBA",(W,y+h)); [A.paste(I[n],tuple(M[n][:2])) for n in I]; A.save(f"{OUT}/{NAME}.webp",quality=80,method=6,alpha_quality=85); json.dump(M,open(f"{OUT}/{NAME}.json","w"),separators=(",",":"))
if NAME!="things": print(A.size); sys.exit()
c=Image.open(f"{SRC}/coin.png").resize((66,66),Image.LANCZOS); c.save(f"{OUT}/coin.webp",quality=86,method=6)
for i in range(3): Image.open(f"{SRC}/rock{i}.png").save(f"{OUT}/rock{i}.webp",quality=80,method=6)
print(A.size)
