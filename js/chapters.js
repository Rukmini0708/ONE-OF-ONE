/* =====================================
   ONE OF ONE — CHAPTERS 03 → 07
   (All text lives in js/content.js)
===================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- visibility helper ---------- */
function onVisible(el, cb, once = false) {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    const io = new IntersectionObserver(es => es.forEach(e => {
        cb(e.isIntersecting);
        if (once && e.isIntersecting) io.disconnect();
    }), { threshold: 0.35 });
    io.observe(el);
}

/* =====================================
   MUSIC (real song from audio/song.mp3, with a built-in WebAudio fallback)
===================================== */
const Music = (() => {
    let ac, master, timer, step = 0, on = false;
    const chords = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]];
    const arp = [0, 1, 2, 1, 2, 1, 0, 2];
    function tone(f, t, d, type, v) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05);
    }
    function tick() {
        const t = ac.currentTime + 0.05, ch = chords[Math.floor(step / 8) % 4];
        if (step % 8 === 0) ch.forEach(f => tone(f / 2, t, 3.6, "triangle", 0.05));
        tone(ch[arp[step % 8]] * 2, t, 1.2, "sine", 0.045);
        step++;
    }
    const song = (typeof CONFIG !== "undefined" && CONFIG.song && CONFIG.song.file) ? new Audio(CONFIG.song.file) : null;
    let songOK = !!song;
    if (song) {
        song.loop = true; song.preload = "auto"; song.volume = CONFIG.song.volume ?? 0.6;
        song.addEventListener("error", () => { songOK = false; if (on && !timer) startSynth(); });
    }
    function startSynth() { if (!timer && ac) timer = setInterval(tick, 480); }
    function start() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!ac && !AC && !songOK) return;
        if (!ac && AC) {
            ac = new AC();
            master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
        }
        if (ac) {
            ac.resume();
            master.gain.cancelScheduledValues(ac.currentTime);
            master.gain.setValueAtTime(master.gain.value, ac.currentTime);
            master.gain.linearRampToValueAtTime(0.9, ac.currentTime + 1.5);
        }
        on = true; ui();
        if (songOK) {
            const pr = song.play();
            if (pr && pr.catch) pr.catch(() => { songOK = false; if (on) startSynth(); });
        } else startSynth();
    }
    function stop() {
        if (ac) {
            master.gain.cancelScheduledValues(ac.currentTime);
            master.gain.setValueAtTime(master.gain.value, ac.currentTime);
            master.gain.linearRampToValueAtTime(0, ac.currentTime + 0.8);
        }
        if (song) song.pause();
        clearInterval(timer); timer = null; on = false; ui();
    }
    function chime(freqs = [523, 659, 784, 1047]) {
        if (navigator.vibrate && !reduceMotion) navigator.vibrate(12);
        if (!ac || !on) return;
        freqs.forEach((f, i) => tone(f, ac.currentTime + i * 0.12, 1.6, "sine", 0.08));
    }
    function ui() {
        const b = $("#musicToggle");
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
        $("span", b).textContent = on ? "MUSIC ON" : "MUSIC OFF";
    }
    function setSuspended(s) {
        if (ac) { if (s) ac.suspend(); else ac.resume(); }
        if (song && songOK) { if (s) song.pause(); else song.play().catch(() => {}); }
    }
    return { start, stop, chime, setSuspended, get on() { return on; } };
})();

$("#musicToggle").addEventListener("click", () => Music.on ? Music.stop() : Music.start());
$("#enterButton").addEventListener("click", () => { if (!Music.on) Music.start(); });
document.addEventListener("visibilitychange", () => { if (Music.on) Music.setSuspended(document.hidden); });

/* =====================================
   CHAPTER 03 — WORDS NEVER SAID
===================================== */
async function typeInto(el, text, speed = 55) {
    el.textContent = "";
    for (const ch of text) { el.textContent += ch; await sleep(reduceMotion ? 0 : speed); }
}
let typed = false;
onVisible($("#typingCard"), async v => {
    if (!v || typed) return; typed = true;
    const caret = $(".type-caret");
    for (let i = 0; i < 3; i++) {
        const line = $("#typeLine" + (i + 1));
        line.after(caret);
        await typeInto(line, CONFIG.typing[i]);
        await sleep(450);
    }
});

