# python3 test.py <出力先> <katexのdist>
import threading,functools,http.server,sys,os,mimetypes;from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
O,KX=sys.argv[1:3];sv=http.server.ThreadingHTTPServer(("",0),functools.partial(H,directory=O));P=sv.server_address[1];threading.Thread(target=sv.serve_forever,daemon=True).start()
def rt(r):
    u=r.request.url
    if 'localhost' in u:return r.continue_()
    if 'katex@' in u:
        f=KX+u.split('/dist')[1];return r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
    r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']);c=b.new_context(viewport={'width':390,'height':844});g=c.new_page();er=[];wn=[];mp=[]
    g.on('pageerror',lambda e:er.append(str(e)[:120]));g.on('console',lambda m:wn.append(m.text[:120]) if m.type in('warning','error') and 'ERR_FAILED' not in m.text else None);g.on('response',lambda r:mp.append((r.url.split('/')[-1],r.status)) if '.mp3' in r.url or r.status>=400 else None)
    c.route('**/*',rt);U=f'http://localhost:{P}/index.html';g.goto(U);g.wait_for_timeout(600);g.screenshot(path='/tmp/s_home.png')
    n=g.locator('.unit').count();print('単元',n)
    for i in range(1,n+1):
        g.evaluate(f"location.hash='unit/{i}'");g.wait_for_timeout(120)
        pt,vx=g.locator('.pat').count(),g.locator('.vxb').count();ke=g.locator('.katex-error').count();sw=g.evaluate('document.documentElement.scrollWidth')
        raw=g.evaluate("[...document.querySelectorAll('#app *')].filter(e=>!e.closest('.katex')&&[...e.childNodes].some(x=>x.nodeType==3&&/\\$|\\\\[a-z]/.test(x.data))).length")
        if pt!=vx or ke or sw>390 or raw:print('NG',i,pt,vx,ke,sw,raw)
        for q in('go','goko'):
            g.evaluate(f"location.hash='unit/{i}'");g.wait_for_timeout(60);g.click('#'+q);cs=g.locator('.q-card').count();m=5 if q=='goko' else 4
            bad=g.evaluate(f"[...document.querySelectorAll('.q-card')].filter(x=>{{let c=[...x.querySelectorAll('.choice')].map(e=>e.innerText);return c.length!={m}||new Set(c.map(s=>s.slice(1))).size!={m}}}).map(x=>x.innerText.slice(0,60))")
            for k in range(cs):g.locator('.q-card').nth(k).locator('.choice').nth(k%m).click()
            g.click('#grade');r=g.locator('.right').count();e2=g.locator('.katex-error').count();s2=g.evaluate('document.documentElement.scrollWidth')
            if bad or r!=cs or e2 or s2>390:print('NGq',i,q,cs,r,e2,s2,bad)
            if i==13 and q=='goko':g.screenshot(path='/tmp/s_ko.png',full_page=True)
            g.locator('#back').click();g.wait_for_timeout(40)
    g.evaluate("location.hash='home'");g.wait_for_timeout(200);print('まちがい記録',g.locator('#allw').inner_text(),g.locator('.badge.b-no').count());g.click('#allw');print(g.locator('.q-card').count())
    g.evaluate("location.hash='unit/13'");g.wait_for_timeout(300);g.screenshot(path='/tmp/s_u.png');g.locator('.vxb button').first.click();g.wait_for_timeout(2500);g.screenshot(path='/tmp/s_v.png');print(er,wn[:5],mp[:4],[x for x in mp if x[1]>=400])
    b.close()
