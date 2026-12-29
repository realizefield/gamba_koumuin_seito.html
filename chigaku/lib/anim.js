/* 地学基礎の「動く説明」（14本）
   - 絵は canvas に描く。draw(g, s, t) … s=場面(0から) t=その場面に入ってからの秒
   - せりふ・板書・声は koe/kaisetsu.js の x_◯◯（台本は koe/tools/daihon/20_anim.txt）
   - ANIM.player(箱, id)  … ボタンつき。画面に入ると声なしで自動で動く
   - ANIM.view(箱, id, s) … 1場面だけをくり返す（ポップ解説の中で使う） */
(function(){
"use strict";
var W=640,H=380,PI=Math.PI,FONT='"Noto Sans JP","Hiragino Sans","Yu Gothic",Meiryo,sans-serif';
/* ---- 描くための小さな道具 ---- */
function cl(x){return x<0?0:x>1?1:x;}
function ez(x){x=cl(x);return x*x*(3-2*x);}
function sg(t,a,b){return ez((t-a)/(b-a));}
function lp(a,b,u){return a+(b-a)*u;}
function mix(c,d,u){return "rgb("+c.map(function(v,i){return Math.round(lp(v,d[i],cl(u)));}).join(",")+")";}
function poly(g,p,f,s,w){g.beginPath();p.forEach(function(q,i){i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});if(f){g.closePath();g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=w||2;g.stroke();}}
function rect(g,x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h);}
function circ(g,x,y,r,f,s,w){if(r<=0)return;g.beginPath();g.arc(x,y,r,0,2*PI);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=w||2;g.stroke();}}
function txt(g,s,x,y,o){o=o||{};g.save();g.font="800 "+(o.z||23)+"px "+FONT;g.textAlign=o.a||"center";g.textBaseline="middle";g.lineJoin="round";g.globalAlpha*=o.o==null?1:o.o;
  if(o.n!==1){g.strokeStyle=o.bg||"rgba(255,255,255,.95)";g.lineWidth=6;g.strokeText(s,x,y);}g.fillStyle=o.c||"#1e293b";g.fillText(s,x,y);g.restore();}
function emo(g,s,x,y,z){g.save();g.font=(z||34)+"px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#000";g.fillText(s,x,y);g.restore();}
function arw(g,x1,y1,x2,y2,c,w,o){w=w||7;var a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1),h=Math.min(w*2.4,L*.7);if(L<2)return;
  g.save();if(o!=null)g.globalAlpha*=o;g.translate(x1,y1);g.rotate(a);g.beginPath();g.moveTo(0,-w/2);g.lineTo(L-h,-w/2);g.lineTo(L-h,-w*1.35);g.lineTo(L,0);g.lineTo(L-h,w*1.35);g.lineTo(L-h,w/2);g.lineTo(0,w/2);g.closePath();
  g.fillStyle=c;g.strokeStyle="rgba(255,255,255,.9)";g.lineWidth=2.5;g.stroke();g.fill();g.restore();}
/* 折れ線の上を割合 u だけ進んだ点と向き */
function along(p,u){var L=0,d=[],i;for(i=1;i<p.length;i++){d.push(Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));L+=d[i-1];}
  var s=cl(u)*L;for(i=0;i<d.length;i++){if(s<=d[i]||i===d.length-1){var q=d[i]?s/d[i]:0;return [lp(p[i][0],p[i+1][0],q),lp(p[i][1],p[i+1][1],q),Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0])];}s-=d[i];}}
function chev(g,x,y,a,c,z){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(-z,-z);g.lineTo(z*.6,0);g.lineTo(-z,z);g.strokeStyle=c;g.lineWidth=z*.55;g.lineCap="round";g.lineJoin="round";g.stroke();g.restore();}
/* なめらかな線（点をなめらかにつなぐ） */
function smooth(p,n){var r=[],i,k;n=n||10;for(i=0;i<p.length-1;i++){var a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(k=0;k<n;k++){var t=k/n,q=t*t,h=q*t;r.push([0,1].map(function(j){return .5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*q+(3*b[j]-a[j]-3*c[j]+d[j])*h);}));}}r.push(p[p.length-1]);return r;}
function cloud(g,x,y,s,c){g.fillStyle=c||"#fff";g.beginPath();[[0,0,26],[-26,6,18],[26,6,20],[-10,-12,20],[14,-12,18]].forEach(function(q){g.moveTo(x+q[0]*s+q[2]*s,y+q[1]*s);g.arc(x+q[0]*s,y+q[1]*s,q[2]*s,0,2*PI);});g.fill();}
function rain(g,x1,x2,y1,y2,t,n,c){g.strokeStyle=c||"#2f7fd0";g.lineWidth=3;g.lineCap="round";for(var i=0;i<n;i++){var x=x1+(x2-x1)*((i+.5)/n),u=(t*1.3+i*.37)%1,y=lp(y1,y2-14,u);g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+13);g.stroke();}}
function tag(g,s,x,y,c,z){z=z||24;g.save();g.font="800 "+z+"px "+FONT;var w=g.measureText(s).width+24,h=z+16;x=Math.max(w/2+4,Math.min(W-w/2-4,x));g.fillStyle=c||"#1f5fa6";g.beginPath();var r=h/2,l=x-w/2,T=y-h/2;g.moveTo(l+r,T);g.arcTo(l+w,T,l+w,T+h,r);g.arcTo(l+w,T+h,l,T+h,r);g.arcTo(l,T+h,l,T,r);g.arcTo(l,T,l+w,T,r);g.fill();g.fillStyle="#fff";g.textAlign="center";g.textBaseline="middle";g.fillText(s,x,y+1);g.restore();}
function sky(g,h,a,b){var q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,a||"#cfe9fb");q.addColorStop(1,b||"#eef8ff");rect(g,0,0,W,H,q);}

