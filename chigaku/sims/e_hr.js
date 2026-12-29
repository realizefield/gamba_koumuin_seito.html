/* 動くHR図：もとの ginga1.html のものを、そのまま使う */
SIMS.u03_hr = {
  title: "HR図の上で、星の一生をたどろう",
  html: `<div class="kyu" style="padding:0;border:0;margin:0"><div class="hr-app" id="hr-app">
  <div class="hr-top">
    <div class="hr-mass">
      <button type="button" class="hr-mass-btn active" data-mass="sun">☀️ 太陽くらいの星</button>
      <button type="button" class="hr-mass-btn" data-mass="big">💥 太陽の8倍以上の重い星</button>
    </div>
  </div>
  <div class="hr-wrap">
    <svg id="hr-svg" viewBox="0 0 640 470" role="img" aria-label="HR図(ヘルツシュプルング・ラッセル図)">
      <defs>
        <linearGradient id="hr-tg" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#9BB0FF"/><stop offset="0.17" stop-color="#AABFFF"/>
          <stop offset="0.33" stop-color="#CAD7FF"/><stop offset="0.5" stop-color="#F8F7FF"/>
          <stop offset="0.67" stop-color="#FFF4D6"/><stop offset="0.83" stop-color="#FFD2A1"/>
          <stop offset="1" stop-color="#FFA060"/>
        </linearGradient>
        <radialGradient id="hr-glow"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      </defs>
      <rect x="70" y="20" width="540" height="390" rx="8" fill="#0F1530"/>
      <rect x="70" y="412" width="540" height="10" fill="url(#hr-tg)"/>
      <g id="hr-grid" stroke="#2A335A" stroke-width="1"></g>
      <!-- 領域 -->
      <path id="hr-ms" class="hr-region" data-region="ms" d="M88,72 C190,135 320,212 415,230 C495,246 545,300 595,338 L588,374 C530,335 480,280 415,258 C320,240 180,170 78,100 Z" fill="#4FC3F7" fill-opacity="0.22" stroke="#4FC3F7" stroke-opacity="0.6"/>
      <ellipse class="hr-region" data-region="rg" cx="525" cy="165" rx="85" ry="38" fill="#FF8A65" fill-opacity="0.22" stroke="#FF8A65" stroke-opacity="0.7"/>
      <ellipse class="hr-region" data-region="sg" cx="400" cy="52" rx="200" ry="20" fill="#FFB74D" fill-opacity="0.18" stroke="#FFB74D" stroke-opacity="0.6"/>
      <ellipse class="hr-region" data-region="wd" cx="235" cy="350" rx="95" ry="26" fill="#E0E0E0" fill-opacity="0.2" stroke="#E0E0E0" stroke-opacity="0.7"/>
      <text x="250" y="215" class="hr-rlabel" fill="#81D4FA" transform="rotate(28 250 215)">主系列星</text>
      <text x="525" y="150" class="hr-rlabel" fill="#FFAB91" text-anchor="middle">赤色巨星</text>
      <text x="400" y="57" class="hr-rlabel" fill="#FFCC80" text-anchor="middle">超巨星</text>
      <text x="215" y="380" class="hr-rlabel" fill="#EEEEEE" text-anchor="middle">白色矮星</text>
      <!-- 太陽(現在) -->
      <circle cx="407" cy="244" r="5" fill="#FFF176" stroke="#fff"/>
      <text x="420" y="270" fill="#FFF59D" font-size="12">現在の太陽</text>
      <path id="hr-trail" fill="none" stroke="#FFEB3B" stroke-width="2.5" stroke-dasharray="6 4" d=""/>
      <circle id="hr-flash" cx="0" cy="0" r="0" fill="url(#hr-glow)" opacity="0"/>
      <circle id="hr-star" cx="0" cy="0" r="9" fill="#FFF" stroke="#fff" stroke-width="2"/>
      <!-- 軸 -->
      <g id="hr-axis" font-size="13" fill="#37474F"></g>
      <text x="340" y="462" text-anchor="middle" font-size="13" fill="#37474F">スペクトル型(表面温度)　高い ← → 低い</text>
      <text x="22" y="215" text-anchor="middle" font-size="13" fill="#37474F" transform="rotate(-90 22 215)">絶対等級(本当の明るさ)　暗い ← → 明るい</text>
    </svg>
  </div>
  <div class="hr-panel">
    <div class="hr-step-no" id="hr-step-no"></div>
    <div class="hr-stage" id="hr-stage"></div>
    <div class="hr-text" id="hr-text"></div>
    <div class="hr-core" id="hr-core"></div>
  </div>
  <div class="hr-ctrl">
    <button type="button" id="hr-prev">◀ 前へ</button>
    <button type="button" id="hr-play">▶ 自動で進む</button>
    <button type="button" id="hr-next" class="primary">次へ ▶</button>
    <button type="button" id="hr-reset">↺ 最初から</button>
  </div>
  <div class="hr-hint">💡 グラフの色のついた場所(主系列星・赤色巨星など)をタップすると説明が出ます。</div>
</div></div>`,
  init(root) {
  var X=function(t){return 95+t*80;};            // スペクトル型 O=0 … M=6
  var Y=function(m){return 30+(m+9)*15.5;};      // 絶対等級 -9(上) … +15(下)
  var svg=document.getElementById('hr-svg');
  var grid=document.getElementById('hr-grid'), axis=document.getElementById('hr-axis');
  var types=['O','B','A','F','G','K','M'], temps=['30000K','20000K','10000K','7000K','6000K','4500K','3000K'];
  var NS='http://www.w3.org/2000/svg';
  function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e;}
  types.forEach(function(t,i){
    el('line',{x1:X(i),x2:X(i),y1:20,y2:410},grid);
    var tx=el('text',{x:X(i),y:438,'text-anchor':'middle','font-weight':'bold'},axis);tx.textContent=t;
    var tt=el('text',{x:X(i),y:451,'text-anchor':'middle','font-size':'10',fill:'#78909C'},axis);tt.textContent=temps[i];
  });
  [-5,0,5,10,15].forEach(function(m){
    el('line',{x1:70,x2:610,y1:Y(m),y2:Y(m)},grid);
    var tx=el('text',{x:62,y:Y(m)+4,'text-anchor':'end'},axis);tx.textContent=(m>0?'+':'')+m;
  });
  var C={blue:'#9BB0FF',white:'#F8F7FF',yellow:'#FFF176',orange:'#FFB74D',red:'#FF7043',dim:'#8D6E63',gray:'#BDBDBD'};
  var TRACKS={
    sun:[
      {t:6.3,m:13.5,r:7,c:C.dim,stage:'① 星間雲(分子雲)',text:'水素とヘリウムのガスと塵(星間物質)が集まった、冷たくて暗い雲です。密度の高いところが、自分の重力で収縮を始めます。',core:'まだほとんど光っていない(グラフの右下のすみ)'},
      {t:6.2,m:1,r:11,c:C.red,stage:'② 原始星',text:'収縮によって温度が上がり、赤外線で輝く「原始星」になります。まだ核融合は起きていません。重力による収縮のエネルギーで光っています。',core:'中心:核融合なし(重力の収縮で熱くなる)'},
      {t:3.9,m:4.8,r:9,c:C.yellow,stage:'③ 主系列星(今の太陽)',via:[{t:5.6,m:3.5}],text:'中心の温度が約1000万Kをこえると、水素がヘリウムになる核融合反応が始まり、安定して輝きます。太陽はこの段階で、約100億年続きます(現在は誕生から約46億年)。',core:'中心:水素(H) → ヘリウム(He)の核融合'},
      {t:5.6,m:-0.5,r:16,c:C.red,stage:'④ 赤色巨星',via:[{t:4.4,m:3.5},{t:5.3,m:1.5}],text:'約50億年後、中心の水素がなくなるとヘリウムの中心核が縮み、そのまわりの「水素燃焼殻」で核融合が進みます。外側が大きく膨張し(太陽の約200倍)、表面温度が下がって赤く見えます。水星と金星は飲み込まれます。',core:'中心:ヘリウムの核(やがてHe → 炭素・酸素)/外側:水素燃焼殻'},
      {t:2.3,m:11.5,r:6,c:C.white,stage:'⑤ 惑星状星雲 → 白色矮星',via:[{t:4.2,m:-2.5},{t:1.2,m:-1.5},{t:1.0,m:5}],text:'外側のガスを宇宙に放出して「惑星状星雲」となり、中心には炭素と酸素の核が残ります。核融合を終え、余熱で白く輝く小さな星「白色矮星」となり、やがて冷えていきます。',core:'中心:炭素(C)・酸素(O)の核(核融合は終わり)'}
    ],
    big:[
      {t:6.3,m:13.5,r:7,c:C.dim,stage:'① 星間雲(分子雲)',text:'星間物質が多く集まった、冷たくて暗い雲。重い星もここから生まれます。',core:'まだほとんど光っていない(グラフの右下のすみ)'},
      {t:6.2,m:-2,r:12,c:C.red,stage:'② 原始星',text:'たくさんのガスが集まり、重力で収縮して熱くなった原始星です。',core:'中心:核融合なし'},
      {t:0.8,m:-4.5,r:12,c:C.blue,stage:'③ 主系列星(青白い星)',via:[{t:3.5,m:-3.5}],text:'重い星は、主系列星の中でも左上(高温で明るい、青白い星)にきます。燃料を激しく使うので寿命は短く、数千万年ほどです。',core:'中心:水素(H) → ヘリウム(He)の核融合'},
      {t:6.1,m:-7.5,r:20,c:C.red,stage:'④ 赤色超巨星',via:[{t:3.2,m:-6.5}],text:'巨大にふくらんだ赤い星。中心では、炭素・酸素からさらに重い元素がつくられ、最後は鉄やニッケルができます。オリオン座のベテルギウスはこの段階です。',core:'中心:He → C・O → … → 鉄(Fe)・ニッケル(Ni)'},
      {t:6.1,m:-7.5,r:26,c:'#FFFFFF',flash:true,stage:'⑤ 超新星爆発',text:'鉄は核融合してもエネルギーを出しません。中心がつぶれ、その反動で星全体が大爆発します。これが超新星爆発です。爆発で重い元素が宇宙にまき散らされ、次の星や惑星の材料になります。',core:'中心がつぶれて大爆発'},
      {t:0.2,m:14.6,r:4,c:C.gray,jump:true,stage:'⑥ 中性子星 または ブラックホール',text:'爆発の後に残った中心部は、太陽の約30倍以下の星では「中性子星」(高速で回転して電波などを規則的に出すとパルサー)に、それより重い星では、光さえ出られない「ブラックホール」になります。どちらも、とても小さく暗いので、グラフの左下のすみに示しています(実際はもっと暗く、グラフの外です)。',core:'中性子星(パルサー)/ブラックホール'}
    ]
  };
  var REG={ms:['主系列星','グラフの左上から右下へななめにのびる帯。中心で水素の核融合が起きている星で、恒星の約9割はここにいます。左上ほど重く、高温で明るく、寿命が短い星です。'],
           rg:['赤色巨星','右上(表面温度が低いのに明るい)の領域。表面温度は低いが、とても大きいので明るい星です。'],
           sg:['超巨星','いちばん上の領域。太陽の数百〜千倍以上の大きさの、きわめて明るい星です。'],
           wd:['白色矮星','左下(表面温度が高いのに暗い)の領域。地球くらいの大きさしかない、小さくて重い星です。']};
  var mass='sun', step=0, timer=null, anim=null, trail=[];
  var star=document.getElementById('hr-star'), flash=document.getElementById('hr-flash'), trailEl=document.getElementById('hr-trail');
  function setStar(x,y,r,c){star.setAttribute('cx',x);star.setAttribute('cy',y);star.setAttribute('r',r);star.setAttribute('fill',c);}
  function drawTrail(){trailEl.setAttribute('d',trail.map(function(p,i){return (i===0||p[2]?'M':'L')+p[0]+','+p[1];}).join(' '));}
  function info(s,i,n){
    document.getElementById('hr-step-no').textContent='ステップ '+(i+1)+' / '+n;
    document.getElementById('hr-stage').textContent=s.stage;
    document.getElementById('hr-text').textContent=s.text;
    document.getElementById('hr-core').textContent='🔬 '+s.core;
  }
  function rebuild(upTo){
    var tr=TRACKS[mass]; trail=[];
    for(var i=0;i<=upTo;i++){var s=tr[i];(s.via||[]).forEach(function(v){trail.push([X(v.t),Y(v.m)]);});trail.push([X(s.t),Y(s.m),s.jump]);}
    drawTrail();
  }
  function go(i,animate){
    var tr=TRACKS[mass]; if(i<0||i>=tr.length) return;
    if(anim) cancelAnimationFrame(anim);
    flash.setAttribute('opacity',0);
    var s=tr[i];
    info(s,i,tr.length);
    step=i;
    if(!animate||i===0||s.jump){ rebuild(i); setStar(X(s.t),Y(s.m),s.r,s.c); return; }
    rebuild(i-1);
    var prev=tr[i-1], pts=[[X(prev.t),Y(prev.m)]];
    (s.via||[]).forEach(function(v){pts.push([X(v.t),Y(v.m)]);}); pts.push([X(s.t),Y(s.m)]);
    var segs=[],tot=0; for(var k=1;k<pts.length;k++){var d=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);segs.push(d);tot+=d;}
    var dur=Math.min(2600,Math.max(900,tot*3)), t0=null, base=trail.slice();
    function frame(ts){
      if(!t0)t0=ts; var f=Math.min(1,(ts-t0)/dur), dist=f*tot, acc=0, k=0;
      while(k<segs.length-1&&acc+segs[k]<dist){acc+=segs[k];k++;}
      var g=segs[k]?(dist-acc)/segs[k]:1, x=pts[k][0]+(pts[k+1][0]-pts[k][0])*g, y=pts[k][1]+(pts[k+1][1]-pts[k][1])*g;
      trail=base.concat(pts.slice(1,k+1)).concat([[x,y]]); drawTrail();
      setStar(x,y,prev.r+(s.r-prev.r)*f,f<0.5?prev.c:s.c);
      if(s.flash){flash.setAttribute('cx',x);flash.setAttribute('cy',y);flash.setAttribute('r',20+f*80);flash.setAttribute('opacity',1-f*0.6);}
      if(f<1) anim=requestAnimationFrame(frame); else { step=i; rebuild(i); }
    }
    if(s.flash){ // その場で爆発
      var t1=null; info(s,i,tr.length);
      (function boom(ts){ if(!t1)t1=ts; var f=Math.min(1,(ts-t1)/1400);
        flash.setAttribute('cx',X(s.t));flash.setAttribute('cy',Y(s.m));flash.setAttribute('r',10+f*120);flash.setAttribute('opacity',1-f);
        setStar(X(s.t),Y(s.m),s.r*(1-f*0.5),'#FFFFFF'); if(f<1) anim=requestAnimationFrame(boom); else {step=i; rebuild(i);} })(performance.now());
      return;
    }
    anim=requestAnimationFrame(frame);
  }
  function stop(){ if(timer){clearInterval(timer);timer=null;document.getElementById('hr-play').textContent='▶ 自動で進む';} }
  document.getElementById('hr-next').onclick=function(){stop();go(step+1,true);};
  document.getElementById('hr-prev').onclick=function(){stop();go(step-1,false);};
  document.getElementById('hr-reset').onclick=function(){stop();go(0,false);};
  document.getElementById('hr-play').onclick=function(){
    if(timer){stop();return;}
    if(step>=TRACKS[mass].length-1) go(0,false);
    this.textContent='⏸ 止める';
    timer=setInterval(function(){ if(step>=TRACKS[mass].length-1){stop();return;} go(step+1,true); },3200);
  };
  Array.prototype.forEach.call(document.querySelectorAll('.hr-mass-btn'),function(b){
    b.onclick=function(){stop();mass=b.dataset.mass;Array.prototype.forEach.call(document.querySelectorAll('.hr-mass-btn'),function(x){x.classList.toggle('active',x===b);});go(0,false);};
  });
  Array.prototype.forEach.call(document.querySelectorAll('.hr-region'),function(r){
    r.addEventListener('click',function(){var d=REG[r.dataset.region];stop();
      document.getElementById('hr-step-no').textContent='📍 領域の説明';
      document.getElementById('hr-stage').textContent=d[0];document.getElementById('hr-text').textContent=d[1];document.getElementById('hr-core').textContent='「次へ ▶」で星の一生の続きにもどれます。';});
  });
  go(0,false);

  const hrEnd = setInterval(() => { if (!root.isConnected) { stop(); clearInterval(hrEnd); } }, 1000);
  }
};
