"""Puts everything into one file. usage: build.py OUT.html [site|trial]  (site: with online.js, for the open web page; trial: the page of things not yet in the game, without the server)"""
import base64, hashlib, json, os, sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S=R+"/src/"; G=R+"/gfx/"
h=open(S+"index.src.html").read()
raw=lambda n:"data:image/webp;base64,"+base64.b64encode(open(G+n+".webp","rb").read()).decode()
A={("atlas" if n=="atlas_s" else n):raw(n) for n in ("atlas_s","w_atlas","alshy","buk","shik","taike","rock0","rock1","rock2","m_buk","m_alshy","m_shik","m_taike")}
site=len(sys.argv)>2; trial=site and sys.argv[2]=="trial"
if trial: h=h.replace("/*engine.js*/</script>","window.ASYK_TRIAL=1;/*engine.js*/</script>").replace("/*kk.js*/","/*kk.js*//*trial-kk.js*/").replace("<title>Асық ату</title>","<title>Асық ату: проба</title><meta name=\"robots\" content=\"noindex\">")
SKINS=("zerger","barys","janartau","aidahar","kiiz","muz","kariptas","kese","shyrsha","sauran","tengri","kolenke","qobyz","injy","neon","graffiti","baursaq","sen","disko","sholpan","temirqazyq","jetiqar","urker","qusjoly","kun","qazyna")
U="https://shamshun2.github.io/asyk-atu/"
# the sharp sheets: beside the page on the site, inside the file otherwise. Where a thing lies on a sheet is written in the page, so a page must get exactly the sheet it was built with:
# every sheet is a file of its own, named after its content, and is never written over or taken away. A page that was opened before an update keeps finding its own
def link(n):
    if not site: return raw(n)
    b=open(G+n+".webp","rb").read(); f="gfx/v/"+n+"."+hashlib.md5(b).hexdigest()[:8]+".webp"; os.makedirs(G+"v",exist_ok=True)
    if not os.path.exists(R+"/"+f): open(R+"/"+f,"wb").write(b)
    return f