var A={};
/* ===== 断層 ===== */
var LAY=["#8bbf6a","#d9b27a","#c98f5a","#e0c79a","#a9744a","#cdb089","#8d6246"];
A.dansou=function(g,s,t){
  var u=t%6.5,m=sg(u,1,4);
  if(s<2){
    sky(g,H);
    var dir=s===0?1:-1,d=62*m*dir,fx=.5,k=Math.hypot(fx,1),dx=d*fx/k,dy=d/k,F=function(y){return 250+(y-130)*fx;};
    var block=function(right){
      g.save();g.beginPath();if(right){g.moveTo(F(-50),-50);g.lineTo(W-30+dx,-50);g.lineTo(W-30+dx,340);g.lineTo(F(340),340);}else{g.moveTo(F(-50),-50);g.lineTo(30,-50);g.lineTo(30,340);g.lineTo(F(340),340);}g.closePath();g.clip();
      LAY.forEach(function(c,i){rect(g,-80,130+i*40-(i?0:0)+(right?dy:0),W+160,i===6?260:40.5,c);});
      emo(g,right?"🏠":"🌳",right?470+dx:140,112+(right?dy:0),38);g.restore();};
    block(false);block(true);
    g.save();g.beginPath();g.rect(0,60,W,280);g.clip();poly(g,[[F(60),60],[F(340),340]],null,"#d9322b",5);g.restore();
    txt(g,"下盤",130,240);txt(g,"上盤",500+dx,240+dy);
    if(s===0){arw(g,70,305,14,305,"#e0602a",16);arw(g,W-85,305,W-14,305,"#e0602a",16);}
    else{arw(g,6,305,76,305,"#e0602a",16);arw(g,W-6,305,W-76,305,"#e0602a",16);}
    if(m>.05){var q=F(215);if(s===0){arw(g,q+34,170,q+74,250,"#1f5fa6",11);arw(g,q-22,260,q-62,180,"#1f5fa6",11);}else{arw(g,q+74,250,q+34,170,"#1f5fa6",11);arw(g,q-62,180,q-22,260,"#1f5fa6",11);}}
    tag(g,s===0?"正断層：引っぱる力":"逆断層：押す力",W/2,30,"#a61e4d");
    txt(g,s===0?"上盤が下がる":"上盤が上がる",W/2,358,{z:25,c:"#1f5fa6",o:m});
  }else{
    var sh=(s===2?1:-1)*92*m;
    rect(g,0,0,W,H,"#a9d48b");
    var half=function(up){
      g.save();g.beginPath();g.rect(0,up?56:200,W,up?144:H);g.clip();g.translate(up?sh:0,0);
      for(var i=-3;i<9;i++){rect(g,i*110-40,56,54,150,"#bfe0a0");rect(g,i*110-40,200,54,190,"#bfe0a0");}
      rect(g,284,40,72,360,"#6b7280");for(i=0;i<12;i++)rect(g,317,46+i*30,6,16,"#fff");
      emo(g,"🌳",150,100);emo(g,"🏠",470,120,38);emo(g,"🌲",560,250);emo(g,"🌳",190,270);emo(g,"🏡",90,240,36);g.restore();};
    half(true);half(false);
    g.setLineDash([]);poly(g,[[0,200],[W,200]],null,"#d9322b",6);
    var a=s===2?1:-1;
    arw(g,320-a*70,168,320+a*90,168,"#1f5fa6",13);arw(g,320+a*70,232,320-a*90,232,"#1f5fa6",13);
    emo(g,"🧍",320,310,48);txt(g,"ここに立って見ると…",470,340,{z:21});
    tag(g,s===2?"右横ずれ断層（上から見た図）":"左横ずれ断層（上から見た図）",W/2,28,"#a61e4d");
    if(m>.3)txt(g,"向こう側が"+(s===2?"右":"左")+"へ",s===2?530:110,112,{c:"#1f5fa6",o:sg(m,.3,1)});
  }
};
/* ===== 沈み込みの共通の絵 ===== */
function slab(p,w){var up=[],dn=[];p.forEach(function(q,i){var a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],d=Math.atan2(b[1]-a[1],b[0]-a[0]);up.push(q);dn.push([q[0]+Math.sin(d)*w,q[1]-Math.cos(d)*w]);});return up.concat(dn.reverse());}
A.kaikou=function(g,s,t){
  var b=s===0?.25*sg(t,0,6):s===1?lp(.25,1,sg(t,.5,5)):s===2?lp(1,-.3,sg(t,1.6,1.9)):-.3,q=s===2?Math.max(0,1-Math.abs(t-2.6)/1.2):0;
  g.save();if(q>0)g.translate(Math.sin(t*60)*5*q,Math.cos(t*53)*4*q);
  sky(g,170);rect(g,-10,160,W+20,H,"#f2b27c");
  /* 海のプレート */
  var P=smooth([[W+40,262],[520,262],[430,268],[340,308],[240,360],[130,425]]);
  /* 陸の表面 */
  var top=[[-10,112],[90,108],[170,130],[225,166],[290,205],[350,236],[418,262]].map(function(v){var w=Math.pow(cl((v[0]-120)/300),2);return [v[0]-w*26*b,v[1]+w*46*b-(b>0?Math.sin(cl((v[0]-60)/250)*PI)*7*b:0)];});
  var TP=smooth(top),tip=TP[TP.length-1];
  /* 海 */
  var hump=function(x){var y=0;
    if(s===2)y=26*sg(t,1.7,2.3)*Math.exp(-Math.pow((x-370)/65,2))*(1-.25*sg(t,3,6));
    if(s===3){var u=(t%7)/5,xl=370-u*190,xr=370+u*330,gr=1+1.1*sg(u,.35,.85);y=(1-sg(u,1.02,1.35))*17*(gr*Math.exp(-Math.pow((x-xl)/(48-14*cl(u)),2))+.9*Math.exp(-Math.pow((x-xr)/58,2)));}
    return y+1.6*Math.sin(x/26+t*2);};
  var sea=[],x;for(x=150;x<=W+10;x+=6)sea.push([x,160-hump(x)]);
  poly(g,sea.concat([[W+10,290],[150,290]]),"#6cb8ea");
  poly(g,slab(P,44),"#7c8794");
  for(var i=0;i<9;i++){var z=along(P,((i/9+t*.03)%1)),ofs=22;chev(g,z[0]+Math.sin(z[2])*ofs,z[1]-Math.cos(z[2])*ofs,z[2],"#e2e8f0",8);}
  poly(g,TP.concat([[tip[0]-14,tip[1]+16],[330,325],[230,H+10],[-10,H+10]]),"#c69a63");
  poly(g,TP,null,"#6f9a45",7);
  if(s<2)for(i=0;i<3;i++){var c=[250+i*48,292-i*8];chev(g,c[0]-((t*14)%16),c[1]+((t*8)%9)+b*20,PI*.83,"rgba(120,60,20,"+(.3+.6*b)+")",7);}
  emo(g,"🏠",70,86,36);
  txt(g,"陸のプレート",120,220);txt(g,"海のプレート",550,284,{c:"#1e293b"});txt(g,"海溝",tip[0]+22,tip[1]-26,{z:22,c:"#0b4f86"});
  arw(g,620,328,530,328,"#1f5fa6",13);
  if(s===1){tag(g,"ひずみがたまる",300,120,"#c2410c");arw(g,tip[0]-24,tip[1]-44,tip[0]-46,tip[1]+6,"#c2410c",10);}
  if(s===2&&t>1.6){var r=sg(t,1.6,2.1);g.save();g.translate(330,285);for(i=0;i<12;i++){g.rotate(PI/6);poly(g,[[0,-9],[62*r,0],[0,9]],"rgba(255,212,59,.9)");}g.restore();txt(g,"地震！",330,285,{z:30,c:"#d9322b"});arw(g,tip[0]-28,tip[1]+34,tip[0]-14,tip[1]-40,"#d9322b",13,r);}
  if(s===2&&t>2.4)txt(g,"海水も もち上がる",430,104,{c:"#0b4f86",o:sg(t,2.4,3)});
  if(s===3){tag(g,"津波",350,104,"#0b4f86",28);arw(g,310,104,240,104,"#0b4f86",11);arw(g,395,104,465,104,"#0b4f86",11);}
  g.restore();
  tag(g,["① ゆっくり沈み込む（年に数cm）","② 陸の先が引きずりこまれる","③ 一気に はね上がる","④ 津波が岸へ向かう"][s],W/2,28,"#a61e4d");
};
/* ===== マントル対流 ===== */
var LOOPL=smooth([[306,318],[300,250],[300,180],[285,132],[230,120],[160,120],[105,132],[84,190],[84,260],[104,312],[170,326],[240,326],[290,322]]);
A.mantle=function(g,s,t){
  var q=g.createLinearGradient(0,90,0,340);q.addColorStop(0,"#f7c59a");q.addColorStop(1,"#f08a4b");
  sky(g,60);rect(g,0,58,W,30,"#6cb8ea");rect(g,0,86,W,H,q);
  g.beginPath();g.ellipse(320,470,520,130,0,0,2*PI);g.fillStyle="#ffd43b";g.fill();
  txt(g,"核（とても熱い）",320,362,{z:22,c:"#a03a00"});
  var lim=[.24,.3,.52,.78,1][s],from=s===0?0:[0,.24,.3,.52,.78][s];lim=lp(from,lim,sg(t,0,3));
  /* プルーム */
  var pl=s===0?sg(t,0,4):1,py=lp(330,118,pl);g.fillStyle="rgba(224,49,49,.55)";g.beginPath();g.moveTo(290,340);g.bezierCurveTo(306,300,306,py+80,302,py+30);g.arc(320,py+20,34,PI,0);g.bezierCurveTo(334,py+80,334,300,350,340);g.fill();
  /* 沈む冷たいプレート */
  var sk=s<3?0:s===3?sg(t,0,4.5):1;
  [-1,1].forEach(function(d){var X=function(x){return 320+d*x;};
    if(sk>0){var P=smooth([[X(222),102],[X(240),116],[X(243),150],[X(240),200],[X(238),lp(116,290,1)]]),n=Math.max(2,Math.round(P.length*sk));P=P.slice(0,n);g.beginPath();P.forEach(function(v,i){i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]);});g.lineWidth=24;g.lineCap="round";g.lineJoin="round";g.strokeStyle="#4a6fa5";g.stroke();}
    /* 海のプレート */
    poly(g,[[X(5),84],[X(120),88],[X(236),92],[X(232),114],[X(120),108],[X(8),98]],s<1?"#8b97a5":"#6f7d8c");
    /* 大陸 */
    poly(g,[[X(244),92],[X(262),62],[X(330),56],[X(330),120],[X(262),120]],"#a9c27e");
    if(s>=2)for(var i=0;i<4;i++){var u=(i/4+t*.12)%1;chev(g,X(lp(20,220,u)),lp(92,102,u),d>0?0:PI,"#fff",7);}
  });
  /* 粒の流れ */
  for(var i=0;i<34;i++){var u=(i/34+t*.045)%1;if(u>lim)continue;var z=along(LOOPL,u),hot=u<.3?1:u<.5?1-(u-.3)/.2:u<.8?0:(u-.8)/.2,c=mix([59,110,190],[214,40,40],hot);
    [1,-1].forEach(function(d){chev(g,d>0?z[0]:W-z[0],z[1],d>0?z[2]:PI-z[2],c,7);});}
  if(s>=1){poly(g,[[292,88],[320,58],[348,88]],"#8d6246");circ(g,320,74,6+2*Math.sin(t*5),"#ff6b35");txt(g,"海嶺",320,38,{z:24,c:"#7a2e0e"});}
  if(s===0)txt(g,"ホットプルーム",430,230,{c:"#c92a2a"});
  if(s===1)for(i=0;i<5;i++)circ(g,320+Math.sin(i*2+t)*7,lp(150,70,(t*.5+i/5)%1),5,"#ff922b");
  if(s===2){txt(g,"プレートが広がる",320,150,{c:"#1f5fa6"});}
  if(s>=3){txt(g,"海溝",70,40,{z:22,c:"#0b4f86"});txt(g,"海溝",570,40,{z:22,c:"#0b4f86"});}
  if(s===3)txt(g,"コールドプルーム",175,235,{c:"#1f4f9e"});
  if(s===4){tag(g,"対流",192,222,"#a61e4d");tag(g,"対流",448,222,"#a61e4d");}
};
/* ===== プレートの境界 ===== */
A.kyoukai=function(g,s,t){
  var i,u,name=["広がる境界","沈み込む境界","衝突する境界","すれちがう境界（上から見た図）"][s];
  if(s<3){sky(g,150);rect(g,0,200,W,H,"#f5b27a");}
  if(s===0){
    rect(g,0,120,W,60,"#6cb8ea");
    [-1,1].forEach(function(d){var X=function(x){return 320+d*x;};poly(g,[[X(4),128],[X(60),158],[X(330),172],[X(330),236],[X(60),226],[X(16),205]],"#7c8794");
      for(i=0;i<6;i++){u=((i+t*.35)%6)/6;var x=lp(18,330,u);poly(g,[[X(x),lp(140,172,cl(u*2.4))],[X(x),lp(208,236,cl(u*2))]],null,"rgba(255,255,255,.55)",5);}
      arw(g,X(120),200,X(240),204,"#1f5fa6",15);});
    poly(g,[[270,H],[312,140],[328,140],[370,H]],"rgba(224,49,49,.6)");
    for(i=0;i<7;i++){u=(i/7+t*.3)%1;circ(g,320+Math.sin(i*3)*lp(28,3,u),lp(370,138,u),lp(8,4,u),"#ffd43b");}
    txt(g,"海嶺",320,100,{z:27,c:"#7a2e0e"});txt(g,"マグマ",418,320,{c:"#c92a2a"});
  }
  if(s===1){
    rect(g,250,130,W,150,"#6cb8ea");
    var P=smooth([[W+40,232],[520,232],[420,240],[330,290],[250,350],[180,420]]);poly(g,slab(P,46),"#7c8794");
    for(i=0;i<9;i++){var z=along(P,(i/9+t*.05)%1);chev(g,z[0]+Math.sin(z[2])*23,z[1]-Math.cos(z[2])*23,z[2],"#e2e8f0",8);}
    poly(g,[[0,118],[92,116],[140,62],[156,62],[204,118],[262,134],[330,190],[402,238],[320,286],[238,340],[190,H],[0,H]],"#c69a63");
    g.fillStyle="rgba(224,49,49,.75)";g.beginPath();g.moveTo(196,H);g.quadraticCurveTo(150,250,143,64);g.lineTo(153,64);g.quadraticCurveTo(170,240,236,350);g.fill();
    for(i=0;i<5;i++){u=(i/5+t*.28)%1;circ(g,lp(205,148,Math.sqrt(u)),lp(345,66,u),5,"#ffd43b");}
    for(i=0;i<4;i++){u=(i/4+t*.25)%1;circ(g,148+u*24,56-u*44,6+u*13,"rgba(110,110,120,"+(.6*(1-u))+")");}
    txt(g,"海溝",412,200,{z:27,c:"#0b4f86"});txt(g,"火山",222,84,{z:24,c:"#c92a2a"});txt(g,"陸のプレート",76,240,{z:21});txt(g,"海のプレート",545,258,{z:21});arw(g,620,314,520,314,"#1f5fa6",14);
  }
  if(s===2){
    u=t%8;var m=sg(u,.5,6),sx=m*46;
    var L=[[-40,166],[120,166],[225,166-24*m]],n=[];
    [[250,60],[280,104],[305,82],[325,150]].forEach(function(v){n.push([v[0]+10*m,166-v[1]*m]);});
    [[350,112],[378,62],[402,78],[425,24]].forEach(function(v){n.push([v[0]-10*m,166-v[1]*m]);});
    var top=L.concat(n,[[520,166],[W+40,166]]);
    poly(g,top.concat([[W+40,250],[460,250],[330,250+64*m],[200,250],[-40,250]]),"#c69a63");
    g.save();g.beginPath();top.forEach(function(v,i){i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]);});g.lineTo(W+40,250);g.lineTo(-40,250);g.clip();
    for(var k=0;k<3;k++){g.beginPath();for(var x=0;x<=W;x+=5){var c=Math.exp(-Math.pow((x-325)/85,2)),y=186+k*22-c*m*(70-k*22)+Math.sin((x-325)/11)*13*c*m;x?g.lineTo(x,y):g.moveTo(x,y);}g.strokeStyle=k%2?"#a9744a":"#e9d3ac";g.lineWidth=8;g.stroke();}
    g.restore();
    n.slice(1,6).forEach(function(v,i){if(i%2===0&&m>.55){var h=26*(m-.4);poly(g,[[v[0]-h*.7,v[1]+h],[v[0],v[1]-1],[v[0]+h*.7,v[1]+h]],"#fff");}});
    arw(g,40+sx,215,150+sx,215,"#1f5fa6",16);arw(g,600-sx,215,490-sx,215,"#1f5fa6",16);
    txt(g,"陸のプレート",100,290);txt(g,"陸のプレート",540,290);txt(g,"大山脈（ヒマラヤ）",320,350,{z:26,c:"#7a2e0e",o:sg(m,.4,.9)});
  }
  if(s===3){
    rect(g,0,0,W,H,"#8ccaf0");
    var strip=function(x0,y1,y2,d,max){for(i=0;i<9;i++){var x=((i*46+t*20)%414);if(x>max)continue;rect(g,d>0?x0+x:x0-x-12,y1,12,y2-y1,"rgba(255,255,255,.4)");}};
    g.save();g.beginPath();g.rect(0,56,W,144);g.clip();strip(230,56,200,1,420);strip(230,56,200,-1,240);g.restore();
    g.save();g.beginPath();g.rect(0,200,W,H-200);g.clip();strip(410,200,H,1,240);strip(410,200,H,-1,420);g.restore();
    rect(g,221,56,18,144,"#e0602a");rect(g,401,200,18,H-200,"#e0602a");poly(g,[[230,200],[410,200]],null,"#d9322b",8);
    g.setLineDash([10,9]);poly(g,[[0,200],[230,200]],null,"#64748b",3);poly(g,[[410,200],[W,200]],null,"#64748b",3);g.setLineDash([]);
    arw(g,262,160,392,160,"#1f5fa6",16);arw(g,378,240,248,240,"#1f5fa6",16);
    txt(g,"海嶺",180,96,{c:"#7a2e0e"});txt(g,"海嶺",462,340,{c:"#7a2e0e"});txt(g,"トランスフォーム断層",320,290,{z:25,c:"#c92a2a"});arw(g,320,274,320,212,"#c92a2a",5);
  }
  tag(g,name,W/2,28,"#a61e4d");
};
/* ===== ホットスポット ===== */
A.hotspot=function(g,s,t){
  var HX=470,tau=s===0?0:s===1?sg(t,.5,5):s===2?1+2*cl(t/8):3+.0,grow=s===0?sg(t,.8,4.5):1,i;
  sky(g,130);rect(g,0,128,W,90,"#6cb8ea");rect(g,0,196,W,H,"#f5b27a");
  g.fillStyle="rgba(224,49,49,.6)";g.beginPath();g.moveTo(HX-46,H);g.quadraticCurveTo(HX-10,320,HX-8,246);g.lineTo(HX+8,246);g.quadraticCurveTo(HX+10,320,HX+46,H);g.fill();
  for(i=0;i<6;i++){var u=(i/6+t*.28)%1;circ(g,HX+Math.sin(i*2.6)*lp(26,2,u),lp(376,240,u),lp(8,4,u),"#ffd43b");}
  rect(g,0,196,W,50,"#7c8794");
  var sh=(tau*125)%50;for(i=-1;i<15;i++)poly(g,[[i*50-sh+50,196],[i*50-sh+50,246]],null,"rgba(255,255,255,.35)",3);
  for(i=0;i<4;i++){var age=tau-i;if(age<0||(i===0&&s===0&&grow<=0))continue;
    var x=HX-125*age,gr=i===0?grow:cl(age*3.5+(s===3?1:0)),h=lp(0,100,gr)*(1-.17*Math.max(0,age)),act=age<.34;
    if(i===3&&s===3)gr=h=0;
    if(h<4)continue;var w=h*.95+14;poly(g,[[x-w,198],[x-10,198-h],[x+10,198-h],[x+w,198]],act?"#8a4b2a":age>1.6?"#a39a8c":"#7f8f6a");
    if(act){poly(g,[[x-6,246],[x-4,198-h],[x+4,198-h],[x+6,246]],"#e03131");for(var k=0;k<4;k++){var v=(k/4+t*.4)%1;circ(g,x+v*16,198-h-v*36,5+v*10,"rgba(110,110,120,"+(.6*(1-v))+")");}}
  }
  if(s===3){var xx=HX;poly(g,[[xx-102,198],[xx-10,98],[xx+10,98],[xx+102,198]],"#8a4b2a");poly(g,[[xx-6,246],[xx-4,98],[xx+4,98],[xx+6,246]],"#e03131");for(k=0;k<4;k++){v=(k/4+t*.4)%1;circ(g,xx+v*16,98-v*36,5+v*10,"rgba(110,110,120,"+(.6*(1-v))+")");}}
  txt(g,"プレート",70,222,{z:22});
  txt(g,"ホットスポット",HX-6,318,{c:"#c92a2a"});txt(g,"（動かない）",HX-6,346,{z:20,c:"#c92a2a"});
  if(s===1||s===2){arw(g,330,278,190,278,"#1f5fa6",16);txt(g,"プレートが動く",200,312,{c:"#1f5fa6"});}
  if(s===3){arw(g,410,278,80,278,"#7a5bd6",14,sg(t,.5,2));txt(g,"古い",96,312,{c:"#5b3cc4",z:26});txt(g,"新しい",330,312,{c:"#5b3cc4",z:26});}
  tag(g,["① 火山ができる","② 火山が運ばれる","③ また新しい火山ができる","④ 一列に並ぶ ＝ 海山列"][s],W/2,28,"#a61e4d");
};
/* ===== P波とS波 ===== */
A.ps=function(g,s,t){
  rect(g,0,0,W,H,"#fbfaf5");
  var row=function(y0,rows,type,liq,gap){
    var om=3.4,kk=2*PI/190;
    for(var i=0;i<31;i++)for(var j=0;j<rows;j++){var x=20+i*20,ph=om*t-kk*x,on=ez(ph/2+.2)*(ph>-.4?1:0),d=Math.sin(ph)*on;
      if(liq&&type==="S")d*=x<245?1:x<275?(275-x)/30*.5:0;
      var X=x+(type==="P"?d*13:0),Y=y0+j*gap+(type==="S"?d*18:0),red=i===(liq?5:15)&&j===(rows>>1);
      circ(g,X,Y,red?9:5.6,red?"#d9322b":type==="P"?"#3f7fd0":"#e0803a");}
  };
  if(s<2){
    row(112,8,s?"S":"P",false,23);
    arw(g,170,330,470,330,"#1f5fa6",15);txt(g,"波の進む向き",320,358,{c:"#1f5fa6"});
    if(s===0)arw(g,320,86,372,86,"#d9322b",9),arw(g,320,86,268,86,"#d9322b",9);else{arw(g,590,205,590,150,"#d9322b",9);arw(g,590,205,590,260,"#d9322b",9);}
    tag(g,s===0?"P波：進む向きと同じ向きにゆれる（縦波）":"S波：進む向きと直角にゆれる（横波）",W/2,30,s===0?"#1f5fa6":"#c2410c",22);
  }else{
    [84,230].forEach(function(y){rect(g,0,y,W,126,"#ece3d2");rect(g,250,y,150,126,"#b9e1fa");});
    row(108,4,"P",true,24);row(254,4,"S",true,24);
    ["固体","液体","固体"].forEach(function(n,i){txt(g,n,[125,325,520][i],64,{z:23,c:i===1?"#0b4f86":"#6b4a1f"});});
    tag(g,"P波は通る",535,100,"#1f5fa6",21);tag(g,"S波は止まる",530,246,"#c2410c",21);
    if(t>2){g.save();g.globalAlpha=sg(t,2,3);txt(g,"✕",272,293,{z:58,c:"#d9322b"});g.restore();}
    tag(g,"とちゅうに液体があると…",W/2,26,"#a61e4d",22);
  }
};
/* ===== 地震の波の伝わり方 ===== */
A.jishin=function(g,s,t){
  var T=s===0?Math.min(1.68,t*.45):s===1?1.68+Math.min(1.27,t*.35):s===2?2.95+Math.min(1.55,t*.4):4.5+Math.min(6.1,t*.9);
  var Y=178,hx=105,hy=312,A0=[215,Y],B0=[545,Y],vp=100,vs=57,dist=function(p){return Math.hypot(p[0]-hx,p[1]-hy);};
  sky(g,Y);rect(g,0,Y,W,H,"#d9b27a");rect(g,0,Y,W,10,"#8bbf6a");
  g.save();g.beginPath();g.rect(0,Y,W,H-Y);g.clip();
  circ(g,hx,hy,vp*T,"rgba(63,127,208,.10)","#2f6fd0",7);circ(g,hx,hy,vs*T,"rgba(217,50,43,.12)","#d9322b",7);g.restore();
  g.save();g.translate(hx,hy);for(var i=0;i<8;i++){g.rotate(PI/4);poly(g,[[0,-6],[24,0],[0,6]],"#ffd43b","#c2410c",1);}g.restore();txt(g,"震源",hx,hy+36,{z:22,c:"#a03a00"});
  [[A0,"A",20],[B0,"B",340]].forEach(function(q){
    var p=q[0],d=dist(p),tp=d/vp,ts=d/vs,on=T>ts?1:T>tp?.35:0,px=q[2],pw=280,py=54,ph=72;
    if(T>ts+2.4)on=.1;
    emo(g,"🏠",p[0]+Math.sin(t*38)*9*on,Y-20,42);txt(g,q[1]+"地点",p[0]+58,Y-16,{z:21});
    rect(g,px,py,pw,ph,"#fff");g.strokeStyle="#94a3b8";g.lineWidth=2;g.strokeRect(px,py,pw,ph);
    txt(g,q[1],px+15,py+16,{z:19,n:1});
    var X=function(tt){return px+8+(pw-14)*tt/10.7;},yy=py+ph/2+4;
    g.beginPath();for(var tt=0;tt<=Math.min(T,10.7);tt+=.03){var a=tt>ts?26*Math.exp(-(tt-ts)*.55)+2:tt>tp?5:.4,y=yy+a*Math.sin(tt*(tt>ts?17:30));tt?g.lineTo(X(tt),y):g.moveTo(X(tt),y);}g.strokeStyle="#1e293b";g.lineWidth=2;g.stroke();
    if(T>tp)poly(g,[[X(tp),py+2],[X(tp),py+ph-2]],null,"#2f6fd0",3);
    if(T>ts){poly(g,[[X(ts),py+2],[X(ts),py+ph-2]],null,"#d9322b",3);rect(g,X(tp),py+ph-9,X(ts)-X(tp),9,"#7a5bd6");}
    if(s===3&&T>ts+.3)txt(g,q[1]==="A"?"差が短い":"差が長い",(X(tp)+X(ts))/2+(q[1]==="A"?6:-36),py+ph+16,{z:20,c:"#5b3cc4"});
  });
  tag(g,"P波（速い）",430,340,"#2f6fd0",21);tag(g,"S波（遅い）",562,340,"#d9322b",21);
  tag(g,["① 2つの波が同時に出発","② A地点にP波 → 初期微動","③ A地点にS波 → 主要動","④ 遠いほど、差が長い"][s],W/2,26,"#a61e4d");
};
/* ===== 地球内部を通る波（実際の速さをまねた計算で道すじを求める） ===== */
var RAY=null;
function rays(){
  var RC=.546,RI=.192;
  function v(r,w){if(r>RC){var u=(r-RC)/(1-RC);return w==="P"?lp(13.7,8.8,u*u):lp(7.3,4.95,u*u);}if(r>RI)return lp(10.3,8.0,Math.pow((r-RI)/(RC-RI),1.7));return 11.2;}
  function trace(p,w){ /* p=光線の決まりの数。返すのは [角度,半径,時刻] の列 */
    var down=[[0,1,0]],r=1,th=0,T=0,h=.002,stop=false;
    while(r>.004){var q=r-h,V=v(q,w),e=q*q/V/V-p*p;if(e<=0)break;if(w==="S"&&q<=RC){stop=true;break;}
      var k=Math.sqrt(e);th+=p/(q*k)*h;T+=q/(V*V*k)*h;r=q;down.push([th,r,T]);}
    if(stop)return {p:down,stop:true,min:r,end:th};
    var n=down.length,L=down[n-1],up=[];for(var i=n-2;i>=0;i--)up.push([2*L[0]-down[i][0],down[i][1],2*L[2]-down[i][2]]);
    return {p:down.concat(up),min:r,end:2*L[0]};
  }
  function set(w,ps){return ps.map(function(p){return trace(p,w);});}
  var sc=function(a,b,n){var r=[];for(var i=0;i<n;i++)r.push(lp(a,b,i/(n-1)));return r;};
  var R={v:v,trace:trace,M:[],S:[],Sx:[],K:[],I:[]},pc=RC/13.7,psc=RC/7.3;
  R.M=set("P",sc(.112,pc*1.004,6));R.S=set("S",sc(.2,psc*1.004,6));R.Sx=set("S",sc(psc*.93,psc*.25,4));
  var c=set("P",sc(pc*.985,.002,70));c.forEach(function(x){(x.min>RI+.002?R.K:R.I).push(x);});
  R.K=R.K.filter(function(x){return x.end*180/PI<=214;}).filter(function(x,i){return i%6===0;});
  var In=R.I.filter(function(x){var d=x.end*180/PI;return d>108&&d<143;});R.In=In.filter(function(x,i){return i%Math.max(1,Math.round(In.length/4))===0;}).slice(0,4);
  R.Id=R.I.filter(function(x){return x.end*180/PI>=150;}).filter(function(x,i){return i%7===3;});
  return R;
}
A.naibu=function(g,s,t){
  RAY=RAY||rays();var cx=320,cy=212,R=152,D=function(d){return d*PI/180;},P=function(th,r,k){return [cx+k*Math.sin(th)*r*R,cy-Math.cos(th)*r*R];};
  rect(g,0,0,W,H,"#f4f8fd");
  circ(g,cx,cy,R,"#f3b98a","#8a5a33",3);circ(g,cx,cy,R*.546,"#ffe08a","#d99a1c",2);circ(g,cx,cy,R*.192,s===3?"#ff922b":"#f7b733","#c2700c",2);
  var arc=function(a,b,c,w){[1,-1].forEach(function(k){g.beginPath();for(var i=0;i<=24;i++){var q=P(D(lp(a,b,i/24)),1+w,k);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);}g.strokeStyle=c;g.lineWidth=12;g.lineCap="butt";g.stroke();});};
  var draw=function(L,c,T,w,dash){L.forEach(function(x){[1,-1].forEach(function(k){g.beginPath();var n=0,z=null;for(var i=0;i<x.p.length;i+=3){if(x.p[i][2]>T)break;z=P(x.p[i][0],x.p[i][1],k);n++?g.lineTo(z[0],z[1]):g.moveTo(z[0],z[1]);}
    g.setLineDash(dash||[]);g.strokeStyle=c;g.lineWidth=w||3;g.stroke();g.setLineDash([]);var e=x.p[x.p.length-1];
    if(T<e[2]&&z)circ(g,z[0],z[1],5,c);else if(x.stop){z=P(e[0],e[1],k);g.save();g.font="800 22px "+FONT;g.textAlign="center";g.textBaseline="middle";g.fillStyle=c;g.fillText("✕",z[0],z[1]);g.restore();}else{z=P(e[0],1,k);circ(g,z[0],z[1],5,c);}});});};
  var TT=(s===3?t*.055:t*.05)*(s===1?1.6:1);
  if(s===0){draw(RAY.M,"#2563eb",TT);}
  if(s===1){draw(RAY.S,"#dc2626",TT);draw(RAY.Sx,"#dc2626",TT);if(t>4){g.globalAlpha=sg(t,4,5);arc(103,180,"rgba(220,38,38,.55)",.07);txt(g,"S波が届かない",320,362,{z:22,c:"#b91c1c",n:0});g.globalAlpha=1;}}
  if(s===2){draw(RAY.M,"#2563eb",TT);draw(RAY.K,"#0891b2",TT);draw(RAY.Id,"#0891b2",TT);if(t>4.5){g.globalAlpha=sg(t,4.5,5.5);arc(103,143,"#475569",.07);txt(g,"P波の影",70,290,{c:"#334155"});txt(g,"P波の影",570,290,{c:"#334155"});g.globalAlpha=1;}}
  if(s===3){draw(RAY.M,"rgba(37,99,235,.25)",9);draw(RAY.K,"rgba(8,145,178,.25)",9);arc(103,143,"#475569",.07);draw(RAY.In,"#7c3aed",TT,3.5,[9,6]);txt(g,"弱いP波",70,290,{c:"#6d28d9"});txt(g,"弱いP波",570,290,{c:"#6d28d9"});}
  if(s>0){var z=P(D(103),1.0,1);txt(g,"103°",z[0]+42,z[1]-8,{z:19});}
  if(s>1){z=P(D(143),1.0,1);txt(g,"143°",z[0]+36,z[1]+16,{z:19});}
  g.save();g.translate(cx,cy-R);for(var i=0;i<8;i++){g.rotate(PI/4);poly(g,[[0,-5],[17,0],[0,5]],"#ffd43b","#c2410c",1);}g.restore();txt(g,"震源",cx+118,cy-R+10,{z:20,c:"#a03a00"});
  txt(g,"マントル",cx,cy-R*.73,{z:18,c:"#7a4a1f"});txt(g,"外核（液体）",cx,cy-R*.37,{z:17,c:"#8a5a00"});txt(g,"内核",cx,cy,{z:16,c:"#7a2e0e"});
  tag(g,["① 波は曲がりながら進む","② S波は外核で止まる","③ P波の影ができる","④ 内核は固体だとわかった"][s],W/2,24,"#a61e4d");
};
/* ===== 地図 ===== */
var ASIA=[[108,-5],[108,20.5],[110,20.5],[114,22.3],[117,23.7],[120,26],[122,30],[121,32],[119.3,35],[122.5,37],[121,38.5],[118,39],[121.5,40.5],[124.5,40],[126,37.5],[126.5,34.5],[129,35.2],[129.5,37],[127.5,39.5],[130,42.3],[133,43],[138,47],[140.5,51],[141,53],[137,54],[142,59],[150,59.5],[155,59.3],[163,61.5],[156,57],[156.5,51],[160,53],[163,56],[164,60],[170,60],[180,62.5],[190,75],[100,75],[100,-5]],
 ISL=[[[130,33.5],[130.3,31.3],[131.3,31.4],[132,33.2],[131,34]],[[132.5,33.8],[133,32.8],[134.3,33.5],[134.5,34.2]],[[131,34.2],[133,34.4],[135.2,34.6],[135.7,33.5],[136.9,34.5],[138.8,34.7],[140.6,35.3],[141,38],[142,39.5],[141.3,41.3],[140.2,41.1],[140,39],[138.5,37.3],[136.8,37.3],[136,35.8],[133,35.5],[131,34.6]],[[140.2,41.6],[143.2,42],[145.6,43.3],[142,45.4],[141.4,43.3]],[[142,46],[143.4,49],[142.8,54],[141.9,50]],[[120.9,22],[121.9,25],[120.3,23.5]],[[120.3,18.4],[122.2,18.3],[124,13],[121,14]],[[122.5,10.8],[125.5,11],[126.3,7],[122.3,7.5]]],
 NAM=[[193,75],[196,60],[202,58.5],[197,55],[204,57.5],[208,60],[218,60],[225,58],[231,53],[236,48.5],[236,43],[235.7,40],[238,37],[240,34.5],[243,32.5],[245,29],[248,25],[250.2,23],[255,18],[262,15],[262,75]];
