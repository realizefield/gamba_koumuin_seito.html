/* さわれる図解：第6講〜第8講 */
/* マグニチュードとエネルギー */
SIMS.u06_mag = {
  title: "マグニチュードが大きくなると？",
  html: `<svg viewBox="0 0 480 240" role="img" aria-label="地震のエネルギーの大きさくらべ"><g class="g"></g></svg><input type="range" min="0" max="2" step="1" value="0" aria-label="マグニチュードを選ぶ"><p class="bigv"></p><p class="simmsg"></p>`,
  init(el) {
    const r = SV.q(el, "input"), A = [["マグニチュード5", 1, "右へ動かして、マグニチュードを大きくしよう。"], ["マグニチュード6：約32倍", 32, "マグニチュードが<b>1大きいと、エネルギーは約32倍</b>です。"], ["マグニチュード7：約1000倍", 1000, "<b>2大きいと、約1000倍</b>です。32×32＝1024だからです。"]];
    const draw = () => { const i = +r.value, a = A[i], z = 3.4 * Math.sqrt(a[1]); SV.q(el, ".g").innerHTML = `<circle cx="60" cy="205" r="3.4" fill="#2f7d5b"/><text x="60" y="232" text-anchor="middle" font-size="14" fill="currentColor">M5</text><circle cx="290" cy="118" r="${z}" fill="#e5533c" opacity=".85"/><text x="290" y="${i === 2 ? 124 : 118 + z + 22}" text-anchor="middle" font-size="18" fill="${i === 2 ? "#fff" : "currentColor"}">M${5 + i}</text>`; SV.q(el, ".bigv").textContent = a[0]; SV.msg(el, a[2] + "<br>円の広さが、エネルギーの大きさです。"); };
    r.addEventListener("input", draw); draw();
  }
};
/* 大森公式 */
SIMS.u06_oomori = {
  title: "初期微動の長さから、震源までの距離を出そう",
  html: `<svg viewBox="0 0 480 170" role="img" aria-label="地震計の記録"><g class="g"></g></svg><p class="howto">初期微動継続時間 t（秒）</p><input type="range" min="2" max="20" value="5" aria-label="初期微動継続時間"><p class="bigv"></p><p class="simmsg"></p>`,
  init(el) {
    const r = SV.q(el, "input");
    const draw = () => { const t = +r.value, x0 = 60, xs = x0 + t * 15; let d = "M10 80 H" + x0; for (let x = x0; x < xs; x += 3) d += ` L${x} ${80 + (x / 3 % 2 ? 7 : -7)}`; for (let i = 0, x = xs; x < 470; x += 5, i++) d += ` L${x} ${80 + (i % 2 ? 1 : -1) * 52 * Math.exp(-(x - xs) / 160)}`; SV.q(el, ".g").innerHTML = `<rect x="${x0}" y="14" width="${xs - x0}" height="128" fill="#5b8be0" opacity=".16"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2"/><text x="${x0}" y="160" text-anchor="middle" font-size="14" fill="#2d6cc0">P波</text><text x="${xs}" y="160" text-anchor="middle" font-size="14" fill="#d6273a">S波</text>`; SV.q(el, ".bigv").textContent = `8 × ${t} ＝ 約${8 * t}km`; SV.msg(el, `k＝8km/s とすると、震源までは約${8 * t}kmです。<br>時間が<b>2倍になると、距離も2倍</b>になります。`); };
    r.addEventListener("input", draw); draw();
  }
};
/* 地質年代の帯 */
SIMS.u07_nenpyou = {
  title: "46億年を、1本の帯にしてみよう",
  html: `<svg viewBox="0 0 480 120" role="img" aria-label="地質時代の長さの帯"><g class="g"></g></svg><p class="bigv"></p><p class="simmsg"></p><div class="simctl"><button data-s="0">先カンブリア時代</button><button data-s="1">古生代</button><button data-s="2">中生代</button><button data-s="3">新生代</button></div>`,
  init(el) {
    const A = [["先カンブリア時代", 46, 5.4, "#8a7bb8", "約46億年前〜約5.4億年前", "いちばん長い時代で、全体の約9割です。シアノバクテリアが、酸素を出し始めました。"], ["古生代", 5.4, 2.5, "#3f8fc4", "約5.4億年前〜約2.5億年前", "三葉虫やフズリナの時代です。生物が、陸に上がりました。"], ["中生代", 2.5, .66, "#3f9a5f", "約2.5億年前〜約6600万年前", "恐竜とアンモナイトの時代です。"], ["新生代", .66, 0, "#e0873a", "約6600万年前〜今", "哺乳類の時代です。最後のほうに、人類が現れました。"]];
    const X = v => 15 + (46 - v) / 46 * 450;
    const draw = s => { SV.q(el, ".g").innerHTML = A.map((a, i) => `<rect x="${X(a[1])}" y="${i === s ? 30 : 38}" width="${Math.max(3, X(a[2]) - X(a[1]))}" height="${i === s ? 46 : 30}" fill="${a[3]}" opacity="${i === s ? 1 : .5}"/>`).join("") + `<text x="15" y="104" font-size="14" fill="currentColor">46億年前</text><text x="465" y="104" text-anchor="end" font-size="14" fill="currentColor">今</text><path d="M${(X(A[s][1]) + X(A[s][2])) / 2} 26 l-7 -12 h14z" fill="${A[s][3]}"/>`; SV.q(el, ".bigv").textContent = A[s][0]; SV.msg(el, `${A[s][4]}<br>${A[s][5]}`); SV.qa(el, "[data-s]").forEach((b, i) => b.classList.toggle("on", i === s)); };
    SV.qa(el, "[data-s]").forEach((b, i) => b.addEventListener("click", () => draw(i))); draw(0);
  }
};
/* 空へのぼる */
SIMS.u08_noboru = {
  title: "地上から、空へのぼってみよう",
  html: `<svg viewBox="0 0 480 300" role="img" aria-label="大気の層と、いまの高さ"><g class="g"></g></svg><input type="range" min="0" max="110" value="0" aria-label="高さを選ぶ"><p class="bigv"></p><p class="simmsg"></p>`,
  init(el) {
    const r = SV.q(el, "input"), L = [["対流圏", 0, 11, "#a9d8f5"], ["成層圏", 11, 50, "#6fa8dc"], ["中間圏", 50, 80, "#3f62a8"], ["熱圏", 80, 110, "#1b2350"]];
    /* 気温と気圧は、標準的な値をつないだもの */
    const T = [[0, 15], [11, -56], [20, -56], [32, -45], [47, -3], [51, -3], [71, -59], [80, -80], [90, -86], [100, -78], [110, -33]], P = [[0, 1013], [5.5, 505], [11, 226], [16, 104], [20, 55], [32, 8.7], [47, 1.1], [71, .04], [110, .00007]];
    const ip = (A, h, lg) => { for (let i = 1; i < A.length; i++) if (h <= A[i][0]) { const [a, b] = [A[i - 1], A[i]], u = (h - a[0]) / (b[0] - a[0]); return lg ? Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * u) : a[1] + (b[1] - a[1]) * u; } };
    const Y = h => 285 - h * 2.5, TX = t => 190 + (t + 90) * 1.75;
    const draw = () => { const h = +r.value, t = ip(T, h), p = ip(P, h, 1), l = L.find(x => h <= x[2]); let s = L.map(x => `<rect x="60" y="${Y(x[2])}" width="410" height="${(x[2] - x[1]) * 2.5}" fill="${x[3]}"/><text x="74" y="${Y((x[1] + x[2]) / 2) + 6}" font-size="16" fill="${x[1] < 50 ? "#16243f" : "#fff"}">${x[0]}</text>`).join("");
      s += [11, 50, 80].map(k => `<text x="54" y="${Y(k) + 5}" text-anchor="end" font-size="13" fill="currentColor">${k}km</text>`).join("") + `<rect x="60" y="285" width="410" height="8" fill="#5c8a4a"/>`;
      s += `<path d="M${T.map(a => TX(a[1]) + " " + Y(a[0])).join("L")}" fill="none" stroke="#d6273a" stroke-width="4" stroke-linejoin="round"/><text x="462" y="${Y(3)}" text-anchor="end" font-size="13" fill="#a3142a">赤い線＝気温（右ほど高い）</text>`;
      s += `<text x="350" y="${Y(103)}" font-size="13" fill="#fff">オーロラ</text><text x="350" y="${Y(74)}" font-size="13" fill="#fff">流星</text><text x="350" y="${Y(25)}" font-size="13" fill="#16243f">オゾン層</text>`;
      s += `<line x1="60" x2="470" y1="${Y(h)}" y2="${Y(h)}" stroke="#ffd34d" stroke-width="3"/><circle cx="${TX(t)}" cy="${Y(h)}" r="8" fill="#ffd34d" stroke="#8a5a00" stroke-width="2"/>`;
      SV.q(el, ".g").innerHTML = s; const ps = p >= 10 ? "約" + Math.round(p) + "hPa" : p >= 1 ? "約" + p.toFixed(1) + "hPa" : "ほとんど0";
      SV.q(el, ".bigv").textContent = `高さ ${h}km（${l[0]}）`; SV.msg(el, `気温 約${String(Math.round(t)).replace("-", "−")}℃　気圧 ${ps}<br>${{ 対流圏: "上に行くほど、寒くなります。", 成層圏: "オゾン層のはたらきで、上のほうがあたたかくなります。", 中間圏: "また、上に行くほど寒くなります。", 熱圏: "上に行くほど高温です。もっと上では、1000℃をこえます。" }[l[0]]}`); };
    r.addEventListener("input", draw); draw();
  }
};
