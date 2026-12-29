/* 動く図（14本）：絵は lib/anim.js、声は audio/x_◯◯_番号.mp3 を使う。
   ボタンで場面を選ぶと、その場面がくり返し動く。声はボタンを押したときだけ出る。 */
let anLoad = null;
const anLib = () => anLoad || (anLoad = new Promise((ok, ng) => { const s = document.createElement("script"); s.src = "lib/anim.js"; s.onload = ok; s.onerror = () => { anLoad = null; ng(); }; document.head.appendChild(s); }));
const anAu = new Audio();
Object.entries(ANIMTX).forEach(([id, a]) => {
  SIMS["an_" + id] = {
    title: a.t,
    html: `<div class="an-stage" role="img" aria-label="${a.t}"></div><p class="simmsg"></p><p class="an-say"></p><div class="simctl">${a.s.map((x, i) => `<button data-sc="${i}" aria-label="場面${i + 1}">${"①②③④⑤⑥"[i]}</button>`).join("")}<button data-voice="1">🔊 声で聞く</button></div>`,
    init(el) {
      const box = el.querySelector(".an-stage"), bs = SV.qa(el, "[data-sc]"), vb = el.querySelector("[data-voice]"); let cur = 0, v = null, seen = false;
      const halt = () => { if (v) { v.stop(); v = null; } box.innerHTML = ""; };
      const draw = () => anLib().then(() => { if (!seen || !box.isConnected) return; halt(); v = ANIM.view(box, id, cur); }).catch(() => { box.innerHTML = `<p style="line-height:1.8;padding:14px">図を読みこめませんでした。電波のよい所で、もう一度開いてください。</p>`; });
      const quiet = () => { if (anAu.owner === el) { anAu.pause(); anAu.owner = null; } vb.classList.remove("on"); vb.textContent = "🔊 声で聞く"; };
      const say = () => { if (anAu.stopOwner) anAu.stopOwner(); anAu.owner = el; anAu.stopOwner = quiet; anAu.src = `audio/x_${id}_${cur}.mp3`; anAu.onended = quiet; anAu.play().catch(quiet); vb.classList.add("on"); vb.textContent = "⏹ 声を止める"; };
      const go = i => { cur = i; bs.forEach((b, k) => b.classList.toggle("on", k === i)); SV.msg(el, a.s[i][1]); el.querySelector(".an-say").textContent = a.s[i][0]; if (seen) draw(); };
      bs.forEach((b, i) => b.addEventListener("click", () => { const on = anAu.owner === el; quiet(); go(i); if (on) say(); }));
      vb.addEventListener("click", () => anAu.owner === el ? quiet() : say());
      /* 画面に見えているあいだだけ動かす */
      const io = new IntersectionObserver(e => { const s = e[e.length - 1].isIntersecting; if (!el.isConnected) { io.disconnect(); halt(); quiet(); return; } if (s === seen) return; seen = s; if (s) draw(); else { box.style.minHeight = box.offsetHeight + "px"; halt(); } }, { rootMargin: "120px" });
      io.observe(box); go(0);
    }
  };
});