h=h.replace("/*engine.js*/","/*engine.js*//*play.js*//*play2.js*//*play3.js*//*play4.js*//*play5.js*//*arcade.js*/").replace("/*cast.js*/","/*cast.js*//*cast5.js*//*cast6.js*//*cast7.js*//*cast8.js*/").replace("/*scenes.js*/","/*scenes.js*//*scenes5.js*//*scenes6.js*//*scenes7.js*//*scenes8.js*/").replace("/*kk.js*/","/*kk.js*//*kk5.js*//*en.js*/").replace("/*COIN*/",raw("coin"))
import subprocess
# the keys of the English dictionary are the Russian phrases that stand in the page already as the keys of the Kazakh one: only the English goes in, in the same order, and the rest with its keys
EN_=subprocess.run(["node","-e","const R=f=>require('fs').readFileSync('src/'+f,'utf8'),[K,E]=new Function(R('kk.js')+R('kk5.js')+R('en.js')+';return [KK,EN]')(),k=Object.keys(K),q=JSON.stringify;process.stdout.write('/* English, made from src/en.js: the first list goes in the order of KK */\\nconst EN = Object.create(null); { const v = '+q(k.map(x=>E[x]||0))+'; Object.keys(KK).forEach((k, i) => { if (v[i]) EN[k] = v[i]; }); }\\nObject.assign(EN, '+q(Object.fromEntries(Object.entries(E).filter(([x])=>!(x in K))))+');\\n')"],capture_output=True,text=True,check=True,cwd=R).stdout
NLEV=subprocess.run(["node","-p","require('./src/engine.js').Asyk.LEVELS.length"],capture_output=True,text=True,check=True,cwd=R).stdout.strip()
h=h.replace("/*ASSETS*/","const ATLAS="+open(G+"atlas.json").read()+",ASSETS={}"+",GFX="+json.dumps({n:link(n) for n in ("atlas","things","m_atlas","extra","show","more","third","city","party","oyin","skins","chest","chest1","seven")+tuple("x_"+x for x in SKINS)})+",THINGS="+open(G+"things.json").read()+",EXTRA="+open(G+"extra.json").read()+",SHOW="+open(G+"show.json").read()+",MORE="+open(G+"more.json").read()+",THIRD="+open(G+"third.json").read()+",STREET="+open(G+"city.json").read()+",PARTY="+open(G+"party.json").read()+",OYIN="+open(G+"oyin.json").read()+";")
G_=open(S+"game.js").read().replace("/*map.js*/",open(S+"map.js").read()).replace("/*replay.js*/",open(S+"replay.js").read()).replace("/*online.js*/",open(S+("online.js" if site and not trial else "link.js")).read().replace("/*cabinet.js*/",open(S+"cabinet.js").read()+open(S+"extras.js").read()).replace("/*trek.js*/",open(S+"trek.js").read()).replace("/*share.js*/",open(S+"share.js").read()).replace("/*app.js*/",open(S+"app.js").read()).replace("/*crowd.js*/",open(S+"crowd.js").read()).replace("/*box.js*/",open(S+"box.js").read()).replace("/*fest.js*/",open(S+"fest.js").read()).replace("/*pals.js*/",open(S+"pals.js").read()+open(S+"players.js").read()).replace("/*team.js*/",open(S+"team.js").read()).replace("/*find.js*/",open(S+"find.js").read()))
G_=G_.replace("/*oyin.js*/",open(S+"oyin.js").read().replace("/*oyin2.js*/",open(S+"oyin2.js").read()).replace("/*oyin3.js*/",open(S+"oyin3.js").read()).replace("/*oyin4.js*/",open(S+"oyin4.js").read())).replace("/*neon.js*/",open(S+"neon.js").read().replace("/*neon2.js*/",open(S+"neon2.js").read())).replace("/*seven.js*/",open(S+"seven.js").read()).replace("/*fx.js*/",open(S+"fx.js").read().replace("/*fxnew.js*/",open(S+"fxnew.js").read())).replace("/*check.js*/",open(S+"check.js").read()).replace("/*arc.js*/",open(S+"arc.js").read()).replace("/*trial.js*/",open(S+"trial.js").read() if trial else "")
if trial: G_=G_.replace(open(S+"link.js").read(),"")
for f in ("trial-kk.js",) if trial else (): h=h.replace("/*"+f+"*/","\n"+open(S+f).read())
for f in ("engine.js","play.js","play2.js","play3.js","play4.js","play5.js","arcade.js","lands.js","art.js","story.js","cast.js","cast5.js","cast6.js","cast7.js","cast8.js","scenes.js","scenes5.js","scenes6.js","scenes7.js","scenes8.js","sound.js","kk.js","kk5.js","en.js","game.js"): h=h.replace("/*"+f+"*/","\n"+(G_ if f=="game.js" else EN_ if f=="en.js" else open(S+f).read()))
if site and not trial: h=h.replace('<meta name="viewport"','<meta name="description" content="Асық ату: выбивайте асыки из круга. '+NLEV+' уровней, дуэль с другом по сети и уровень дня."><meta property="og:title" content="Асық ату"><meta property="og:description" content="Дуэль с другом, уровень дня и '+NLEV+' уровней. Открывается сразу, ставить ничего не нужно."><meta property="og:type" content="website"><meta property="og:url" content="'+U+'"><meta property="og:site_name" content="Асық ату"><meta property="og:locale" content="ru_RU"><meta property="og:locale:alternate" content="kk_KZ"><meta property="og:image" content="'+U+'icons/link.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Аташка и внук играют в асыки"><meta name="twitter:card" content="summary_large_image">\n<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icons/apple-180.png"><meta name="apple-mobile-web-app-title" content="Асық ату"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black">\n<meta name="viewport"',1).replace('<link rel="icon" href="data:,">','<link rel="icon" type="image/png" href="icons/icon-32.png">',1)
# the loading screen comes first in the page; every picture inside is a part of its own, and after each part the ring is told how much of the page has come
ld=open(S+"load.css").read()
for n in ("b1","b2","b3","s","ata"): ld=ld.replace("/*LD "+n+"*/",raw("ld_"+n))
h=h.replace("/*load.css*/",ld).replace("/*load.html*/",open(S+"load.html").read())
import zlib
p=h.split("</script>"); first=next(i for i,q in enumerate(p) if "ASSETS={}" in q)
p[first+1:first+1]=["<script>ASSETS."+n+"="+json.dumps(A[n]) for n in A]
w=[len(zlib.compress(q.encode())) for q in p]; tot=sum(w)
h="</script>".join(q if i<=first else ("\n<script>LP(%.2f)</script>"%(sum(w[:i])/tot*.97))+q for i,q in enumerate(p))
open(sys.argv[1],"w").write(h); print(len(h)//1024,"KB")