function land(g,M){[ASIA,NAM].concat(ISL).forEach(function(p,i){poly(g,p.map(function(q){return M(q[0],q[1]);}),i>1?"#6fa84f":"#a9c98a","#7c9a63",1.5);});}
/* ===== 海流 ===== */
var KM=function(lo,la){return [(lo-112)*4.55,372-la*5.75];};
var GYRE=smooth([[232,33],[226,20],[205,14],[175,12],[145,12],[129,15],[123.5,21],[125.5,27],[130.5,30.6],[136,32.4],[141.5,35.2],[150,37.5],[175,42],[205,43.5],[225,42],[232,33]],8);
A.kairyu=function(g,s,t){
  rect(g,0,0,W,H,"#cfe8f7");land(g,KM);
  var i,u,G=GYRE.map(function(q){return KM(q[0],q[1]);}),k;
  if(s===0||s===1){var o=s===0?1:.55;for(i=0;i<5;i++){u=(t*.35+i*.2)%1;g.globalAlpha=o*Math.sin(u*PI);var x=lp(560,330,u)-i*28;arw(g,x+50,262+(i%2)*32,x-26,284+(i%2)*32,"#e0602a",12);x=lp(190,430,u)+i*24;arw(g,x-40,140-(i%2)*34,x+44,122-(i%2)*34,"#7a5bd6",12);}g.globalAlpha=1;
    tag(g,"偏西風（西から）",400,60,"#7a5bd6",21);tag(g,"貿易風（東から）",450,342,"#e0602a",21);}
  if(s>=1){
    var a=s===1?sg(t,0,2):1;g.globalAlpha=a;g.lineJoin="round";
    poly(g,G,null,"rgba(31,127,176,.28)",20);
    for(i=0;i<30;i++){u=(i/30+t*.028)%1;var z=along(G,u),west=u>.46&&u<.72;chev(g,z[0],z[1],z[2],west&&s>=2?"#d9322b":"#1f6fb0",west&&s>=2?9:7);}
    if(s===1){txt(g,"時計回り",420,215,{z:30,c:"#0b4f86"});txt(g,"亜熱帯環流",420,250,{z:22,c:"#0b4f86"});}
    g.globalAlpha=1;}
  if(s>=2){k=smooth([[123.5,19],[123.6,22],[125.5,27],[130.5,30.6],[136,32.4],[141.5,35.2],[149,37]].map(function(q){return KM(q[0],q[1]);}));
    poly(g,k,null,"rgba(217,50,43,.55)",15);for(i=0;i<7;i++){z=along(k,(i/7+t*.24)%1);chev(g,z[0],z[1],z[2],"#fff",7);}
    txt(g,"黒潮",112,214,{z:27,c:"#c92a2a"});
    if(s===2){txt(g,"西側は、せまくて速い",300,240,{z:24,c:"#c92a2a",o:sg(t,1,2)});txt(g,"東側は、広くてゆっくり",470,190,{z:20,c:"#1f5fa6",o:sg(t,3,4)});}}
  if(s===3){k=smooth([[162,52.5],[155,48],[148,43.5],[144,41],[142.8,38.5]].map(function(q){return KM(q[0],q[1]);}));a=sg(t,0,2.5);var n=Math.max(2,Math.round(k.length*a));poly(g,k.slice(0,n),null,"rgba(31,79,180,.65)",14);
    for(i=0;i<5;i++){u=(i/5+t*.12)%1;if(u<a){z=along(k,u);chev(g,z[0],z[1],z[2],"#fff",6);}}
    txt(g,"親潮",238,92,{z:27,c:"#1f4fb4"});
    if(t>2.5){z=KM(144.5,37.6);g.globalAlpha=sg(t,2.5,3.5);circ(g,z[0],z[1],22+3*Math.sin(t*4),null,"#0f766e",5);for(i=0;i<5;i++)emo(g,"🐟",z[0]+60+Math.cos(t+i*1.3)*34,z[1]+24+Math.sin(t*1.3+i*1.7)*18,24);txt(g,"潮目 … 魚が集まる",z[0]+150,z[1]-10,{z:23,c:"#0f766e"});g.globalAlpha=1;}}
  tag(g,["① 風が吹く","② 海の水が動き出す","③ 西岸強化","④ 黒潮と親潮がぶつかる"][s],W/2,24,"#a61e4d");
};
/* ===== 深層循環 ===== */
var DEEP=smooth([[86,112],[88,160],[92,230],[120,292],[200,306],[325,284],[450,304],[540,284],[566,220],[560,150],[530,112],[430,104],[320,102],[200,102],[110,104]]);
A.shinsou=function(g,s,t){
  sky(g,80,"#d8effc","#f4fbff");var q=g.createLinearGradient(0,86,0,330);q.addColorStop(0,"#6cc0ee");q.addColorStop(.35,"#2f80c0");q.addColorStop(1,"#123a6b");rect(g,0,86,W,260,q);
  poly(g,[[0,H],[0,70],[34,70],[52,150],[70,330],[180,336],[300,326],[330,300],[356,328],[560,334],[600,240],[616,72],[W,72],[W,H]],"#b08d5f");
  poly(g,[[0,70],[34,70],[38,84],[0,84]],"#fff");
  txt(g,"グリーンランド沖",118,58,{z:20});txt(g,"大西洋",250,136,{z:21,c:"#fff",bg:"rgba(10,50,90,.6)"});txt(g,"インド洋・太平洋",460,136,{z:21,c:"#fff",bg:"rgba(10,50,90,.6)"});
  var lim=[0,.2,.56,1][s],fr=[0,0,.2,.56][s];lim=lp(fr,lim,sg(t,0,s===1?4:5));
  var ice=s===0?sg(t,.5,3):1;g.globalAlpha=ice;poly(g,[[42,78],[128,78],[122,94],[52,94]],"#fff","#a5d8ff",2);g.globalAlpha=1;
  if(s===0){for(var i=0;i<14;i++){var u=(i/14+t*.22)%1,x=54+(i*37)%72;g.globalAlpha=ice*(1-u);circ(g,x,96+u*44,4.5,"#fff");}g.globalAlpha=1;txt(g,"塩が のこる",212,176,{c:"#fff",bg:"rgba(10,50,90,.8)",z:24,o:ice});arw(g,158,164,112,132,"#ffd43b",7,ice);}
  if(s>0)for(i=0;i<40;i++){u=(i/40+t*(s===2?.018:.028))%1;if(u>lim)continue;var z=along(DEEP,u),w=u<.55?0:u<.7?(u-.55)/.15:1;chev(g,z[0],z[1],z[2],mix([150,205,255],[255,146,80],w),7);}
  if(s===1){arw(g,150,150,150,250,"#ffd43b",15,sg(t,.5,2));txt(g,"冷たくて塩からい",290,190,{c:"#fff",bg:"rgba(10,50,90,.8)",z:24});txt(g,"＝ 重い",250,224,{c:"#ffd43b",bg:"rgba(10,50,90,.8)",z:26});}
  if(s===2){txt(g,"深い海を ゆっくり",330,262,{c:"#fff",bg:"rgba(10,50,90,.8)",z:25});emo(g,"🐢",330,226,32);}
  if(s===3){txt(g,"上がってくる",470,220,{c:"#fff",bg:"rgba(10,50,90,.8)",z:24});txt(g,"1周 1000〜2000年",320,362,{z:25,c:"#7a2e0e",o:sg(t,3,4)});}
  tag(g,["① 冬に海がこおる","② 重くなって沈む","③ 深い海を流れる","④ 上がってきて、もどる"][s],W/2,24,"#a61e4d");
};
/* ===== エルニーニョ ===== */
A.elnino=function(g,s,t){
  var u=sg(t,.3,3.2),p=s===0?[1,150,18,1,170]:s===1?[lp(1,.3,u),lp(150,98,u),lp(18,80,u),lp(1,.15,u),lp(170,350,u)]:[lp(1,1.7,u),lp(150,178,u),lp(18,4,u),lp(1,1.9,u),lp(170,135,u)];
  sky(g,170);var Y=172,L=60,R=575,i,x;
  rect(g,0,Y,W,H,"#2f6fb5");
  var base=[];for(x=0;x<=W;x+=10){var v=cl((x-L)/(R-L));base.push([x,Y+lp(p[1],p[2],Math.pow(v,.9))]);}
  var q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,"#ff6b4a");q.addColorStop(.6,s===1?mix([255,190,90],[255,120,74],u):"#ffc163");q.addColorStop(1,s===1?mix([130,200,220],[255,150,80],u):"#7cc6dc");
  poly(g,[[0,Y]].concat([[W,Y]],base.slice().reverse()),q);
  poly(g,[[0,140],[46,150],[72,Y+20],[84,H],[0,H]],"#8d7a55");poly(g,[[W,96],[606,120],[584,Y+20],[560,H],[W,H]],"#8d7a55");
  txt(g,"インドネシア",82,358,{z:19});txt(g,"ペルー",592,358,{z:19});
  var n=p[0];for(i=0;i<4;i++){var k=(t*.3*n+i*.25)%1;g.globalAlpha=Math.sin(k*PI);x=lp(540,240,k);arw(g,x+30*n,140,x-34*n,140,"#7a5bd6",7+7*n);}g.globalAlpha=1;
  txt(g,s===1?"貿易風 弱い":s===2?"貿易風 強い":"貿易風",s===1?lp(430,510,u):430,106,{z:24,c:"#5b3cc4"});
  cloud(g,p[4],84,1.15,"#e2e8f0");cloud(g,p[4]+30,72,.9,"#fff");rain(g,p[4]-34,p[4]+50,108,Y,t,7);
  for(i=0;i<5;i++){k=(t*.3*Math.max(.4,p[3])+i*.2)%1;g.globalAlpha=Math.sin(k*PI)*cl(p[3]);var y=lp(350,Y+p[2]+14,k);arw(g,526+((i%2)*26),y+24,526+((i%2)*26),y-14,"#a5d8ff",6+4*Math.min(2,p[3]));}g.globalAlpha=1;
  txt(g,"あたたかい海水",s===1?lp(190,300,u):190,Y+38,{z:22,c:"#a61e00"});txt(g,"冷たい海水",330,330,{z:22,c:"#fff",bg:"rgba(10,40,90,.7)"});
  if(s!==1||u<.5)txt(g,s===2?"さかんに わき上がる":"わき上がる",460,276,{z:20,c:"#fff",bg:"rgba(10,40,90,.7)"});else txt(g,"わき上がりにくい",450,276,{z:20,c:"#fff",bg:"rgba(10,40,90,.7)"});
  if(s===1)txt(g,"水温が上がる",505,Y+18,{z:20,c:"#a61e00",o:sg(t,3,4)});if(s===2)txt(g,"もっと冷たい",505,Y+22,{z:20,c:"#0b4f86",o:sg(t,3,4)});
  tag(g,["ふだんの太平洋","エルニーニョ現象","ラニーニャ現象"][s],W/2,26,["#1f6fb0","#d9322b","#2f4fb4"][s],26);
};
/* ===== 大気の大循環 ===== */
A.taiki=function(g,s,t){
  var cx=250,cy=212,R=140,D=PI/180,P=function(la,r){return [cx+Math.cos(la*D)*r,cy-Math.sin(la*D)*r];};
  rect(g,0,0,W,H,"#1b2a4a");for(var i=0;i<40;i++)circ(g,(i*97)%W,(i*61)%H,1.3,"rgba(255,255,255,.6)");
  g.beginPath();g.arc(cx,cy,R+58,-PI/2,PI/2);g.fillStyle="rgba(140,200,255,.18)";g.fill();
  circ(g,cx,cy,R,"#5fb0e6");g.save();g.beginPath();g.arc(cx,cy,R,0,2*PI);g.clip();
  rect(g,0,cy-18,W,36,"rgba(255,120,60,.55)");rect(g,0,cy-R,W,24,"rgba(255,255,255,.75)");rect(g,0,cy+R-24,W,24,"rgba(255,255,255,.75)");
  [30,-30,60,-60].forEach(function(l){var y=cy-Math.sin(l*D)*R;g.setLineDash([8,7]);poly(g,[[cx-R,y],[cx+R,y]],null,"rgba(255,255,255,.75)",2);g.setLineDash([]);});
  poly(g,[[cx-R,cy],[cx+R,cy]],null,"#fff",3);
  /* 地表の風：[緯度,横の向き,縦の向き(上が＋)] */
  var wind=function(la,dx,dy,c,o){for(var k=0;k<4;k++){var u=(t*.32+k*.27)%1,x=cx-84+k*56,y=cy-Math.sin(la*D)*R;g.globalAlpha=o*(.35+.65*Math.sin(u*PI));var m=(u-.5)*22;arw(g,x-dx*20+dx*m,y+dy*9-dy*m*.45,x+dx*20+dx*m,y-dy*9-dy*m*.45,c,8);}g.globalAlpha=1;};
  if(s>=2){var o=s===2?sg(t,0,1.5):s===3?.8:.35;wind(15,-1,-1,"#ffd43b",o);wind(-15,-1,1,"#ffd43b",o);}
  if(s>=3){o=s===3?sg(t,0,1.5):.35;wind(45,1,1,"#c3a6ff",o);wind(-45,1,-1,"#c3a6ff",o);o=s===3?sg(t,3.5,5):.35;wind(70,-1,-1,"#e6fcff",o);wind(-70,-1,1,"#e6fcff",o);}
  g.restore();
  /* 断面の循環 */
  var cell=function(a,b,o,f){ /* a→b 地表側から見て：a で上がり、上空を b へ、b で下り、地表を a へ */
    var L=[];for(var k=0;k<=8;k++)L.push(P(a,lp(R+8,R+48,k/8)));for(k=0;k<=12;k++)L.push(P(lp(a,b,k/12),R+48));for(k=0;k<=8;k++)L.push(P(b,lp(R+48,R+8,k/8)));for(k=0;k<=12;k++)L.push(P(lp(b,a,k/12),R+8));
    for(k=0;k<12;k++){var u=(k/12+t*.075)%1;if(u>f)continue;var z=along(L,u);g.globalAlpha=o;chev(g,z[0],z[1],z[2],u<.4?"#ff8787":u<.66?"#74c0fc":"#ffe066",6);}g.globalAlpha=1;};
  var f=s===0?lp(.05,.42,sg(t,0,4)):s===1?lp(.42,.66,sg(t,0,4)):1;
  [1,-1].forEach(function(d){cell(3*d,30*d,1,f);if(s>=3){o=s===3?sg(t,2,4):.8;cell(59*d,31*d,o,1);cell(61*d,89*d,o,1);}});
  var z=P(0,R+34);cloud(g,z[0]+2,z[1],.85,"#fff");
  txt(g,"赤道",cx-100,cy-1,{z:20,c:"#c2410c"});
  var W2={c:"#fff",bg:"rgba(20,30,60,.9)",z:21,a:"left"};
  txt(g,"0° 上昇・雨",484,cy,W2);if(s>=1){z=P(30,R+62);txt(g,"30° 下降・乾燥",z[0]+4,z[1]-6,W2);z=P(-30,R+62);txt(g,"30° 下降・乾燥",z[0]+4,z[1]+6,W2);emo(g,"☀️",z[0]+172,z[1]-24,26);}
  if(s===2)tag(g,"貿易風",cx,cy-R*.52,"#b8860b",22);
  if(s===3){tag(g,"偏西風",cx-4,cy-R*.72+6,"#7a5bd6",22);tag(g,"貿易風",cx+20,cy+4,"#b8860b",18);}
  if(s===4){for(i=0;i<3;i++){var u=(t*.3+i/3)%1;[1,-1].forEach(function(d){var a=P(lp(5,75,u)*d,R-26),b=P(lp(5,75,u)*d+9*d,R-26);g.globalAlpha=Math.sin(u*PI);arw(g,a[0],a[1],b[0]+(b[0]-a[0])*.8,b[1]+(b[1]-a[1])*.8,"#ff6b6b",15);});}g.globalAlpha=1;tag(g,"熱",cx+20,cy-70,"#d9322b",24);tag(g,"熱",cx+20,cy+70,"#d9322b",24);}
  tag(g,["① 赤道で空気が上がる","② 緯度30°で下りる","③ 貿易風","④ 偏西風","⑤ 熱を赤道から極へ運ぶ"][s],W/2,24,"#e64980");
};
/* ===== 前線 ===== */
A.zensen=function(g,s,t){
  var G=318,i,u=t%9;
  rect(g,0,0,W,H,"#ffe9d2");var k1=.95,k2=.36,xc,xw,hh=0;
  if(s===0){xc=lp(210,370,cl(u/8));xw=2000;}else if(s===1){xc=-2000;xw=lp(150,270,cl(u/8));}else{xw=lp(300,360,cl(u/8));xc=lp(130,470,sg(u,.3,7.5));hh=Math.max(0,(xc-xw)/(1/k1+1/k2));}
  var c1="#a9cdf0",c2="#bfdcf5",L=[],R=[],y;
  if(xc>-1000){for(y=0;y<=260;y+=10){var x=xc-y/k1-(y<60?0:0)+(y<50?-Math.pow((50-y)/50,2)*14*-1:0)-0;L.push([x,G-y]);}
    if(hh>0)L=L.filter(function(p){return G-p[1]>=hh;});if(hh>0)L.unshift([xc-hh/k1,G],[xc-hh/k1,G-hh]);poly(g,L.concat([[-20,G-260],[-20,G]]),c1,"#3b7cc4",4);}
  if(xw<1000){for(y=0;y<=260;y+=10)R.push([xw+y/k2,G-y]);if(hh>0){R=R.filter(function(p){return G-p[1]>=hh;});R.unshift([xw+hh/k2,G],[xw+hh/k2,G-hh]);}poly(g,R.concat([[W+400,G-260],[W+400,G]]),c2,"#e8590c",4);}
  /* 雲と雨 */
  if(s===0){var X=xc+6;rain(g,X-62,X+6,170,G,t,9);[[0,150,1.2],[-10,118,1.25],[6,86,1.2],[-20,64,1.5],[30,62,1.2]].forEach(function(q){cloud(g,X-22+q[0],q[1]+Math.sin(t*2+q[0])*2,q[2],q[1]>110?"#94a3b8":"#cbd5e1");});
    for(i=0;i<5;i++){var v=(t*.45+i*.2)%1;chev(g,xc+lp(110,10,v)-(v>.6?(v-.6)*50:0),lp(280,130,v*v),-PI/2-.5+.3*v,"#d9322b",8);}
    if(Math.sin(t*2.3)>.93)poly(g,[[X-30,176],[X-46,214],[X-32,212],[X-48,254]],null,"#ffd43b",6);
    txt(g,"積乱雲",xc+92,72,{z:25});}
  if(s===1){for(i=0;i<6;i++){var bx=xw+90+i*62,by=G-(bx-xw)*k2-26-i*3;if(i<4)rain(g,bx-28,bx+28,by+12,G,t+i*.2,4,"#5b9bd5");cloud(g,bx,by,1.1,i<4?"#a3adba":"#dbe3ec");}
    for(i=0;i<5;i++){v=(t*.22+i*.2)%1;var qx=lp(xw-120,xw+330,v);chev(g,qx,Math.min(G-26,G-(qx-xw)*k2-62),qx>xw?-Math.atan(k2):0,"#d9322b",8);}
    txt(g,"乱層雲",xw+130,96,{z:25});}
  if(s===2){var mx=hh>0?(xc-hh/k1):(xc+xw)/2,my=hh>0?G-hh:G-70;for(i=-2;i<3;i++)cloud(g,mx+i*46+10,Math.min(my-26,200)-Math.abs(i)*12,1.15,"#a3adba");rain(g,mx-60,mx+90,Math.min(my,215),G,t,10);
    for(i=0;i<3;i++){v=(t*.4+i/3)%1;g.globalAlpha=Math.sin(v*PI);arw(g,mx+20*(i-1),lp(my-46,my-86,v)-10,mx+20*(i-1),lp(my-86,my-126,v)-10,"#d9322b",9);}g.globalAlpha=1;
    if(hh>0)txt(g,"暖気が持ち上がる",mx+10,76,{z:23,c:"#c92a2a"});}
  rect(g,0,G,W,H,"#8bbf6a");emo(g,"🏠",s===0?500:s===1?520:560,G-14,34);
  txt(g,"寒気",s===1?550:s===2?60:90,G-48,{z:25,c:"#1f4fb4"});if(s===2)txt(g,"寒気",590,G-60,{z:25,c:"#1f4fb4"});
  if(s===0)txt(g,"暖気",585,200,{z:25,c:"#c92a2a"});if(s===1)txt(g,"暖気",80,190,{z:25,c:"#c92a2a"});if(s===2&&hh<=0)txt(g,"暖気",(xc+xw)/2,G-30,{z:22,c:"#c92a2a",o:cl((xw-xc)/70)});
  arw(g,250,350,370,350,"#475569",12);txt(g,"前線の進む向き",480,350,{z:20});txt(g,"西",30,350,{z:20});txt(g,"東",612,350,{z:20});
  tag(g,["寒冷前線：激しい雨","温暖前線：おだやかな雨","閉塞前線：追いつく"][s],W/2,26,["#1f5fa6","#d9480f","#7a5bd6"][s],25);
};
/* ===== 台風 ===== */
function vortex(g,x,y,R,t,o){ /* 反時計回りのうず（画面は下が＋なので角度をへらす） */
  g.save();g.translate(x,y);if(o!=null)g.globalAlpha=o;for(var a=0;a<5;a++){g.beginPath();for(var i=0;i<=40;i++){var u=i/40,r=R*(1-u*.84),th=a*2*PI/5-t*1.1-u*3.6;i?g.lineTo(Math.cos(th)*r,Math.sin(th)*r):g.moveTo(Math.cos(th)*r,Math.sin(th)*r);}g.strokeStyle="rgba(255,255,255,.92)";g.lineWidth=R*.2;g.lineCap="round";g.stroke();}
  circ(g,0,0,R*.36,"#fff");circ(g,0,0,R*.13,"#2f6fb5");g.restore();}