const notesStage = $("#notesStage"), noteCounter = $("#noteCounter"), noteTotal = CONFIG.notes.length;
let notesRead = 0;
$("#notesHint").textContent = noteTotal + " LITTLE NOTES ARE FLOATING AROUND · TAP TO UNFOLD EACH ONE";
const noteLabel = () => notesRead + " / " + noteTotal + " NOTES READ" + (notesRead === noteTotal ? " ✦ ALL WORDS REVEALED" : "");
noteCounter.textContent = noteLabel();
CONFIG.notes.forEach((text, i) => {
    const n = document.createElement("button");
    n.type = "button"; n.className = "note";
    n.setAttribute("aria-label", "Unfold note " + (i + 1));
    n.style.setProperty("--rot", ((i % 2 ? 1 : -1) * (1.2 + (i * 0.7) % 2.2)).toFixed(1) + "deg");
    n.style.setProperty("--dur", (5.4 + (i * 0.6) % 2.4).toFixed(1) + "s");
    n.style.setProperty("--delay", "-" + ((i * 0.9) % 4).toFixed(1) + "s");
    n.innerHTML = '<span class="note-front">✉<small>tap to read</small></span><span class="note-text hand"></span>';
    $(".note-text", n).textContent = text;
    n.addEventListener("click", () => {
        if (n.classList.contains("read")) return;
        n.classList.add("read"); n.setAttribute("aria-label", text); notesRead++;
        noteCounter.textContent = noteLabel();
        Music.chime([659, 880]);
    });
    notesStage.appendChild(n);
});

/* =====================================
   CHAPTER 04 — CAKE
===================================== */
const cakeChapter = $("#chapter4"), cake = $("#cake"), statusEl = $("#cakeStatus"), action = $("#cakeAction");
const candles = $$(".candle"), aura = $("#wishAura");
let cakeState = "light", litCount = 0;

const say = t => statusEl.textContent = t;
function setAction(label, fn) {
    if (!label) { action.hidden = true; return; }
    action.hidden = false; action.textContent = label; action.onclick = fn;
}

candles.forEach(c => c.addEventListener("click", () => {
    if (cakeState !== "light" || c.classList.contains("lit")) return;
    c.classList.add("lit"); litCount++;
    Music.chime([880]);
    say("Tap each candle to light it · " + litCount + " / 5");
    if (litCount === 5) {
        cakeState = "ready";
        say("All five candles are glowing ✦");
        setAction("✦ MAKE A WISH", makeWish);
    }
}));

async function makeWish() {
    cakeState = "wishing"; setAction(null);
    aura.classList.add("on"); cakeChapter.classList.add("dark");
    for (const t of ["Close your eyes…", "Think of the one thing you want most…", "Hold it in your heart…"]) {
        say(t); await sleep(2300);
    }
    say("Whisper your wish. Only the stars will see it ✨");
    cakeState = "typing";
    const form = $("#wishForm"), input = $("#wishInput");
    input.value = ""; form.hidden = false;
    setTimeout(() => input.focus({ preventScroll: true }), 50);
    const finish = send => {
        if (cakeState !== "typing") return;
        wishText = send ? input.value.trim() : "";
        form.hidden = true;
        say("Now, blow them out!");
        cakeState = "blow";
        setAction("💨 BLOW OUT THE CANDLES", blowOut);
    };
    $("#wishSend").onclick = () => finish(true);
    $("#wishSkip").onclick = () => finish(false);
    input.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); finish(true); } };
}
let wishText = "";
function launchWish() {
    if (!wishText) return;
    const cb = cakeChapter.getBoundingClientRect(), cw = $("#cakeWrap").getBoundingClientRect();
    const el = document.createElement("div");
    el.className = "wish-star";
    el.style.left = (cw.left + cw.width / 2 - cb.left) + "px";
    el.style.top = (cw.top - cb.top + 40) + "px";
    const star = document.createElement("span"); star.textContent = "✦";
    const txt = document.createElement("em"); txt.textContent = wishText;
    el.append(star, txt);
    cakeChapter.appendChild(el);
    wishText = "";
    setTimeout(() => el.remove(), 7500);
}

function blowOut() {
    setAction(null);
    candles.forEach((c, i) => setTimeout(() => { c.classList.remove("lit"); c.classList.add("out"); }, i * 140));
    aura.classList.remove("on");
    setTimeout(() => {
        cakeChapter.classList.remove("dark");
        say("Your wish is on its way to the stars ✨");
        launchWish();
        confetti(120);
        cakeState = "cut";
        setAction("🔪 CUT THE CAKE", cutCake);
    }, 1100);
}

