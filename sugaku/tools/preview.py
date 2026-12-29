# 確認用ページ：python3 -I preview.py <out> <出力先> <katexのdist>
import sys,re,base64,json,os,glob
O,D,K=sys.argv[1:4];os.makedirs(D,exist_ok=True);b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
t=open(O+'/index.html',encoding='utf-8').read()
css=open(K+'/katex.min.css').read();css=re.sub(r'src:url\((fonts/[^)]+\.woff2)\)[^;}]*',lambda m:'src:url(data:font/woff2;base64,'+b(K+'/'+m[1])+') format("woff2")',css)
sc=lambda s:'<script>'+s.replace('</script','<\\/script')+'</script>'
def sub(rx,s):
    global t
    t,n=re.subn(rx,lambda m:s,t);assert n==1,(n,rx)
sub(r'<link rel="stylesheet" href="https://cdn[^>]*>','<style>'+css+'</style>')
sub(r'<script[^>]*katex\.min\.js"[^>]*></script>',sc(open(K+'/katex.min.js').read()))
sub(r'<script[^>]*auto-render\.min\.js"[^>]*></script>',sc(open(K+'/contrib/auto-render.min.js').read()))
v=open(O+'/voice/vx-h.js',encoding='utf-8').read()
a="return LIB+(d.v||V+'/'+no)+'-'+k+'.mp3';";assert a in v
v=v.replace(a,"return KOE[d.v+'-'+k]||'';").replace("fx.src=LIB+'ok.mp3'","fx.src=KOE.ok").replace("fx.src=LIB+'ng.mp3'","fx.src=KOE.ng");assert "LIB+'" not in v
sub(r'<script src="voice/kaisetsu\.js"></script>',sc(open(O+'/voice/kaisetsu.js',encoding='utf-8').read()))
sub(r'<script src="voice/vx-h\.js"></script>',sc('window.KOE='+json.dumps({x:'data:audio/mpeg;base64,'+b(f'{O}/voice/{x}.mp3') for x in('ok','ng')})+';'+v))
sub(r'(?m)^  var w=wrongOf\(n\)\.length;st\(n\);','  var w=wrongOf(n).length;st(n);var koe=document.createElement("script");koe.src="koe_"+u.uid+".js";document.head.appendChild(koe);')
open(D+'/index.html','w',encoding='utf-8').write(t)
C,_=json.JSONDecoder().raw_decode(t[t.index('const CHAPTERS=')+15:])
for c in C:
    for g in c['groups']:
        o={os.path.basename(f)[:-4]:'data:audio/mpeg;base64,'+b(f) for p in g['pats'] for f in glob.glob(f"{O}/voice/{p['id']}-*.mp3")}
        open(f"{D}/koe_{g['uid']}.js",'w').write('Object.assign(window.KOE,'+json.dumps(o)+');')
