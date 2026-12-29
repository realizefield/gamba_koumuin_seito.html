# 公務員GAMBA 数学を作る：高校GAMBA「数学ⅠA／ⅡBこれだけは」からしぼり、公務員レベルの5択（ko.py）を足す
# python3 build.py <gamba_seitoのフォルダ> <出力先>
import json,re,sys,os,shutil,subprocess,concurrent.futures as cf
from units import S
from ko import K
G,O=sys.argv[1],sys.argv[2];os.makedirs(O+'/voice',exist_ok=True)
C={};V={};H={}
for k,f in (('a','1a'),('b','2b')):
    t=open(f'{G}/math{f}_koredakewa.html',encoding='utf-8').read()
    H[k]=t;D,_=json.JSONDecoder().raw_decode(t[t.index('const CHAPTERS=')+15:])
    C[k]={c['key']:(c,{p['id']:p for g in c['groups'] for p in g['pats']}) for c in D}
    t=open(f'{G}/vxh/kore{f}.js',encoding='utf-8').read();V[k]=json.loads(t[t.index('{'):t.rindex('}')+1])['ex']
def hs(t):
    h=5381
    for x in t:h=((h*33)&0xffffffff)^ord(x)
    s=''
    while h:h,r=divmod(h,36);s='0123456789abcdefghijklmnopqrstuvwxyz'[r]+s
    return s
E=lambda s:s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
MARU='①②③④⑤⑥⑦⑧⑨⑩⑪⑫';ch=[];ex={};job=[]
for ci,(cn,em,us) in enumerate(S):
    gs=[]
    for uid,un,st,src in us:
        ps=[]
        for part in src.split('|'):
            k,key,ids=part.split(':');c,P=C[k][key]
            for i in ids.split():
                p=dict(P[i]);nid=f'{k}_{key}_{i}';d=dict(V[k][f'{key}-{i}'])
                if '$' not in p['ex'][0]['ans'] and '\\' in p['ex'][0]['ans']: # もとの答えの $ ぬけを補う
                    e0=p['ex'][0]=dict(p['ex'][0]);e0['ans']='$'+e0['ans']+'$';d['c']=hs(e0['stem']+e0['ans'])
                    if '$' not in d['a']:d['a']='$'+d['a']+'$'
                if key=='futoshiki' and i=='c20': # もとは3択なので、1つ足す
                    p['qs']=[{**x,'c':x['c']+[r'$x\leqq 5$']} if len(x['c'])==3 else x for x in p['qs']]
                p['hon']=c['name']+' '+p['lab'];p['id']=nid;p['lab']=MARU[len(ps)];ps.append(p)
                v=d.get('v') or f'kore{f}/{key}-{i}';src_v=os.path.normpath('gamba_seito/vxh/'+v)
                for n in range(len(d['sc'])):job.append((f'{src_v}-{n}.mp3',f'{O}/voice/{nid}-{n}.mp3'))
                d['v']=nid;ex[f'u{ci}-{nid}']=d
        ko=[{'id':f'{uid}k{i+1}','t':'公務員レベル','lab':'','ko':1,'qs':[{'stem':E(s),'c':[E(y) for y in [a]+w],'exp':E(e)}]} for i,(s,a,w,e) in enumerate(K[uid])]
        gs.append({'t':'・ '+un,'uid':uid,'star':st,'pats':ps,'ko':ko})
    ch.append({'key':f'u{ci}','name':cn,'emoji':em,'groups':gs})
def get(j):
    s,d=j
    if os.path.exists(d) and os.path.getsize(d)>500:return
    l=os.path.join(os.path.dirname(os.path.abspath(G)),s)
    if s.startswith('gamba_seito/'):l=G+s[len('gamba_seito'):]
    if os.path.exists(l):shutil.copy(l,d)
    else:
        r=subprocess.run(['curl','-sf','-m','40','--retry','2','-o',d,'https://realizefield.github.io/'+s])
        if r.returncode:return s
with cf.ThreadPoolExecutor(8) as e:bad=[x for x in e.map(get,job) if x]
keep={os.path.basename(d) for _,d in job}|{'ok.mp3','ng.mp3','vx-h.js','kaisetsu.js'}
for f in os.listdir(O+'/voice'):
    if f not in keep:os.remove(f'{O}/voice/{f}')
