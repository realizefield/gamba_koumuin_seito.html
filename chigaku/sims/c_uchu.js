/* さわれる図解：第1講〜第4講 */
/* 太陽系の誕生 */
SIMS.u01_tanjou = {
  title: "太陽系ができるまでを、順番に見よう",
  html: `<svg viewBox="0 0 480 260" role="img" aria-label="太陽系の誕生の図"><rect width="480" height="260" rx="12" fill="#121833"/><g class="g"></g></svg><p class="simmsg"></p><div class="simctl"><button data-s="0">① 星間雲</button><button data-s="1">② 原始太陽</button><button data-s="2">③ 微惑星</button><button data-s="3">④ 原始惑星</button><button data-s="4">⑤ 惑星</button></div>`,
  init(el) {
    const g = SV.q(el, ".g"), P = [], R = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 260; i++) P.push([R(i), R(i + 500), R(i + 900)]);
    const M = ["宇宙のガスとチリが集まった、<b>星間雲</b>です。", "回りながらちぢみ、平たい円盤になりました。中心に<b>原始太陽</b>ができました。", "チリが集まって、直径10kmほどの<b>微惑星</b>がたくさんできました。", "微惑星がぶつかって合体し、<b>原始惑星</b>になりました。", "約46億年前、8つの<b>惑星</b>がそろいました。近い4つは岩石、遠い4つはガスの惑星です。"];
    const orb = (r, t) => [240 + r * Math.cos(t), 130 + r * .42 * Math.sin(t)];
    const ring = r => `<ellipse cx="240" cy="130" rx="${r}" ry="${r * .42}" fill="none" stroke="#fff" stroke-opacity=".22"/>`;
    const sun = r => `<circle cx="240" cy="130" r="${r + 9}" fill="#ffb347" opacity=".3"/><circle cx="240" cy="130" r="${r}" fill="#ffd34d"/>`;
    const draw = s => {
      let h = "";
      if (s === 0) P.forEach(([a, b, c]) => { const t = a * 6.283, r = Math.sqrt(b); h += `<circle cx="${240 + 190 * r * Math.cos(t)}" cy="${130 + 108 * r * Math.sin(t)}" r="${2 + c * 7}" fill="${c > .5 ? "#8fa8ff" : "#c9a7ff"}" opacity=".28"/>`; });
      if (s === 1) { P.forEach(([a, b, c]) => { const [x, y] = orb(40 + b * 180, a * 6.283); h += `<circle cx="${x}" cy="${y}" r="${1 + c * 3}" fill="#c9b8a0" opacity=".55"/>`; }); h += sun(22); }
      if (s === 2) { P.slice(0, 110).forEach(([a, b, c]) => { const [x, y] = orb(50 + b * 172, a * 6.283); h += `<circle cx="${x}" cy="${y}" r="${2.4 + c * 2.2}" fill="#d9a878"/>`; }); h += sun(20); }
      if (s === 3) { for (let i = 0; i < 16; i++) { const r = 48 + i * 11.2, [x, y] = orb(r, i * 2.4); h += ring(r) + `<circle cx="${x}" cy="${y}" r="${4.5 + P[i][2] * 3}" fill="${i < 7 ? "#d98f5c" : "#a9c4e6"}"/>`; } h += sun(20); }
      if (s === 4) { [["水星", 44, 3.5, "#b9b2a8", 2.4], ["金星", 62, 5.5, "#f0cf8a", 4.6], ["地球", 82, 6, "#5aa7ee", .7], ["火星", 102, 4.5, "#e0673f", 5.5], ["木星", 134, 14, "#d9b48a", 2.9], ["土星", 166, 11, "#e6cf95", .35], ["天王星", 194, 8.5, "#9fdde3", 3.8], ["海王星", 220, 8, "#5b7de0", 5.6]].forEach(([n, r, z, c, t]) => { const [x, y] = orb(r, t); h += ring(r) + `<circle cx="${x}" cy="${y}" r="${z}" fill="${c}"/><text x="${x}" y="${y - z - 4}" text-anchor="middle" font-size="12" fill="#fff">${n}</text>`; }); h += sun(17); }
      g.innerHTML = h; SV.msg(el, M[s]); SV.qa(el, "[data-s]").forEach((b, i) => b.classList.toggle("on", i === s));
    };
    SV.qa(el, "[data-s]").forEach((b, i) => b.addEventListener("click", () => draw(i))); draw(0);
  }
};
/* 惑星のなかま分け */
SIMS.u01_wake = {
  title: "8つの惑星を、2つのなかまに分けよう",
  html: `<p class="bigv"></p><div class="simctl"><button data-g="0">地球型惑星</button><button data-g="1">木星型惑星</button></div><p class="simmsg"></p><div class="sbins"><div>地球型惑星<br><b></b></div><div>木星型惑星<br><b></b></div></div><div class="simctl"><button data-r="1">↻ はじめから</button></div>`,
  init(el) {
    const A = [["水星", 0, "大気がなく、クレーターが残る、岩石の惑星。"], ["木星", 1, "太陽系でいちばん大きい、ガスの惑星。"], ["地球", 0, "岩石の表面と、海がある惑星。"], ["海王星", 1, "太陽からいちばん遠い、青い惑星。"], ["火星", 0, "酸化した鉄で赤く見える、岩石の惑星。"], ["土星", 1, "大きなリングをもつ、ガスの惑星。"], ["金星", 0, "厚い二酸化炭素におおわれた、岩石の惑星。"], ["天王星", 1, "横倒しで回る、青い惑星。"]];
    const big = SV.q(el, ".bigv"), bins = SV.qa(el, ".sbins b"); let i = 0, miss = 0;
    const show = () => { big.textContent = i < A.length ? `${A[i][0]} は、どっち？` : miss ? "🎉 全部分けられました" : "🎉 1回で全部正解！"; };
    const reset = () => { i = 0; miss = 0; bins.forEach(b => b.innerHTML = ""); SV.msg(el, "太陽に近い4つが岩石、遠い4つがガスです。"); show(); };
    SV.qa(el, "[data-g]").forEach(b => b.addEventListener("click", () => { if (i >= A.length) return; const [n, g, t] = A[i]; if (+b.dataset.g === g) { bins[g].innerHTML += `<span>${n}</span>`; SV.msg(el, `⭕ ${n}：${t}`); i++; show(); } else { miss++; SV.msg(el, `もう一度。ヒント：${t}`); } }));
    SV.q(el, "[data-r]").addEventListener("click", reset); reset();
  }
};
/* 太陽の温度くらべ */
SIMS.u02_ondo = {
  title: "太陽は、どこがいちばん熱い？",
  html: `<svg viewBox="0 0 480 210" role="img" aria-label="太陽の部分ごとの温度のグラフ"><g class="g"></g></svg><p class="simmsg"></p><div class="simctl"><button data-s="0">黒点</button><button data-s="1">光球</button><button data-s="2">彩層</button><button data-s="3">コロナ</button><button data-s="4">中心核</button></div>`,
  init(el) {
    const A = [["黒点", 4500, "約4500K", "まわりより温度が低いので、黒く見えます。", "#8a3b12"], ["光球", 6000, "約6000K", "わたしたちが見ている、太陽の表面です。", "#f2a81d"], ["彩層", 10000, "約1万K", "光球の外側のうすい層。皆既日食のとき、赤く見えます。", "#e2506b"], ["コロナ", 1e6, "100万K以上", "いちばん外側なのに、表面よりずっと熱い大気です。", "#7aa7e8"], ["中心核", 1.6e7, "約1600万K", "核融合反応が起こっている、いちばん熱い所です。", "#d6273a"]];
    const w = v => (Math.log10(v) - 3) / 4.4 * 290;
    const draw = s => { SV.q(el, ".g").innerHTML = A.map((a, i) => `<g opacity="${i === s ? 1 : .38}"><text x="78" y="${32 + i * 38}" text-anchor="end" font-size="17" fill="currentColor">${a[0]}</text><rect x="90" y="${15 + i * 38}" width="${w(a[1])}" height="25" rx="6" fill="${a[4]}"/><text x="${98 + w(a[1])}" y="${33 + i * 38}" font-size="15" fill="currentColor">${a[2]}</text></g>`).join("") + `<text x="470" y="206" text-anchor="end" font-size="11" fill="currentColor" opacity=".7">棒の長さは、大きなちがいを見やすくしたもの</text>`; SV.msg(el, `<b>${A[s][0]}：${A[s][2]}</b><br>${A[s][3]}`); SV.qa(el, "[data-s]").forEach((b, i) => b.classList.toggle("on", i === s)); };
    SV.qa(el, "[data-s]").forEach((b, i) => b.addEventListener("click", () => draw(i))); draw(3);
  }
};
/* 等級 */
SIMS.u03_toukyu = {
  title: "等級が変わると、明るさは何倍？",
  html: `<svg viewBox="0 0 480 170" role="img" aria-label="6等星と、選んだ等級の星の明るさくらべ"><rect width="480" height="170" rx="12" fill="#0f1530"/><g class="g"></g></svg><input type="range" min="-1" max="6" step="1" value="1" aria-label="等級を選ぶ"><p class="bigv"></p><p class="simmsg"></p>`,
  init(el) {
    const r = SV.q(el, "input"), X = ["1", "約2.5", "約6.3", "約16", "約40", "100", "約250", "約630"];
    const star = (x, k, t) => `<circle cx="${x}" cy="72" r="${5 + k * 9}" fill="#fff6c9" opacity=".18"/><circle cx="${x}" cy="72" r="${3 + k * 4.5}" fill="#fff6c9" opacity="${.45 + k * .078}"/><text x="${x}" y="156" text-anchor="middle" font-size="18" fill="#fff">${t}</text>`;
    const draw = () => { const m = +r.value, d = 6 - m, n = String(m).replace("-", "−"); SV.q(el, ".g").innerHTML = star(120, 0, "6等星") + star(340, d, n + "等星"); SV.q(el, ".bigv").textContent = d ? `6等星の ${X[d]} 倍の明るさ` : "6等星と同じ明るさ"; SV.msg(el, d === 5 ? "<b>5等級差で、ちょうど100倍</b>です。ここがテストに出ます。" : d === 1 ? "1等級差で、約2.5倍です。" : d ? `${d}等級の差です。2.5を${d}回かけた数になります。` : "つまみを左に動かして、明るくしてみよう。"); };
    r.addEventListener("input", draw); draw();
  }
};
/* 宇宙の歴史 */
SIMS.u04_rekishi = {
  title: "宇宙の138億年を、たどってみよう",
  html: `<svg viewBox="0 0 480 190" role="img" aria-label="宇宙が広がっていくようす"><rect width="480" height="190" rx="12" fill="#0d1026"/><g class="g"></g></svg><p class="bigv"></p><p class="simmsg"></p><div class="simctl"><button data-s="p">◀ 前へ</button><button data-s="n">次へ ▶</button></div>`,
  init(el) {
    const A = [["約138億年前", "<b>ビッグバン</b>。超高温の、火の玉のような状態です。", 14, "#ff7b3a"], ["約10万分の1秒後", "<b>陽子</b>と<b>中性子</b>ができました。陽子は、水素の原子核です。", 30, "#ff9a4d"], ["約3分後", "陽子と中性子が結びつき、<b>ヘリウムの原子核</b>ができました。", 48, "#ffb95e"], ["約38万年後", "原子核が電子をとらえて、原子ができました。光がまっすぐ進めるようになった、<b>宇宙の晴れ上がり</b>です。", 72, "#ffe08a"], ["数億年後", "最初の<b>恒星</b>や<b>銀河</b>が生まれました。", 102, "#9fc3ff"], ["約46億年前", "<b>太陽系</b>と<b>地球</b>が生まれました。", 134, "#7fa9ff"], ["今", "宇宙は、今もふくらみ続けています。", 164, "#6f8fe8"]]; let s = 0;
    const draw = () => { const a = A[s]; let h = `<path d="M20 95 Q160 ${95 - 30} 455 14 V176 Q160 ${125} 20 95Z" fill="#fff" opacity=".05"/>`; A.forEach((x, i) => { const cx = 26 + i * 70, ry = 6 + x[2] * .47; h += `<ellipse cx="${cx}" cy="95" rx="${4 + ry * .24}" ry="${ry}" fill="${x[3]}" opacity="${i === s ? .95 : i < s ? .3 : .08}"/>`; }); if (s >= 4) for (let i = 0; i < 8 * (s - 3); i++) h += `<text x="${300 + (i * 53) % 60 + (s - 4) * 68}" y="${50 + (i * 37) % 100}" font-size="13">✨</text>`; SV.q(el, ".g").innerHTML = h; SV.q(el, ".bigv").textContent = a[0]; SV.msg(el, a[1]); const [p, n] = SV.qa(el, "[data-s]"); p.disabled = !s; n.textContent = s === A.length - 1 ? "↻ はじめから" : "次へ ▶"; };
    SV.qa(el, "[data-s]").forEach(b => b.addEventListener("click", () => { s = b.dataset.s === "p" ? Math.max(0, s - 1) : (s + 1) % A.length; draw(); })); draw();
  }
};
/* ふくらむ宇宙（風船） */
SIMS.u04_fusen = {
  title: "風船をふくらませて、銀河の動きを見よう",
  html: `<svg viewBox="0 0 480 250" role="img" aria-label="風船の上の銀河"><g class="g"></g></svg><input type="range" min="50" max="100" value="50" aria-label="風船の大きさ"><p class="simmsg"></p><div class="simctl"><button data-s="0">銀河Aから見る</button><button data-s="1">銀河Bから見る</button><button data-s="2">銀河Cから見る</button></div>`,
  init(el) {
    const r = SV.q(el, "input"), G = [["A", -.62, -.35], ["B", .02, .5], ["C", .66, -.28], ["D", .1, -.62]]; let me = 0;
    const draw = () => { const k = r.value / 100, R = 118 * k, at = g => [240 + g[1] * R, 125 + g[2] * R], m = at(G[me]); let h = `<circle cx="240" cy="125" r="${R}" fill="#8fb8ff" opacity=".3" stroke="#5b8be0" stroke-width="2"/>`; const D = []; G.forEach((g, i) => { if (i === me) return; const p = at(g), d = Math.hypot(g[1] - G[me][1], g[2] - G[me][2]); D.push([g[0], d]); h += `<line x1="${m[0]}" y1="${m[1]}" x2="${p[0]}" y2="${p[1]}" stroke="#e5533c" stroke-width="2.5" stroke-dasharray="6 5"/>`; }); G.forEach((g, i) => { const p = at(g); h += `<circle cx="${p[0]}" cy="${p[1]}" r="13" fill="${i === me ? "#d6273a" : "#3d57b8"}"/><text x="${p[0]}" y="${p[1] + 5}" text-anchor="middle" font-size="15" fill="#fff">${g[0]}</text>`; }); SV.q(el, ".g").innerHTML = h; D.sort((a, b) => a[1] - b[1]); const near = D[0], far = D[2], mv = x => Math.round(x[1] * (k - .5) * 100); SV.msg(el, k > .52 ? `銀河${G[me][0]}から見ると、近い${near[0]}は ${mv(near)}、遠い${far[0]}は ${mv(far)} だけ遠ざかりました。<br><b>遠い銀河ほど、速く遠ざかる！</b>` : "つまみを右へ動かすと、風船がふくらみます。"); SV.qa(el, "[data-s]").forEach((b, i) => b.classList.toggle("on", i === me)); };
    r.addEventListener("input", draw); SV.qa(el, "[data-s]").forEach((b, i) => b.addEventListener("click", () => { me = i; draw(); })); draw();
  }
};
