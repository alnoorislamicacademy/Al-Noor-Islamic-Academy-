# tajweed-data.js से 6 और 10 पन्ने वाली PDF बनाता है (हाथ से चलाने की ज़रूरत नहीं)
import re,os,sys,json,shutil,subprocess,urllib.request,weasyprint,qrcode
from PIL import Image,ImageDraw
W_='.tj';os.makedirs(W_,exist_ok=True)
s=open('tajweed-data.js',encoding='utf-8').read();D=json.loads(s[s.index('{'):s.rindex('}')+1])
def get(n,u):
    if not os.path.exists(W_+'/'+n): urllib.request.urlretrieve(u,W_+'/'+n)
get('jn.ttf','https://raw.githubusercontent.com/abid-mujtaba/ttf-jameel-noori-nastaleeq/HEAD/Jameel%20Noori%20Nastaleeq.ttf')
get('tiro.ttf','https://raw.githubusercontent.com/google/fonts/main/ofl/tirodevanagarihindi/TiroDevanagariHindi-Regular.ttf')
shutil.copy('tajweed-arabic.ttf',W_+'/ar.ttf');Image.open('tajweed-makharij.jpg').save(W_+'/makh.png')
im=Image.open('icon-512.png').convert('RGBA');m=Image.new('L',(512,512),0);ImageDraw.Draw(m).ellipse((0,0,511,511),fill=255);im.putalpha(m);im.save(W_+'/logo.png')
APP='https://al-noor-islamic-academy.alnooracademy.workers.dev/';WA='https://wa.me/919608480708';PH='9608480708'
qrcode.make(APP,border=2).save(W_+'/qr.png')
SG=D['signs'];MKL=D['makhLetters'];X={int(k):v for k,v in D['examples'].items()}
M={'ur':('Urdu','JN',12.5,1.7,'ایپ کھولنے کے لیے اسکین کریں','فون','فون / واٹس ایپ','ایپ<br>کھولیں','طالبِ علم کا نام','تاریخِ آغاز'),
'hi':('Hindi','TI',11.5,1.5,'ऐप खोलने के लिए स्कैन करें','फ़ोन','फ़ोन / व्हाट्सऐप','ऐप<br>खोलें','तालिबे इल्म का नाम','शुरू करने की तारीख़'),
'ro':('Roman','TI',11.5,1.45,'App kholne ke liye scan karein','Phone','Phone / WhatsApp','App<br>kholein','Talib-e-ilm ka naam','Shuru karne ki tareekh'),
'en':('English','TI',11.5,1.45,'Scan to open the app','Phone','Phone / WhatsApp','Open<br>App',"Student's name",'Starting date')}
L={}
for k,(n,f,fs,lh,scan,ph,wa,app,name,date) in M.items():
    d=dict(D[k]);d.update(f=f,fs=fs,lh=lh,scan=scan,ph=ph,wa=wa,app=app,name=name,date=date,sg='|'.join(d['signs']),
      T='\n'.join('#'+r['h']+'\n'+'\n'.join(r['p']) for r in d['rules']),W=';'.join('|'.join(w) for w in d['waqf']));L[n]=d;d['k']=k