A.taifu=function(g,s,t){
  var i,u,v;
  if(s===0){
    sky(g,300,"#a9cfee","#e8f4fc");rect(g,0,300,W,H,"#2f80c0");rect(g,0,300,W,16,"#ff8a5c");
    var sp=function(d){[[56,250,1.5],[66,205,1.6],[80,160,1.7],[104,120,1.8],[165,104,1.6],[226,100,1.3]].forEach(function(q){cloud(g,320+d*q[0],q[1]+Math.sin(t*2+q[0])*2,q[2],q[1]>190?"#b6c2d0":"#e8eef5");});};
    var gl=.5+.5*Math.sin(t*3);[-1,1].forEach(function(d){var q=g.createRadialGradient(320+d*82,170,6,320+d*82,170,90);q.addColorStop(0,"rgba(255,90,40,"+(.55+.3*gl)+")");q.addColorStop(1,"rgba(255,90,40,0)");sp(d);rect(g,320+d*82-90,80,180,180,q);
      rain(g,320+d*70-34,320+d*70+44,272,302,t,6);
      for(i=0;i<6;i++){v=(t*.3+i/6)%1;var x=320+d*(v<.45?lp(290,96,v/.45):lp(96,84,(v-.45)/.55)),y=v<.45?282:lp(282,130,(v-.45)/.55);circ(g,x,y,7,v<.55?"#74c0fc":"#ff8787","#fff",2);}});
    txt(g,"潜熱",238,170,{z:26,c:"#c92a2a"});txt(g,"潜熱",402,170,{z:26,c:"#c92a2a"});txt(g,"目",320,190,{z:24});txt(g,"水蒸気",80,254,{z:23,c:"#0b4f86"});txt(g,"水蒸気",560,254,{z:23,c:"#0b4f86"});txt(g,"あたたかい海（26〜27℃以上）",320,346,{z:22,c:"#fff",bg:"rgba(10,50,90,.8)"});
  }
  if(s===1){
    rect(g,0,0,W,H,"#2f6fb5");vortex(g,320,210,140,t);
    for(i=0;i<6;i++){u=(t*.16+i/6)%1;var th=i*PI/3-u*1.5-t*.12,r=lp(188,120,u),x1=320+Math.cos(th)*r*1.15,y1=210+Math.sin(th)*r*.92,th2=th-.34,r2=r-12;g.globalAlpha=Math.sin(u*PI);arw(g,x1,y1,320+Math.cos(th2)*r2*1.15,210+Math.sin(th2)*r2*.92,"#ff922b",10);}g.globalAlpha=1;
    txt(g,"台風の目",320,268,{z:23,c:"#c92a2a"});txt(g,"反時計回りに",92,330,{z:23,c:"#fff",bg:"rgba(10,40,90,.8)"});txt(g,"吹きこむ",92,358,{z:23,c:"#fff",bg:"rgba(10,40,90,.8)"});
  }
  if(s===2){
    var M=function(lo,la){return [(lo-112)*12.2,404-(la-10)*10.3];};rect(g,0,0,W,H,"#bfe0f5");land(g,M);
    var c=M(151,27);g.beginPath();g.ellipse(c[0]+20,c[1],118,78,-.12,0,2*PI);g.fillStyle="rgba(255,150,80,.35)";g.fill();g.strokeStyle="#e8590c";g.lineWidth=3;g.stroke();txt(g,"太平洋高気圧",c[0]+20,c[1],{z:24,c:"#c2410c"});
    var K=smooth([[146,13],[138,16],[131.5,21],[129.5,26.5],[131.5,31],[136.5,35.8],[143.5,40.5],[150,44]].map(function(q){return M(q[0],q[1]);}));u=cl((t%9)/7.5);
    var n=Math.max(2,Math.round(K.length*u));g.setLineDash([12,8]);poly(g,K.slice(0,n),null,"#d9322b",5);g.setLineDash([]);
    for(i=0;i<4;i++){v=(t*.3+i/4)%1;g.globalAlpha=Math.sin(v*PI);var x=lp(230,560,v);arw(g,x-34,88+(i%2)*26,x+36,76+(i%2)*26,"#7a5bd6",12);}g.globalAlpha=1;txt(g,"偏西風",310,130,{z:24,c:"#5b3cc4"});
    var z=along(K,u);circ(g,z[0],z[1],30,"rgba(47,111,181,.35)");vortex(g,z[0],z[1],30,t*2.2);
  }
  if(s===3){
    rect(g,0,0,W,H,"#2f6fb5");g.beginPath();g.moveTo(320,215);g.arc(320,215,158,-PI/2,PI/2);g.fillStyle="rgba(255,70,50,.55)";g.fill();g.beginPath();g.arc(320,215,158,PI/2,-PI/2);g.fillStyle="rgba(120,200,255,.35)";g.fill();
    vortex(g,320,215,104,t,.85);arw(g,320,120,320,56,"#ffd43b",20);txt(g,"進む向き",404,66,{z:21,c:"#7a5200"});
    var b=6*Math.sin(t*3);
    arw(g,446,290,446,240,"#fff",13);arw(g,446,238,446,196-b,"#ffd43b",13);txt(g,"風が強い",520,170,{z:27,c:"#d9322b"});txt(g,"うず ＋ 進む力",536,262,{z:20});
    arw(g,194,196,194,246,"#fff",13);arw(g,216,240,216,204+b*.5,"#ffd43b",11);txt(g,"少し弱い",110,170,{z:23,c:"#1f5fa6"});txt(g,"打ち消しあう",104,272,{z:20});
    tag(g,"危険半円",556,334,"#d9322b",28);
  }
  tag(g,["① 潜熱で発達する（横から）","② うずをまく（上から）","③ 台風の進む道","④ 右側は風が強い"][s],W/2,24,"#a61e4d");
};