for f in ('ok.mp3','ng.mp3','vx-h.js'):shutil.copy(f'{G}/vxh/{f}',O+'/voice/'+f)
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
open(O+'/voice/kaisetsu.js','w',encoding='utf-8').write('window.VXH='+J({'u':'koumuin','ex':ex})+';')
np=sum(len(g['pats']) for c in ch for g in c['groups']);nk=sum(len(g['ko']) for c in ch for g in c['groups']);nu=sum(len(c['groups']) for c in ch)
t=H['a']
def rep(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:80]);t=t.replace(a,b)
i=t.index('const CHAPTERS=');j=t.index('</script>',i)
CFG={'title':'公務員GAMBA 数学','sub':'公務員試験の数学','key':'km_sugaku_v1','total':np}
t=t[:i]+'const CHAPTERS='+J(ch)+';\nconst CFG='+J(CFG)+';\n'+t[j:]
t=re.sub(r'<title>.*?</title>','<title>公務員GAMBA 数学</title>',t)
rep('<div class="hdr-sub">江原予備校 GAMBA ／ 共通テスト対策</div><div class="hdr-title">📝 数学ⅠAこれだけは</div>','<div class="hdr-sub">江原予備校 GAMBA ／ 公務員試験対策</div><div class="hdr-title">📐 公務員GAMBA 数学</div>')
t=re.sub(r'<script src="vxh/kore1a\.js[^"]*">','<script src="voice/kaisetsu.js">',t);t=re.sub(r'<script src="vxh/vx-h\.js[^"]*">','<script src="voice/vx-h.js">',t)
rep('</style>\n</head>','.star{color:#c8972a;font-size:.85em;letter-spacing:.05em;white-space:nowrap;margin-left:6px}.kot{background:#8e44ad;color:#fff;border-radius:6px;font-size:.95em;padding:1px 8px}.btn-ko{background:#8e44ad;color:#fff}@media(max-width:480px){.unit{gap:8px;padding:12px 10px}.unit-no{min-width:1.6em}}\n.cred{font-size:.75em;color:var(--muted);text-align:center;margin-top:18px}\n</style>\n</head>')
rep('ci:ci,t:g.t,pats:g.pats}','ci:ci,t:g.t,uid:g.uid,star:g.star,ko:g.ko,pats:g.pats}')
rep("u.pats.forEach(function(p){if(save.wrong[pkey(u,p)])","u.pats.concat(u.ko).forEach(function(p){if(save.wrong[pkey(u,p)])")
a=t.index("  var h='<div class=\"card\"><b>'+esc(CFG.sub)");b=t.index("\n",a)
t=t[:a]+"""  var h='<div class="card"><b>'+esc(CFG.sub)+'　全'+UNITS.length+'単元・'+CFG.total+'パターン＋公務員レベルの5択</b><div class="small">① 単元を選ぶ → ② 🔊めたんの音声解説を聞く → ③ 赤シートで公式と解き方を覚える → ④ 4択ミニテスト → ⑤ 公務員レベルの5択で仕上げ。<br><span class="star">★★★</span> から始めるのがおすすめです。時間があれば <span class="star">★★</span>、<span class="star">★</span> と進みましょう。</div></div>';"""+t[b:]
rep("""'<div class="chhead"><h2><span class="kmk '+u.ch.kamoku+'">数学'+u.ch.kamoku+'</span>'+u.ch.emoji+' '+esc(u.ch.name)+'<span class="small">（'+np+'パターン）</span></h2><a class="chlink" target="_blank" rel="noopener" href="'+u.ch.url+'">📘 本編を開く</a></div>'""","""'<div class="chhead"><h2>'+u.ch.emoji+' '+esc(u.ch.name)+'<span class="small">（'+np+'パターン）</span></h2></div>'""")
rep("var b=save.best[u.n],","var b=save.best[u.uid],")
rep("""esc(gname(u.t))+'</div><div class="unit-s">'""","""esc(gname(u.t))+'<span class="star">'+'★★★'.slice(0,u.star)+'</span></div><div class="unit-s">'""")
rep("""href="'+p.link+'">📘 本編でくわしく：'+esc(u.ch.name)+' '+p.lab+'</a>""","""href="'+p.link+'">📘 高校GAMBAでくわしく：'+esc(p.hon)+'</a>""")
rep("""var w=wrongOf(n).length;
  var h=""","""var w=wrongOf(n).length;st(n);
  var h=""")