async function cutCake() {
    setAction(null);
    cake.classList.add("cutting"); say("Cutting the cake…");
    await sleep(750);
    cake.classList.add("cut");
    await sleep(900);
    say("Happy Birthday! 🎉");
    confetti(260); balloons(22); Music.chime([523, 659, 784, 1047, 1319]);
    cakeState = "done";
    setAction("↺ LIGHT THEM AGAIN", resetCake);
}

function resetCake() {
    cake.classList.remove("cut", "cutting");
    candles.forEach(c => c.classList.remove("lit", "out"));
    litCount = 0; cakeState = "light"; setAction(null); $("#wishForm").hidden = true; wishText = "";
    say("Tap each candle to light it · 0 / 5");
}

/* confetti */
const cvs = $("#confettiCanvas"), cctx = cvs.getContext("2d");
let pieces = [], confettiRunning = false;
function sizeConfetti() { cvs.width = cakeChapter.clientWidth; cvs.height = cakeChapter.clientHeight; }
window.addEventListener("resize", sizeConfetti); sizeConfetti();
function confetti(n) {
    sizeConfetti();
    const colors = ["#f1e5cb", "#c6a66b", "#e88fa6", "#8d6fc9", "#3f9aa8", "#ffd966", "#ff7a7a"];
    const cakeBox = $("#cakeWrap").getBoundingClientRect(), cb = cakeChapter.getBoundingClientRect();
    const ox = cakeBox.left + cakeBox.width / 2 - cb.left, oy = cakeBox.top - cb.top + 80;
    for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, s = 6 + Math.random() * 11;
        pieces.push({ x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colors[i % colors.length], life: 0 });
    }
    if (!confettiRunning) { confettiRunning = true; requestAnimationFrame(confettiLoop); }
}
function confettiLoop() {
    cctx.clearRect(0, 0, cvs.width, cvs.height);
    pieces = pieces.filter(p => p.y < cvs.height + 30 && p.life < 400);
    pieces.forEach(p => {
        p.vy += 0.22; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
        cctx.save(); cctx.translate(p.x, p.y); cctx.rotate(p.r);
        cctx.fillStyle = p.c; cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cctx.restore();
    });
    if (pieces.length) requestAnimationFrame(confettiLoop); else confettiRunning = false;
}
function balloons(n) {
    const layer = $("#balloonLayer"), colors = ["#e88fa6", "#8d6fc9", "#3f9aa8", "#ffd966", "#ff7a7a", "#5e9e6a", "#c6a66b"];
    for (let i = 0; i < n; i++) {
        const b = document.createElement("div");
        b.className = "balloon";
        b.style.left = Math.random() * 94 + "%";
        b.style.setProperty("--c", colors[i % colors.length]);
        b.style.setProperty("--t", 6 + Math.random() * 5 + "s");
        b.style.setProperty("--sway", (Math.random() * 60 - 30) + "px");
        b.style.animationDelay = Math.random() * 1.8 + "s";
        layer.appendChild(b);
        setTimeout(() => b.remove(), 13500);
    }
}

/* =====================================
   CHAPTER 05 — GIFTS
===================================== */
const giftGrid = $("#giftGrid"), giftModal = $("#giftModal");
let giftsOpened = 0, mysteryOpened = false;

function cubeHTML() {
    return `<span class="cube">
      <span class="body"><i class="face f"></i><i class="face b"></i><i class="face r"></i><i class="face l"></i><i class="face bt"></i></span>
      <span class="lid"><i class="face f"></i><i class="face b"></i><i class="face r"></i><i class="face l"></i><i class="face t"></i><i class="bow"></i></span>
    </span>`;
}
function buildGift(g, i, mystery = false) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "gift" + (mystery ? " mystery locked" : "");
    if (!mystery) b.style.setProperty("--box", g.box);
    b.innerHTML = cubeHTML() + `<span class="gift-label">${mystery ? "MYSTERY GIFT · LOCKED" : "GIFT " + String(i + 1).padStart(2, "0")}</span>`;
    b.addEventListener("click", () => openGift(b, g, mystery));
    giftGrid.appendChild(b);
    return b;
}
CONFIG.gifts.forEach((g, i) => buildGift(g, i));
const giftTotal = CONFIG.gifts.length;
const mysteryBtn = buildGift(CONFIG.mystery, giftTotal, true);
$("#giftHint").textContent = "OPEN ALL " + giftTotal + " TO UNLOCK THE ULTIMATE MYSTERY GIFT";
$("#giftCounter").textContent = "0 / " + giftTotal + " GIFTS OPENED";