def ar(s): return f'<i class="a">\u202b{s}\u202c</i>'
def page(lang,d,scale,extra=''):
    u=lang=='Urdu';br=lambda s:s if u else re.sub(r'\[(.*?)\]',lambda m:ar(m.group(1)),s)
    start,end=('right','left') if u else ('left','right')
    secs=[]
    for l in d['T'].split('\n'):
        if l[0]=='#': secs.append([l[1:],[]])
        else:
            if l[0]=='*': a,b=l[1:].split(':',1);l=f'<b>{a}:</b>{b}'
            secs[-1][1].append(br(l))
    assert len(secs)==19
    body=''
    sg=d['sg'].split('|')
    body+='<table class="sg">'+''.join('<tr>'+''.join(f'<td><span class="a">{SG[k]}</span><small>{sg[k]}</small></td>' for k in range(j,j+6))+'</tr>' for j in (0,6))+'</table>'
    for i,(t,li) in enumerate(secs,1):
        h=f'<section class="s{i}"><h2><span>{i}.</span>&#160;{t}</h2><ul>'+''.join(f'<li><b class="d">●</b> {x}</li>' for x in li)+'</ul>'
        if i in X:
            w=X[i];n=3 if (len(w)<6 or sum(len(re.sub('[\u064b-\u065f\u0670\u06e1 ←]','',x)) for x in w)>31) else 6;n=2 if i==13 and scale>1 else n
            h+='<table class="ex">'+''.join('<tr>'+(f'<th rowspan="{-(-len(w)//n)}">{d["ex"]}</th>' if k==0 else '')+''.join(f'<td>{x}</td>' for x in w[k:k+n])+'</tr>' for k in range(0,len(w),n))+'</table>'
        else:
            W=[x.split('|') for x in d['W'].split(';')];W+=[['','']]*(len(W)%2);k=len(W)//2
            h+='<table class="w">'+''.join('<tr>'+''.join(f'<th><span class="a">{a}</span></th><td>{b}</td>' for a,b in (W[j],W[j+k]))+'</tr>' for j in range(k))+'</table>'
        body+=h+'</section>'
    mk=d['mk'];half=lambda r:'<table class="mk">'+''.join(f'<tr><th><span class="a">\u202b{MKL[j]}\u202c</span></th><td>{mk[j]}</td></tr>' for j in r)+'</table>'
    front=f'''<header><table><tr><td class="l"><img src="logo.png"></td><td><h1>{d['title']}</h1><div>{d['sub']}</div></td><td class="ac">{d['ac']}</td></tr></table></header>
<h3>{d['intro']}</h3><div class="box"><h2>{d['h1']}</h2><p>{d['p1']}</p></div>
<div class="box"><h2>{d['h2']}</h2><ol>{''.join(f'<li>{x}</li>' for x in d['steps'])}</ol></div>
<div class="box"><h2>{d['h3']}</h2><table class="two"><tr><td>{half(range(8))}</td><td>{half(range(8,16))}</td></tr></table></div>
<div class="box"><h2>{d['h4']}</h2><p>{d['p4']}<br>{d['addr']}<br>{d['wa']}: <a href="{WA}"><bdi dir="ltr">{PH}</bdi></a></p></div>
<div class="box"><table class="st"><tr><td>{d['name']}: ......................................................<br>{d['date']}: ......................................................</td><td class="btn"><a href="{APP}">{d['app']}</a></td></tr></table></div>
<div class="map"><h3>{d['map']}</h3><img src="makh.png"></div>'''
    foot=f'<footer><table><tr><td class="q"><a href="{APP}"><img src="qr.png"></a></td><td>{d["ac"]}</td><td>{d["scan"]}</td><td>{d["ph"]}: <a href="tel:+91{PH}"><bdi dir="ltr">{PH}</bdi></a></td></tr></table></footer>'
    fs=d['fs']*scale;fam=d['f']
    css=f'''@font-face{{font-family:JN;src:url(jn.ttf)}}@font-face{{font-family:TI;src:url(tiro.ttf)}}@font-face{{font-family:Q;src:url(ar.ttf)}}
@page{{size:A4;margin:9mm 12mm 20mm;@bottom-center{{content:element(ft);width:100%}}@bottom-{'left' if u else 'right'}{{content:counter(page);font-size:8pt}}}}
body{{margin:0;font-family:{fam};direction:{'rtl' if u else 'ltr'};text-align:{start};font-size:{fs}pt;line-height:{d['lh']};color:#111}}
.a{{font-family:Q;font-style:normal}}i.a{{font-size:1.15em;unicode-bidi:isolate}}
table{{width:100%;border-collapse:collapse}}td,th{{font-weight:normal;vertical-align:middle}}a{{color:#1b5e3a;text-decoration:none}}b{{font-weight:normal;color:#1b5e3a}}
header{{background:#1b5e3a;color:#fff;padding:{2.8 if u else 1.5}mm 2mm 1mm;text-align:center}}header td{{line-height:1.5}}header h1{{font-weight:normal;margin:0;font-size:{15 if lang!='English' else 14}pt;line-height:1.6}}header div{{font-size:9pt}}header .l{{width:14mm}}header img{{width:13mm;height:13mm}}header .ac{{width:56mm;font-size:{16 if u else 13.5}pt;color:#ffe27a;border-{start}:1pt solid #f1e3a8}}
h3{{text-align:center;color:#1b5e3a;font-weight:normal;font-size:16pt;margin:1mm 0;line-height:1.7}}
.box,section{{border:1pt solid #c3aa5c;border-radius:5px;padding:0 3mm 1.2mm;margin-bottom:1.6mm;break-inside:avoid}}
.box p{{margin:0}}h2{{font-weight:normal;color:#1b5e3a;font-size:{fs*1.15}pt;margin:0;border-bottom:.6pt solid #e3d9b5;line-height:{1.75 if u else 1.45}}}h2 span{{color:#8a6d1d}}
ul,ol{{margin:0;padding-{start}:5mm;padding-{end}:0}}
section ul{{{{padding:0}}}}section li{{{{display:inline;margin-{end}:2.5mm}}}}section li::before{{{{content:"• ";color:#8a6d1d}}}}
.mk th,.mk td{{border:.6pt solid #d6c992;padding:0 1.5mm;font-size:{fs*.82}pt;line-height:{1.7 if u else 1.3};height:{8.6}mm}}.mk th{{width:23%;background:#f5f0dc;font-size:13pt;color:#1b5e3a}}.two>tbody>tr>td{{width:50%;vertical-align:top;padding:1mm .7mm}}
.btn{{width:24mm;text-align:center}}.btn a{{display:block;background:#1b5e3a;color:#fff;border-radius:50%;width:19mm;height:14mm;padding:4mm 2mm 1mm;font-size:10pt;line-height:1.5}}
.map{{break-before:page;break-after:page;text-align:center;border:1pt solid #c3aa5c;border-radius:5px;padding:3mm}}.map h3{{font-size:20pt}}.map img{{width:168mm}}
.sg{{table-layout:fixed;border-collapse:separate;border-spacing:1mm}}.sg td{{border:.8pt solid #d6c992;background:#fdfaf0;text-align:center;line-height:1.7;padding:.5mm 0 0}}.sg .a{{font-size:20pt;display:block}}.sg small{{display:block;font-size:9pt;line-height:1.6;color:#1b5e3a}}
.ex{{border-collapse:separate;border-spacing:.8mm}}.ex td{{border:.8pt solid #d6c992;background:#fdfaf0;text-align:center;direction:rtl;font-family:Q;font-size:{17.5*(scale if scale>1 else min(1,scale+.04))}pt;line-height:1.7;padding:0 .5mm}}.ex th{{width:{13 if u else 17}mm;color:#8a6d1d;font-size:{fs*.8}pt}}
.w th,.w td{{border:.6pt solid #d6c992;padding:0 1.5mm;font-size:{fs*.88}pt;line-height:{1.75 if u else 1.35}}}.w th{{width:8%;background:#f5f0dc}}.w td{{width:42%}}.w .a{{font-size:12pt}}
.box{{font-size:{d['fs']*min(1,scale)}pt}}.box h2{{font-size:{d['fs']*min(1,scale)*1.15}pt}}.mk td{{font-size:{d['fs']*.82*min(1,scale)}pt}}footer{{position:running(ft)}}footer table{{border-top:1pt solid #1b5e3a;font-size:8.5pt;line-height:1.6}}footer td{{text-align:center;white-space:nowrap}}footer .q{{width:14mm}}footer img{{display:block;width:13mm;height:13mm}}'''
    return f'<!doctype html><html lang="{ {"Urdu":"ur","Hindi":"hi","Roman":"en","English":"en"}[lang]}"><head><meta charset="utf-8"><style>{css}{extra}</style></head><body>{foot}{front}{body}</body></html>'
