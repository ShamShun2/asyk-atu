"""Puts everything into one file. usage: build.py OUT.html [site|trial]  (site: with online.js, for the open web page; trial: the page of things not yet in the game, without the server)"""
import base64, hashlib, json, os, sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S=R+"/src/"; G=R+"/gfx/"
h=open(S+"index.src.html").read()
raw=lambda n:"data:image/webp;base64,"+base64.b64encode(open(G+n+".webp","rb").read()).decode()
A={("atlas" if n=="atlas_s" else n):raw(n) for n in ("atlas_s","w_atlas","alshy","buk","shik","taike","rock0","rock1","rock2","m_buk","m_alshy","m_shik","m_taike")}
site=len(sys.argv)>2; trial=site and sys.argv[2]=="trial"
if trial: h=h.replace("/*engine.js*/</script>","window.ASYK_TRIAL=1;/*engine.js*/</script>").replace("/*kk.js*/","/*kk.js*//*trial-kk.js*/").replace("<title>Асық ату</title>","<title>Асық ату: проба</title><meta name=\"robots\" content=\"noindex\">")
SKINS=("zerger","barys","janartau","aidahar","kiiz","muz","kariptas","kese")
U="https://shamshun2.github.io/asyk-atu/"
# the sharp sheets: beside the page on the site (?v= the content, so an old copy is never shown), inside the file otherwise
link=lambda n:"gfx/"+n+".webp?v="+hashlib.md5(open(G+n+".webp","rb").read()).hexdigest()[:8] if site else raw(n)
h=h.replace("/*engine.js*/","/*engine.js*//*arcade.js*/").replace("/*COIN*/",raw("coin"))
h=h.replace("/*ASSETS*/","const ATLAS="+open(G+"atlas.json").read()+",ASSETS="+json.dumps(A)+",GFX="+json.dumps({n:link(n) for n in ("atlas","things","m_atlas","extra","show","skins")+tuple("x_"+x for x in SKINS)})+",THINGS="+open(G+"things.json").read()+",EXTRA="+open(G+"extra.json").read()+",SHOW="+open(G+"show.json").read()+";")
G_=open(S+"game.js").read().replace("/*replay.js*/",open(S+"replay.js").read()).replace("/*online.js*/",open(S+("online.js" if site and not trial else "link.js")).read().replace("/*cabinet.js*/",open(S+"cabinet.js").read()+open(S+"extras.js").read()).replace("/*trek.js*/",open(S+"trek.js").read()).replace("/*share.js*/",open(S+"share.js").read()).replace("/*app.js*/",open(S+"app.js").read()).replace("/*crowd.js*/",open(S+"crowd.js").read()).replace("/*box.js*/",open(S+"box.js").read()))
G_=G_.replace("/*fx.js*/",open(S+"fx.js").read()).replace("/*arc.js*/",open(S+"arc.js").read()).replace("/*trial.js*/",open(S+"trial.js").read() if trial else "")
if trial: G_=G_.replace(open(S+"link.js").read(),"")
for f in ("trial-kk.js",) if trial else (): h=h.replace("/*"+f+"*/","\n"+open(S+f).read())
for f in ("engine.js","arcade.js","lands.js","art.js","story.js","sound.js","kk.js","game.js"): h=h.replace("/*"+f+"*/","\n"+(G_ if f=="game.js" else open(S+f).read()))
if site and not trial: h=h.replace('<meta name="viewport"','<meta name="description" content="Асық ату: выбивайте асыки из круга. 112 уровней, дуэль с другом по сети и уровень дня."><meta property="og:title" content="Асық ату"><meta property="og:description" content="Дуэль с другом, уровень дня и 112 уровней. Открывается сразу, ставить ничего не нужно."><meta property="og:type" content="website"><meta property="og:url" content="'+U+'"><meta property="og:site_name" content="Асық ату"><meta property="og:locale" content="ru_RU"><meta property="og:locale:alternate" content="kk_KZ"><meta property="og:image" content="'+U+'icons/link.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Аташка и внук играют в асыки"><meta name="twitter:card" content="summary_large_image">\n<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icons/apple-180.png"><meta name="apple-mobile-web-app-title" content="Асық ату"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black">\n<meta name="viewport"',1).replace('<link rel="icon" href="data:,">','<link rel="icon" type="image/png" href="icons/icon-32.png">',1)
open(sys.argv[1],"w").write(h); print(len(h)//1024,"KB")