/* ---------- scratch card ---------- */
const Scratch = (() => {
    const box = $("#scratchBox"), cv = $("#scratchCanvas"), ctx = cv.getContext("2d");
    let drawing = false, done = false, W = 0, H = 0, moves = 0;
    function paint() {
        const dpr = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
        W = r.width; H = r.height;
        cv.width = W * dpr; cv.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        const gr = ctx.createLinearGradient(0, 0, W, H);
        gr.addColorStop(0, "#9a9a9f"); gr.addColorStop(.35, "#d9d9de"); gr.addColorStop(.6, "#a8a8ae"); gr.addColorStop(1, "#cfcfd5");
        ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 260; i++) {
            ctx.fillStyle = "rgba(255,255,255," + (Math.random() * .25).toFixed(2) + ")";
            ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
        }
        ctx.fillStyle = "#5b5b63"; ctx.font = "500 13px Montserrat, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("✦  SCRATCH HERE  ✦", W / 2, H / 2);
    }
    function pos(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function scratchAt(e) {
        const [x, y] = pos(e);
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath(); ctx.arc(x, y, 20, 0, 6.283); ctx.fill();
        if (++moves % 6 === 0) check();
    }
    function check() {
        if (done) return;
        const dpr = Math.min(devicePixelRatio || 1, 2), d = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let clear = 0, total = 0;
        for (let i = 3; i < d.length; i += 4 * 40) { total++; if (d[i] === 0) clear++; }
        if (clear / total > 0.5) reveal();
    }
    function reveal() {
        done = true; cv.classList.add("gone");
        $("#scratchHint").textContent = "✦ REVEALED ✦";
        Music.chime([784, 988, 1175, 1568]);
    }
    cv.addEventListener("pointerdown", e => { if (done) return; drawing = true; cv.setPointerCapture(e.pointerId); scratchAt(e); });
    cv.addEventListener("pointermove", e => { if (drawing && !done) scratchAt(e); });
    const up = () => { drawing = false; check(); };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    function open(text) {
        done = false; moves = 0; cv.classList.remove("gone");
        $("#scratchText").textContent = text;
        $("#scratchHint").textContent = "DRAG YOUR FINGER TO SCRATCH ✦";
        box.hidden = false; paint();
    }
    function close() { box.hidden = true; }
    return { open, close };
})();