rep("function unitView(","function st(n){try{localStorage.setItem('km_sugaku_last',n);}catch(e){}}\nfunction unitView(")
rep("""パターン。赤い部分が隠れています。""","""パターン。例題の「▶ ポップ解説をひらく」で、めたんの音声解説が聞けます。赤い部分が隠れています。""")
rep("""の4択ミニテストに挑戦""","",0)
rep("""✏️ 4択ミニテストに挑戦（'+u.pats.length+'問）</button>';""","""✏️ 4択ミニテストに挑戦（'+u.pats.length+'問）</button>';
  h+='<button class="btn btn-ko btn-block" id="goko">🏛️ 公務員レベルの5択に挑戦（'+u.ko.length+'問）</button>';""")
rep("document.getElementById('go').onclick=function(){startQuiz(n,false);};","document.getElementById('go').onclick=function(){startQuiz(n,false);};\n  document.getElementById('goko').onclick=function(){startQuiz(n,false,true);};")
rep("function startQuiz(n,onlyWrong){","function startQuiz(n,onlyWrong,ko){")
rep("else{var u=unitByN(n);u.pats.forEach(","else{var u=unitByN(n);(ko?u.ko:u.pats).forEach(")
rep("S={n:n,only:onlyWrong,","S={n:n,ko:!!ko,only:onlyWrong,")
rep("'　4択ミニテスト（'","'　'+(S.ko?'公務員レベルの5択':S.only?'ミニテスト':'4択ミニテスト')+'（'")
rep("""（パターン'+it.p.lab+' '+it.p.t+(S.n""","""（'+(it.p.ko?'<span class="kot">公務員レベル</span>':'パターン'+it.p.lab+' '+it.p.t)+(S.n""")
rep("['①','②','③','④'][k]","['1','2','3','4','5'][k]")
rep("""🔁 このパターンの公式と例題を見直す</button>'+
          '<a class="btn btn-gold btn-sm" target="_blank" rel="noopener" href="'+it.p.link+'">📘 本編で復習：'+esc(it.u.ch.name)+' '+it.p.lab+'</a></div>';""","""🔁 公式と例題を見直す</button>'+
          (it.p.ko?'':'<a class="btn btn-gold btn-sm" target="_blank" rel="noopener" href="'+it.p.link+'">📘 高校GAMBAで復習</a>')+'</div>';""")
rep("it.u.n+'|'+it.p.id+'\">","it.u.n+(it.p.ko?'':'|'+it.p.id)+'\">")
rep("go('unit/'+v[0]+'/'+v[1]);","go('unit/'+v[0]+(v[1]?'/'+v[1]:''));")
rep("if(!S.only&&S.n){save.best[S.n]=","if(!S.only&&S.n&&!S.ko){save.best[unitByN(S.n).uid]=")
rep("""if(S.n){a+='<div class="row">';""","""if(S.n&&!S.ko&&!S.only)a+='<div class="row"><button class="btn btn-ko" id="gk">🏛️ 公務員レベルの5択へ</button></div>';
  if(S.n){a+='<div class="row">';""")
rep("var nx=document.getElementById('nx');if(nx)","var gk=document.getElementById('gk');if(gk)gk.onclick=function(){startQuiz(S.n,false,true);};\n  var nx=document.getElementById('nx');if(nx)")
rep("""<h2><span class="kmk '+ch.kamoku+'">数学'+ch.kamoku+'</span>'+esc(ch.name)+'</h2>""","""<h2>'+esc(ch.name)+'</h2>""")
rep('<div class="wrap" id="app"></div>','<div class="wrap" id="app"></div>\n<div class="cred">音声：VOICEVOX:四国めたん<br>5択問題は江原予備校のオリジナルです（過去問の転載ではありません）。</div>')
open(O+'/index.html','w',encoding='utf-8').write(t)
print('単元',nu,'パターン',np,'4択',sum(len(p['qs']) for c in ch for g in c['groups'] for p in g['pats']),'5択',nk,'音声',len(job),'取れない',bad[:5],len(bad),'共通テスト',t.count('共通テスト'))
