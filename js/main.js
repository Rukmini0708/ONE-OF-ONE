/* =====================================
   ONE OF ONE — CORE
   Loader · hero · progress · particles · reveal observers
===================================== */
(() => {
    "use strict";

    const root = document.documentElement;
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("js-ready");

    /* ---------- Loader (with a safety net) ---------- */
    const loader = document.getElementById("loader");
    let loaderHidden = false;
    const hideLoader = () => {
        if (loaderHidden) return;
        loaderHidden = true;
        loader.classList.add("hide");
    };
    window.addEventListener("load", () => setTimeout(hideLoader, 900));
    setTimeout(hideLoader, 4500);

    /* ---------- Cursor glow (mouse devices only) ---------- */
    const glow = document.querySelector(".cursor-glow");
    if (glow && matchMedia("(hover: hover)").matches) {
        window.addEventListener("pointermove", (e) => {
            glow.style.left = e.clientX + "px";
            glow.style.top = e.clientY + "px";
        }, { passive: true });
    }

    /* ---------- Enter the experience ---------- */
    const enterBtn = document.getElementById("enterButton");
    const portal = document.querySelector(".portal-container");
    const chapter2 = document.getElementById("chapter2");
    const enterMarkup = enterBtn.innerHTML;

    enterBtn.addEventListener("click", () => {
        if (enterBtn.disabled) return;
        enterBtn.disabled = true;
        enterBtn.textContent = "ENTERING YOUR UNIVERSE...";
        portal.classList.add("portal-enter");

        setTimeout(() => {
            chapter2.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
            /* restore the hero once we have left it, so scrolling back up still looks right */
            setTimeout(() => {
                portal.classList.remove("portal-enter");
                enterBtn.innerHTML = enterMarkup;
                enterBtn.disabled = false;
            }, 1400);
        }, 700);
    });

    /* ---------- Scroll progress + chapter counter ---------- */
    const bar = document.querySelector(".nav-progress");
    const num = document.querySelector(".chapter-number");
    const sections = [...document.querySelectorAll(".chapter, .epilogue")];
    const TOTAL = 7;
    let ticking = false;

    function updateProgress() {
        ticking = false;
        const max = root.scrollHeight - innerHeight;
        const pct = max > 0 ? (scrollY / max) * 100 : 0;
        bar.style.width = Math.min(100, Math.max(100 / TOTAL, pct)) + "%";

        let active = 0;
        sections.forEach((s, i) => {
            if (s.getBoundingClientRect().top <= innerHeight * 0.55) active = i;
        });
        num.textContent = String(Math.min(active + 1, TOTAL)).padStart(2, "0") + " / 0" + TOTAL;
    }
    window.addEventListener("scroll", () => {
        if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
    }, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();

    /* ---------- Particles ---------- */
    const canvas = document.getElementById("particles");
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, particles = [], rafId = 0, lastW = innerWidth;

    function size() {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        w = innerWidth; h = innerHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(initial) {
        return {
            x: Math.random() * w,
            y: initial ? Math.random() * h : h + 10,
            r: Math.random() * 1.6 + 0.4,
            vy: Math.random() * 0.5 + 0.15,
            vx: (Math.random() - 0.5) * 0.3,
            a: Math.random() * 0.65 + 0.15,
            p: Math.random() * 6.283,
            tw: Math.random() * 0.025 + 0.005
        };
    }
    function seed() {
        particles = Array.from({ length: innerWidth < 700 ? 45 : 90 }, () => make(true));
    }
    function draw() {
        ctx.clearRect(0, 0, w, h);
        for (const p of particles) {
            p.y -= p.vy; p.x += p.vx; p.p += p.tw;
            if (p.y < -10) Object.assign(p, make(false));
            if (p.x < -10 || p.x > w + 10) p.x = Math.random() * w;
            const o = p.a * (0.6 + Math.sin(p.p) * 0.4);
            ctx.fillStyle = "rgba(234,213,164," + (o * 0.18).toFixed(3) + ")";
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
            ctx.fillStyle = "rgba(234,213,164," + o.toFixed(3) + ")";
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        }
    }
    function frame() { draw(); rafId = requestAnimationFrame(frame); }

    size(); seed();
    if (reduceMotion) draw(); else rafId = requestAnimationFrame(frame);

    /* mobile browsers fire resize when the URL bar hides: only reseed on real width changes */
    window.addEventListener("resize", () => {
        size();
        if (innerWidth !== lastW) { lastW = innerWidth; seed(); if (reduceMotion) draw(); }
    });
    document.addEventListener("visibilitychange", () => {
        if (reduceMotion) return;
        if (document.hidden) { cancelAnimationFrame(rafId); rafId = 0; }
        else if (!rafId) rafId = requestAnimationFrame(frame);
    });

    /* ---------- Observers: pause chapter 2 off-screen, reveal headings ---------- */
    if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
            entries.forEach((e) => chapter2.classList.toggle("in-view", e.isIntersecting));
        }, { threshold: 0.12 }).observe(chapter2);

        const reveal = new IntersectionObserver((entries, obs) => {
            entries.forEach((e) => {
                if (e.isIntersecting) { e.target.classList.add("seen"); obs.unobserve(e.target); }
            });
        }, { threshold: 0.2 });
        document.querySelectorAll(".ch-heading").forEach((el) => {
            el.classList.add("reveal");
            reveal.observe(el);
        });
    } else {
        chapter2.classList.add("in-view");
    }
})();