function showModal(g, ultimate) {
    $("#giftModalEmoji").textContent = g.emoji;
    $("#giftModalTitle").textContent = g.title;
    $("#giftModalText").textContent = g.text;
    $("#giftModalText").hidden = !!g.scratch;
    giftModal.classList.toggle("ultimate", !!ultimate);
    lastFocus = document.activeElement; giftModal.hidden = false;
    document.body.style.overflow = "hidden"; $("#giftModalClose").focus();
    if (g.scratch) Scratch.open(g.text); else Scratch.close();
}
function openGift(btn, g, mystery) {
    if (btn.classList.contains("opened")) return;
    if (mystery) {
        if (btn.classList.contains("locked")) {
            const lbl = $(".gift-label", btn);
            lbl.textContent = "OPEN ALL " + giftTotal + " FIRST";
            btn.classList.add("shake"); clearTimeout(btn._t);
            btn._t = setTimeout(() => { btn.classList.remove("shake"); if (btn.classList.contains("locked")) lbl.textContent = "MYSTERY GIFT · LOCKED"; }, 1800);
            return;
        }
        mysteryOpened = true;
        $(".gift-label", btn).textContent = "MYSTERY GIFT";
        btn.classList.add("opened");
        setTimeout(() => showModal(g, true), 700);
        Music.chime([523, 659, 784, 1047, 1319]);
        return;
    }
    btn.classList.add("opened"); giftsOpened++;
    $("#giftCounter").textContent = giftsOpened + " / " + giftTotal + " GIFTS OPENED";
    Music.chime([784, 988]);
    setTimeout(() => showModal(g, false), 800);
    if (giftsOpened === giftTotal) {
        mysteryBtn.classList.remove("locked");
        $(".gift-label", mysteryBtn).textContent = "✦ TAP THE MYSTERY GIFT ✦";
        $("#giftCounter").textContent = "ALL OPENED · THE MYSTERY GIFT IS UNLOCKED";
    }
}
let lastFocus = null;
function closeModal() { giftModal.hidden = true; document.body.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
$("#giftModalClose").addEventListener("click", closeModal);
giftModal.addEventListener("click", e => { if (e.target === giftModal) closeModal(); });
document.addEventListener("keydown", e => {
    if (giftModal.hidden) return;
    if (e.key === "Escape") closeModal();
    else if (e.key === "Tab") { e.preventDefault(); $("#giftModalClose").focus(); }
});

/* =====================================
   CHAPTER 06 — LETTER
===================================== */
function showCard(card) {
    card.style.maxHeight = card.scrollHeight + "px";
    card.classList.add("show");
    setTimeout(() => { card.style.maxHeight = "none"; }, 1700);
}
async function revealParagraphs(card, ps, gap) {
    let skip = false;
    card.addEventListener("click", () => { skip = true; }, { once: true });
    for (const p of ps) { p.classList.add("show"); if (!skip) await sleep(gap); }
}
const envelope = $("#envelope"), seal = $("#waxSeal"), letter = $("#letter");
$("#letterDate").textContent = CONFIG.date;
$("#letterGreeting").textContent = CONFIG.letter.greeting;
$("#letterSign").textContent = CONFIG.letter.sign;
CONFIG.letter.body.forEach(t => { const p = document.createElement("p"); p.textContent = t; $("#letterBody").appendChild(p); });
let letterOpened = false;

seal.addEventListener("click", async () => {
    if (letterOpened) return; letterOpened = true;
    seal.classList.add("broken"); $("#sealHint").textContent = "";
    Music.chime([392, 523, 659]);
    await sleep(500);
    envelope.classList.add("open");
    await sleep(2300);
    $("#envelopeScene").classList.add("done");
    await sleep(500);
    showCard(letter);
    letter.scrollIntoView({ behavior: "smooth", block: "center" });
    await sleep(1200);
    await revealParagraphs(letter, $$("#letterBody p"), 1700);
    $("#letterSign").classList.add("show");
    Music.chime([523, 659, 784, 1047]);

    // Reveal the second sealed envelope after the original letter is complete.
    await sleep(900);
    const secondScene = $("#secondEnvelopeScene");
    secondScene.classList.add("ready");
    secondScene.setAttribute("aria-hidden", "false");
    secondScene.scrollIntoView({ behavior: "smooth", block: "center" });
});

const secondEnvelope = $("#secondEnvelope");
const secondSeal = $("#secondWaxSeal");
const secondLetter = $("#secondLetter");
let secondLetterOpened = false;

secondSeal.addEventListener("click", async () => {
    if (secondLetterOpened) return;
    secondLetterOpened = true;

    secondSeal.classList.add("broken");
    Music.chime([440, 554, 659]);
    await sleep(500);
    secondEnvelope.classList.add("open");
    await sleep(2300);

    $("#secondEnvelopeScene").classList.add("done");
    await sleep(500);
    showCard(secondLetter);
    secondLetter.scrollIntoView({ behavior: "smooth", block: "center" });
    await sleep(1200);
    await revealParagraphs(secondLetter, $$("#secondLetterBody p"), 1500);
    $("#secondLetterSign").classList.add("show");
    Music.chime([523, 659, 784, 1047]);

    // Chapter 07 becomes available only after both letters have been opened.
    await sleep(700);
    $("#chapterSixContinue").hidden = false;
    $("#chapterSixContinue").scrollIntoView({ behavior: "smooth", block: "center" });
});

/* =====================================
   CHAPTER 07 — GRAND FINALE
===================================== */
const finale = $("#chapter7"), fc = $("#fireworksCanvas"), fx = fc.getContext("2d");
let rockets = [], sparks = [], embers = [], fwRunning = false, fwAuto = null;

function sizeFW() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    fc.width = finale.clientWidth * dpr; fc.height = finale.clientHeight * dpr;
    fx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", sizeFW); sizeFW();
const W = () => finale.clientWidth, H = () => finale.clientHeight;
const palette = [[198, 166, 107], [255, 217, 102], [255, 255, 255], [232, 143, 166], [141, 111, 201], [100, 200, 220]];

function launch(x, tx, ty) {
    x = x ?? W() * (0.15 + Math.random() * 0.7);
    rockets.push({ x, y: H(), tx: tx ?? x, ty: ty ?? H() * (0.12 + Math.random() * 0.38), t: 0 });
}
function burst(x, y) {
    const col = palette[Math.floor(Math.random() * palette.length)], n = 70 + Math.floor(Math.random() * 40);
    const ring = Math.random() < 0.4;
    for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n, s = ring ? 4.2 : 1.5 + Math.random() * 4.5;
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, d: 0.008 + Math.random() * 0.012, c: col });
    }
}
function fwLoop() {
    fx.globalCompositeOperation = "destination-out"; fx.fillStyle = "rgba(0,0,0,.22)"; fx.fillRect(0, 0, W(), H());
    fx.globalCompositeOperation = "lighter";
    rockets = rockets.filter(r => {
        r.y += (r.ty - r.y) * 0.045 - 2; r.x += (r.tx - r.x) * 0.05; r.t++;
        fx.fillStyle = "rgba(255,230,160,.9)"; fx.beginPath(); fx.arc(r.x, r.y, 2, 0, 7); fx.fill();
        if (r.y <= r.ty + 12 || r.t > 120) { burst(r.x, r.y); return false; }
        return true;
    });
    sparks = sparks.filter(p => {
        p.vy += 0.045; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.life -= p.d;
        if (p.life <= 0) return false;
        fx.fillStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${p.life})`;
        fx.beginPath(); fx.arc(p.x, p.y, 1.6 * p.life + 0.4, 0, 7); fx.fill();
        return true;
    });
    while (embers.length < 70) embers.push({ x: Math.random() * W(), y: H() + Math.random() * 100, s: 0.3 + Math.random() * 0.8, r: Math.random() * 2 + 0.5, p: Math.random() * 6 });
    embers.forEach(e => {
        e.y -= e.s; e.p += 0.02; e.x += Math.sin(e.p) * 0.4;
        if (e.y < -10) { e.y = H() + 10; e.x = Math.random() * W(); }
        fx.fillStyle = `rgba(255,214,120,${0.35 + Math.sin(e.p * 3) * 0.25})`;
        fx.beginPath(); fx.arc(e.x, e.y, e.r, 0, 7); fx.fill();
    });
    if (fwRunning) requestAnimationFrame(fwLoop);
}
function fwStart() { if (!fwRunning) { fwRunning = true; requestAnimationFrame(fwLoop); } }
function fwStop() { fwRunning = false; clearInterval(fwAuto); fwAuto = null; }
function auto() { if (!fwAuto) fwAuto = setInterval(() => launch(), 900); }
function barrage(n = 14) { for (let i = 0; i < n; i++) setTimeout(() => launch(), i * 160); }

fc.addEventListener("click", e => {
    const r = fc.getBoundingClientRect(); launch(e.clientX - r.left, e.clientX - r.left, e.clientY - r.top);
});
$("#relaunch").addEventListener("click", () => { barrage(18); Music.chime([523, 659, 784, 1047, 1319]); });

const nameEl = $("#finaleName");
[...CONFIG.name.toUpperCase()].forEach(ch => { const s = document.createElement("span"); s.textContent = ch === " " ? "\u00A0" : ch; nameEl.appendChild(s); });
nameEl.setAttribute("aria-label", CONFIG.name);

let finalePlayed = false;
async function playFinale() {
    finalePlayed = true;
    finale.classList.add("stage-1"); barrage(4);
    await sleep(1600); finale.classList.add("stage-2"); barrage(6);
    await sleep(1400);
    for (const s of $$("#finaleName span")) { s.classList.add("in"); await sleep(170); }
    finale.classList.add("stage-3");
    Music.chime([523, 659, 784, 1047, 1319]);
    barrage(16);
    await sleep(900);
    const w = $("#finaleWish");
    for (const ch of CONFIG.wish) { w.textContent += ch; await sleep(reduceMotion ? 0 : 45); }
    await sleep(600);
    finale.classList.add("stage-4");
    barrage(30); // spectacular ending
}
onVisible(finale, v => {
    if (v) { sizeFW(); fwStart(); auto(); if (!finalePlayed) playFinale(); }
    else fwStop();
});


/* =====================================
   CHAPTER 02 — PLANETS
===================================== */
(function () {
    const stage = $("#galaxyStage"), card = $("#planetMessage");
    if (!stage || !card) return;
    const title = $("#planetMessageTitle"), text = $("#planetMessageText"), count = $("#planetCount");
    const planets = $$(".planet"), seen = new Set(), total = planets.length;
    let done = false, doneT;
    const setCount = () => { count.textContent = seen.size + " / " + total + " WORLDS DISCOVERED"; };
    const pop = () => { card.classList.remove("is-updated"); void card.offsetWidth; card.classList.add("is-updated"); };
    const clearActive = () => planets.forEach(o => { o.classList.remove("active"); o.setAttribute("aria-pressed", "false"); });
    function spark(pl) {
        const sb = stage.getBoundingClientRect(), pb = pl.getBoundingClientRect();
        const x = pb.left + pb.width / 2 - sb.left, y = pb.top + pb.height / 2 - sb.top;
        const color = getComputedStyle(pl).getPropertyValue("--glow").trim() || "#ead5a4";
        for (let i = 0; i < 14; i++) {
            const s = document.createElement("span"), a = (Math.PI * 2 * i) / 14 + Math.random() * 0.4, d = 34 + Math.random() * 46;
            s.className = "spark"; s.style.left = x + "px"; s.style.top = y + "px";
            s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d + "px");
            s.style.setProperty("--spark", color);
            stage.appendChild(s); setTimeout(() => s.remove(), 1000);
        }
    }
    function complete() {
        done = true; clearActive();
        title.textContent = "Every world discovered ✦";
        text.textContent = "You explored the whole universe, and the brightest light at the centre was always you.";
        pop(); Music.chime([523, 659, 784, 1047, 1319]);
    }
    setCount();
    planets.forEach(pl => pl.addEventListener("click", () => {
        const m = CONFIG.planets[pl.dataset.planet]; if (!m) return;
        clearActive(); pl.classList.add("active"); pl.setAttribute("aria-pressed", "true");
        seen.add(pl.dataset.planet); setCount();
        title.textContent = m.title; text.textContent = m.text; pop();
        if (!reduceMotion) spark(pl);
        Music.chime([880, 1175]);
        clearTimeout(doneT);
        if (seen.size === total && !done) doneT = setTimeout(complete, 3500);
    }));
})();

/* =====================================
   EPILOGUE — THE "ONE OF ONE" ENVELOPE
===================================== */
(function () {
    const env = $("#finalEnvelope"), sealBtn = $("#finalSeal"), scene = $("#finalScene"), card = $("#finalLetter"), body = $("#finalBody");
    if (!env) return;
    CONFIG.epilogue.lines.forEach((t, i) => { const p = document.createElement("p"); p.textContent = t; if (i === 1) p.className = "emph"; body.appendChild(p); });
    $("#finalLabel").textContent = CONFIG.epilogue.label;
    $("#finalSign").textContent = CONFIG.epilogue.sign;
    let opened = false;
    sealBtn.addEventListener("click", async () => {
        if (opened) return; opened = true;
        sealBtn.classList.add("broken"); $("#finalHint").textContent = "";
        Music.chime([392, 523, 659]);
        await sleep(500); env.classList.add("open");
        await sleep(2200); scene.classList.add("done");
        await sleep(500); showCard(card);
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        await sleep(1300);
        await revealParagraphs(card, $$("p", body), 2200);
        $("#finalSign").classList.add("show");
        Music.chime([523, 659, 784, 1047, 1319]);
        await sleep(1200);
        const R = CONFIG.reply || {}, wrap = $("#replyWrap"), btn = $("#replyBtn"), alt = $("#replyAlt");
        const msg = encodeURIComponent(R.message || "");
        const phone = String(R.phone || "").replace(/\D/g, "");
        btn.textContent = R.label || "✦ REPLY TO ME";
        btn.href = "https://wa.me/" + phone + "?text=" + msg;
        if (R.email) { alt.href = "mailto:" + R.email + "?subject=" + encodeURIComponent("Thank you ✦") + "&body=" + msg; alt.hidden = false; }
        wrap.hidden = false;
        requestAnimationFrame(() => wrap.classList.add("show"));
    });
})();