/* ---- 動かすしくみ ---- */
var K=window.KAISETSU||{};
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function stage(id){
  var c=el("canvas","acv"),d=Math.min(2,window.devicePixelRatio||1)*1.25;c.width=Math.round(W*d);c.height=Math.round(H*d);c.setAttribute("role","img");
  var g=c.getContext("2d");
  return {c:c,draw:function(s,t){g.setTransform(d,0,0,d,0,0);g.globalAlpha=1;g.setLineDash([]);g.clearRect(0,0,W,H);g.save();A[id](g,s,t);g.restore();c.setAttribute("aria-label",(K["x_"+id]||[])[s]?K["x_"+id][s].say:"動く説明");}};
}
var RATE=function(){try{return [1,.8,1.25][+localStorage.getItem("kogen_chigaku_koe_rate")||0]||1;}catch(e){return 1;}};
var players=[];
function player(box,id){
  var S=K["x_"+id],title=TITLE[id];if(!S||!A[id])return null;
  var P=el("div","aplay"),st=stage(id),cur=0,t0=0,now=0,run=false,auto=true,voice=false,seen=false,byUser=false,dead=false,raf=0,tk=0,au=null,done=false;
  P.innerHTML='<div class="ahd">🎬 '+title+'<small>'+S.length+'場面</small></div><div class="awrap"></div><div class="acap"><div class="aban"></div><div class="asay"></div></div><div class="adots"></div><div class="actl"><button class="kbtn" data-v>🔊 声つき</button><button class="kbtn g" data-b aria-label="前の場面">◀ 前</button><button class="kbtn g" data-p></button><button class="kbtn g" data-n aria-label="次の場面">次 ▶</button></div>';
  P.querySelector(".awrap").appendChild(st.c);box.appendChild(P);
  var $=function(s){return P.querySelector(s);},dots=$(".adots");
  S.forEach(function(_,i){var b=el("button","",String(i+1));b.setAttribute("aria-label",(i+1)+"番目の場面");b.onclick=function(){byUser=true;go(i);auto=voice;if(!run)play();label();};dots.appendChild(b);});
  function label(){$("[data-p]").textContent=run?"⏸ とめる":"▶ うごかす";$("[data-v]").textContent=voice?"🔇 声なし":"🔊 声つき";[].forEach.call(dots.children,function(b,i){b.classList.toggle("on",i===cur);});$("[data-b]").disabled=cur===0;$("[data-n]").disabled=cur===S.length-1;}
  function hush(){tk++;if(au){au.pause();au.removeAttribute("src");au=null;}if(window.speechSynthesis)speechSynthesis.cancel();}
  function speak(){
    hush();if(!voice)return;var k=tk,fin=function(){if(k===tk)done=true;};done=false;
    au=new Audio("koe/audio/x_"+id+"_"+cur+".mp3?v="+S[cur].v);au.playbackRate=RATE();au.onended=fin;
    au.onerror=function(){if(k!==tk)return;if(!window.speechSynthesis){setTimeout(fin,S[cur].say.length*160);return;}var x=new SpeechSynthesisUtterance(S[cur].say);x.lang="ja-JP";x.onend=fin;x.onerror=fin;window.__koeA=x;speechSynthesis.speak(x);};
    var r=au.play();if(r&&r.catch)r.catch(function(e){if(k===tk&&e&&e.name==="NotAllowedError"){voice=false;label();}});
  }
  function go(i){cur=i;now=0;t0=0;done=false;$(".aban").innerHTML=S[i].b||"";$(".asay").textContent=S[i].say;label();st.draw(cur,0.01);speak();}
  function tick(ts){
    if(!run)return;if(!P.isConnected){kill();return;}
    if(t0)now+=Math.min(.1,(ts-t0)/1000);t0=ts;st.draw(cur,now);
    var need=voice?5.5:Math.max(7.5,S[cur].say.length*.13);
    if(auto&&now>=need&&(!voice||done)){if(cur<S.length-1)go(cur+1);else if(!voice)go(0);else if(now>need+1.5){voice=false;auto=false;hush();label();}}
    raf=requestAnimationFrame(tick);
  }
  function play(){if(run||dead)return;run=true;t0=0;if(au&&!done){au.play().catch(function(){});}label();raf=requestAnimationFrame(tick);}
  function pause(){run=false;cancelAnimationFrame(raf);if(au)au.pause();label();}
  function kill(){dead=true;run=false;cancelAnimationFrame(raf);hush();if(io)io.disconnect();}
  $("[data-p]").onclick=function(){byUser=true;if(run)pause();else{auto=true;play();}};
  $("[data-b]").onclick=function(){byUser=true;if(cur>0){go(cur-1);auto=voice;play();}};
  $("[data-n]").onclick=function(){byUser=true;if(cur<S.length-1){go(cur+1);auto=voice;play();}};
  $("[data-v]").onclick=function(){byUser=true;if(voice){voice=false;hush();auto=false;label();return;}
    players.forEach(function(x){if(x!==me)x.quiet();});voice=true;auto=true;go(cur===S.length-1?0:cur);play();};
  var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* 画面に入ったら自動で動き、出たら止まる */
  var io=window.IntersectionObserver?new IntersectionObserver(function(e){var v=e[e.length-1].isIntersecting;if(v===seen)return;seen=v;if(v){if((!byUser&&!calm)||me.was)play();}else{me.was=run;if(run)pause();}},{threshold:.35}):null;
  var me={was:false,kill:kill,quiet:function(){if(voice){voice=false;hush();auto=false;label();}},go:go,pause:pause};
  players.push(me);go(0);if(io)io.observe(P);else play();
  return me;
}
function view(box,id,s){
  if(!A[id])return null;var st=stage(id),t0=performance.now(),raf=0,on=true;box.appendChild(st.c);
  (function f(ts){if(!on)return;st.draw(s,Math.max(.01,((ts||performance.now())-t0)/1000%14));raf=requestAnimationFrame(f);})();
  return {stop:function(){on=false;cancelAnimationFrame(raf);}};
}
var TITLE={dansou:"断層の動き（正断層・逆断層・横ずれ断層）",kaikou:"海溝型地震と津波",mantle:"マントルの対流",kyoukai:"プレートの境界",hotspot:"ホットスポットと海山列",ps:"P波とS波のゆれ方",jishin:"地震の波の伝わり方",naibu:"地球の内部を通る波",kairyu:"海流の動き",shinsou:"深層循環",elnino:"エルニーニョ現象・ラニーニャ現象",taiki:"大気の大循環",zensen:"前線の動き",taifu:"台風のしくみと動き"};
window.ANIM={W:W,H:H,draw:A,title:TITLE,player:player,view:view,rays:function(){return RAY||(RAY=rays());},quiet:function(){players.forEach(function(p){p.quiet();});},stopAll:function(){players.forEach(function(p){p.kill();});players=[];}};
})();