def render(h): return weasyprint.HTML(string=h,base_url=W_+'/').render()
def layout(doc):
    out=[]
    for p in doc.pages:
        P=p._page_box;c=[];bot=0
        for x in P.descendants():
            e=getattr(x,'element',None)
            if x.element_tag=='section' and e is not None:
                k=e.get('class');bot=max(bot,x.position_y+x.margin_height())
                if k not in c:c.append(k)
        out.append((c,P.margin_top+P.height-bot if c else 0))
    return out
for lang,d in L.items():
    for pages,scales in ((6,(1,.96,.92)),(10,(1.85,1.75,1.65,1.55,1.47,1.4))):
        if str(pages) not in (sys.argv[1:] or ['6','10']): continue
        for scale in scales:
            doc=render(page(lang,d,scale))
            if len(doc.pages)<=pages: break
        base=layout(doc);ids=[c for c,g in base];extra=''
        for c,g in base:
            if not c: continue
            for f in (.95,.8,.6,.4,.2):
                e=min(g*f/len(c)/2,34)
                t=extra+''.join(f'.{k}{{padding-top:{e}px;padding-bottom:{e+4}px}}' for k in c)
                if [c for c,g in layout(render(page(lang,d,scale,t)))]==ids: extra=t;break
        D2=render(page(lang,d,scale,extra));D2.write_pdf(f"tajweed-{pages}-{d['k']}.pdf")
        print(lang,pages,len(D2.pages),scale)
