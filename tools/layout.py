"""Lays the saved screens out with WeasyPrint (no browser here). usage: layout.py DIR W H SCALE OUT names..."""
import sys,re,io,glob
from concurrent.futures import ProcessPoolExecutor as P
D,W,H,SC,OUT,*N=sys.argv[1:]; W,H,SC=int(W),int(H),float(SC); F="/home/user/asyk/node_modules/@fontsource/"
def fonts():
    from fontTools.ttLib import TTFont
    from fontTools.merge import Merger
    import os
    for d,ws in (("unbounded",(600,800)),("golos-text",(400,500,700))):
        for w in ws:
            o=f"/tmp/{d}-{w}.ttf"
            if os.path.exists(o): continue
            fs=[]
            for x in ("cyrillic","cyrillic-ext","latin"):
                t=TTFont(f"{F}{d}/files/{d}-{x}-{w}-normal.woff2"); t.flavor=None
                for g in ("GSUB","GPOS","GDEF","STAT"):
                    if g in t: del t[g]
                q=f"/tmp/{d}-{x}-{w}.ttf"; t.save(q); fs.append(q)
            Merger().merge(fs).save(o)
css="".join(f"@font-face{{font-family:'{n}';font-weight:{w};src:url(file:///tmp/{d}-{w}.ttf)}}" for n,d,ws in (("Unbounded","unbounded",(600,800)),("Golos Text","golos-text",(400,500,700))) for w in ws)
def one(n):
    import weasyprint, pypdfium2
    h=open(f"{D}/{n}.html").read(); h=h.replace("<button","<btn").replace("</button>","</btn>"); h=re.sub(r"<style>.*?</style>",lambda m:m[0].replace("button","btn").replace("canvas","img").replace("<style>","<style>btn{display:block;text-align:center}[hidden]{display:none}"),h,flags=re.S).replace("(<btn","(<btn"); h=re.sub(r"inset:0","top:0;right:0;bottom:0;left:0",h).replace("minmax(0,1fr)","1fr"); h=re.sub(r"repeat\((\d),1fr\)",lambda m:" ".join(["1fr"]*int(m[1])),h); h=re.sub(r'<path class="on"','<path fill="#ffc845" class="on"',h); h=re.sub(r'<path class=""','<path fill="#0006" class=""',h); h=re.sub(r'(<btn class="ic.*?<svg )',r'\1fill="none" stroke="#f8ecd0" stroke-width="2.2" ',h); h=h.replace("minmax(120px,1fr)","1fr").replace("height:100%;margin:0;overflow:hidden",f"height:{H}px;margin:0;overflow:hidden")
    h=h.replace("<style>",f"<style>@page{{size:{W}px {H}px;margin:0}}{css}",1); h=re.sub(r'(id="app"[^>]*?)style="',rf'\1style="width:{W}px;height:{H}px;',h) if 'id="app"' in h else h
    b=weasyprint.HTML(string=h,base_url="/").write_pdf(); return pypdfium2.PdfDocument(b)[0].render(scale=SC*96/72).to_pil()
if __name__=="__main__":
    from PIL import Image
    fonts()
    with P(4) as p: L=list(p.map(one,N))
    s=Image.new("RGB",(sum(i.width+8 for i in L),max(i.height for i in L)),(255,0,255)); x=0
    for i in L: s.paste(i,(x,0)); x+=i.width+8
    s.save(OUT,quality=90)
