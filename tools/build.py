"""Puts everything into one file. usage: build.py OUT.html [site]  (site: with online.js, for the open web page)"""
import base64, json, os, sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S=R+"/src/"; G=R+"/gfx/"
h=open(S+"index.src.html").read()
A={n:"data:image/webp;base64,"+base64.b64encode(open(G+n+".webp","rb").read()).decode() for n in ("atlas","alshy","buk","shik","taike","rock0","rock1","m_atlas","m_buk","m_alshy")}
site=len(sys.argv)>2
if site: del A["m_atlas"]      # 226 KB that only owners of ornaments need: the site loads gfx/m_atlas.webp when it is wanted
h=h.replace("/*ASSETS*/","const ATLAS="+open(G+"atlas.json").read()+",ASSETS="+json.dumps(A)+";")
G_=open(S+"game.js").read().replace("/*replay.js*/",open(S+"replay.js").read()).replace("/*online.js*/",open(S+("online.js" if site else "link.js")).read().replace("/*cabinet.js*/",open(S+"cabinet.js").read()+open(S+"extras.js").read()).replace("/*trek.js*/",open(S+"trek.js").read()).replace("/*share.js*/",open(S+"share.js").read()).replace("/*box.js*/",open(S+"box.js").read()))
for f in ("engine.js","lands.js","art.js","story.js","sound.js","kk.js","game.js"): h=h.replace("/*"+f+"*/","\n"+(G_ if f=="game.js" else open(S+f).read()))
if site: h=h.replace('<meta name="viewport"','<meta name="description" content="Асық ату: выбивайте асыки из круга. 100 уровней, дуэль с другом по сети и уровень дня."><meta property="og:title" content="Асық ату"><meta property="og:description" content="Дуэль с другом, уровень дня и 100 уровней. Открывается сразу, ставить ничего не нужно.">\n<meta name="viewport"',1)
open(sys.argv[1],"w").write(h); print(len(h)//1024,"KB")
