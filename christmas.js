/* ==========================================================================
   RGTT32 - Script Tema Natalizio DELUXE v7 (100% CSP-safe, zero stili inline)
   Fix v7:
   - Sostituzione {{XMAS_COUNTDOWN}} resa ancora piu' robusta (funziona anche con
     typing effect / characterData e se DOMContentLoaded e' gia' scattato).
   - Mantiene tutto il resto della v6 (neve 3D + cristalli + vento, slitta 4 renne
     ancorata in alto ogni 1-3 min, stella cadente, neve footer, cappello SVG su 32Bot).

   Come usarlo:
   - Copia questo file in rgtt32template/js/christmas.js
   - Aggiorna ?v=7 su christmas.js in rgtt32_footer_inclusion (oppure Ctrl + F5)
   ========================================================================== */
(function () {
    "use strict";

    const STORAGE_KEY_SNOW = "rgtt32_xmas_snow";
    const SVG_NS = "http://www.w3.org/2000/svg";

    function onReady(fn) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fn);
        } else {
            fn();
        }
    }

    function isChristmasSeason() {
        const params = new URLSearchParams(window.location.search);
        if (params.get("xmas") === "1") return true;
        if (params.get("xmas") === "0") return false;

        const now = new Date();
        const month = now.getMonth();
        const day = now.getDate();

        return month === 11 || (month === 0 && day <= 6);
    }

    /* Calcola in tempo reale la risposta testuale per {{XMAS_COUNTDOWN}} */
    function getChristmasCountdownMessage() {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        let targetYear = now.getFullYear();
        let christmas = new Date(targetYear, 11, 25);

        if (now.getMonth() === 11 && now.getDate() === 25) {
            return "<strong>Oggi \u00E8 Natale!</strong> \uD83C\uDF85\u2728 Tantissimi auguri di Buon Natale da tutto il 32\u00B0 Reggimento Trasmissioni!";
        }
        if (today > christmas) {
            targetYear += 1;
            christmas = new Date(targetYear, 11, 25);
        }

        const diffDays = Math.round((christmas - today) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
            return "<strong>Manca solo 1 giorno a Natale!</strong> Oggi \u00E8 la Vigilia: prepara il panettone e il caff\u00E8! \u2728";
        }
        return (
            "Mancano esattamente <strong>" +
            diffDays +
            " giorni</strong> a Natale! La slitta \u00E8 gi\u00E0 in fase di pre-allerta sui radar del 32\u00B0!"
        );
    }

    /* Sostituisce {{XMAS_COUNTDOWN}} nei messaggi di 32Bot (attivo tutto l'anno!) */
    function init32BotCountdownPlaceholder() {
        const chatBox = document.getElementById("chat-messages");
        if (!chatBox) return;

        let isUpdating = false;

        function replacePlaceholders() {
            if (isUpdating) return;
            if (!chatBox.textContent || chatBox.textContent.indexOf("{{XMAS_COUNTDOWN}}") === -1) {
                return;
            }
            isUpdating = true;
            try {
                const nodes = chatBox.querySelectorAll(".message, div, p, span");
                for (let i = 0; i < nodes.length; i++) {
                    const el = nodes[i];
                    if (
                        el.innerHTML &&
                        el.innerHTML.indexOf("{{XMAS_COUNTDOWN}}") !== -1 &&
                        el.querySelectorAll("div, p").length === 0
                    ) {
                        el.innerHTML = el.innerHTML.replace(
                            /\{\{XMAS_COUNTDOWN\}\}/g,
                            getChristmasCountdownMessage()
                        );
                    }
                }
            } finally {
                isUpdating = false;
            }
        }

        const observer = new MutationObserver(replacePlaceholders);
        observer.observe(chatBox, { childList: true, subtree: true, characterData: true });
        replacePlaceholders();
    }

    onReady(init32BotCountdownPlaceholder);

    if (!isChristmasSeason()) return;

    document.documentElement.classList.add("xmas-active");

    function createSvgEl(tag, attrs) {
        const el = document.createElementNS(SVG_NS, tag);
        Object.keys(attrs).forEach(function (key) {
            el.setAttribute(key, attrs[key]);
        });
        return el;
    }

    /* --- 1. CUMULO DI NEVE MORBIDO SUL FOOTER --- */
    function initFooterSnowcap() {
        const footer = document.querySelector(".custom-footer");
        if (!footer || footer.querySelector(".xmas-footer-snowcap")) return;

        const wrap = document.createElement("div");
        wrap.className = "xmas-footer-snowcap";
        wrap.setAttribute("aria-hidden", "true");

        const svg = createSvgEl("svg", {
            viewBox: "0 0 1440 28",
            preserveAspectRatio: "none"
        });

        const waveD =
            "M0,0 L1440,0 L1440,12 C1320,24 1200,4 1080,15 C960,26 840,6 720,16 C600,26 480,5 360,15 C240,25 120,6 0,14 Z";
        const trimD =
            "M1440,12 C1320,24 1200,4 1080,15 C960,26 840,6 720,16 C600,26 480,5 360,15 C240,25 120,6 0,14";

        svg.appendChild(createSvgEl("path", { class: "xmas-snowcap-fill", d: waveD }));
        svg.appendChild(createSvgEl("path", { class: "xmas-snowcap-trim", d: trimD }));

        wrap.appendChild(svg);
        footer.insertBefore(wrap, footer.firstChild);
    }

    /* --- 2. 32BOT SANTA EDITION (Cappello SVG curvo sagomato sul cerchio) --- */
    function apply32BotFestive() {
        const bubble = document.getElementById("chat-welcome-bubble");
        if (bubble) {
            bubble.textContent = "\uD83C\uDF84 Buone Feste! Hai domande? Sono qui per aiutarti!";
        }

        const toggle = document.getElementById("chat-widget-toggle");
        if (toggle && !toggle.querySelector(".xmas-santa-hat-svg")) {
            const hatSvg = createSvgEl("svg", {
                class: "xmas-santa-hat-svg",
                viewBox: "0 0 64 50",
                "aria-hidden": "true"
            });

            hatSvg.appendChild(
                createSvgEl("path", {
                    class: "xmas-hat-red",
                    d: "M12,35 C15,15 30,5 48,10 C55,12 58,20 56,33 C44,29 24,29 12,35 Z"
                })
            );
            hatSvg.appendChild(
                createSvgEl("path", {
                    class: "xmas-hat-shade",
                    d: "M12,35 C14,22 20,13 30,9 C21,11 12,17 9,26 C8,29 9,33 12,35 Z"
                })
            );
            hatSvg.appendChild(
                createSvgEl("path", {
                    class: "xmas-hat-fur",
                    d: "M7,38 C18,28 46,27 59,36 C61,38 60,43 56,43 C44,36 20,36 10,44 C6,45 4,40 7,38 Z"
                })
            );
            hatSvg.appendChild(
                createSvgEl("path", {
                    class: "xmas-hat-fur-shadow",
                    d: "M10,42 C21,35 44,35 56,42 C57,43 55,44 53,43 C42,37 21,37 12,44 C10,44 9,43 10,42 Z"
                })
            );
            hatSvg.appendChild(
                createSvgEl("circle", {
                    class: "xmas-hat-fur",
                    cx: "11",
                    cy: "21",
                    r: "6.2"
                })
            );

            toggle.appendChild(hatSvg);
        }
    }

    function initChristmas32Bot() {
        apply32BotFestive();
        window.setTimeout(apply32BotFestive, 1200);
    }

    /* --- 3. MESSAGGIO COUNTDOWN NATALE / CAPODANNO --- */
    function getHolidayBadgeText() {
        const now = new Date();
        const month = now.getMonth();
        const day = now.getDate();

        if (month === 11 && day < 25) {
            const diff = 25 - day;
            return diff === 1
                ? "\uD83C\uDF84 Vigilia di Natale!"
                : "\uD83C\uDF84 -" + diff + " gg a Natale";
        }
        if (month === 11 && (day === 25 || day === 26)) {
            return "\u2728 Buon Natale!";
        }
        if (month === 11 && day > 26) {
            return "\u2728 Buone Feste!";
        }
        return "\u2728 Buon Anno Nuovo!";
    }

    /* --- 4. CANVAS DELUXE: NEVE 3D + STELLA CADENTE + SLITTA ANCORATA IN ALTO (1-3 MIN) --- */
    function initDeluxeCanvas() {
        if (document.getElementById("xmas-snow-canvas")) return;

        const prefersReduced =
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        let savedPref = null;
        try {
            savedPref = window.localStorage.getItem(STORAGE_KEY_SNOW);
        } catch (e) {
            savedPref = null;
        }

        let isPaused = savedPref === "off" || (savedPref === null && prefersReduced);

        const canvas = document.createElement("canvas");
        canvas.id = "xmas-snow-canvas";
        canvas.setAttribute("aria-hidden", "true");
        document.body.appendChild(canvas);

        const bar = document.createElement("div");
        bar.id = "xmas-control-bar";

        const badge = document.createElement("span");
        badge.className = "xmas-countdown-badge";
        badge.textContent = getHolidayBadgeText();

        const sep = document.createElement("span");
        sep.className = "xmas-ctrl-sep";
        sep.setAttribute("aria-hidden", "true");

        const snowBtn = document.createElement("button");
        snowBtn.type = "button";
        snowBtn.className = "xmas-ctrl-btn";

        bar.appendChild(badge);
        bar.appendChild(sep);
        bar.appendChild(snowBtn);
        document.body.appendChild(bar);

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let width = 0;
        let height = 0;
        let flakes = [];
        let sparkles = [];
        let animId = null;

        let targetWind = 0;
        let currentWind = 0;

        let shootingStar = null;
        let nextStarTime = Date.now() + 7000;

        function randomSleighDelay() {
            return 60000 + Math.random() * 120000;
        }

        let sleigh = null;
        let nextSleighTime = Date.now() + 4000;

        function createFlakes() {
            const isMobile = width < 768;
            const total = isMobile ? 38 : 78;
            flakes = [];
            for (let i = 0; i < total; i++) {
                const rand = Math.random();
                const layer = rand < 0.5 ? 0 : rand < 0.88 ? 1 : 2;
                flakes.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    layer: layer,
                    r: layer === 0 ? 1 + Math.random() * 1.1 : layer === 1 ? 1.8 + Math.random() * 1.4 : 4.2 + Math.random() * 2.2,
                    speedY: layer === 0 ? 0.3 + Math.random() * 0.35 : layer === 1 ? 0.6 + Math.random() * 0.55 : 0.85 + Math.random() * 0.5,
                    drift: (Math.random() - 0.5) * 0.3,
                    phase: Math.random() * Math.PI * 2,
                    rot: Math.random() * Math.PI,
                    rotSpeed: (Math.random() - 0.5) * 0.015,
                    alpha: layer === 0 ? 0.22 + Math.random() * 0.25 : layer === 1 ? 0.42 + Math.random() * 0.35 : 0.5 + Math.random() * 0.3
                });
            }
        }

        function drawCrystal(x, y, radius, rotation, alpha) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rotation);
            ctx.strokeStyle = "rgba(255, 252, 242, " + alpha.toFixed(2) + ")";
            ctx.lineWidth = 1;
            for (let i = 0; i < 6; i++) {
                ctx.rotate(Math.PI / 3);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(0, -radius);
                ctx.moveTo(0, -radius * 0.55);
                ctx.lineTo(radius * 0.25, -radius * 0.78);
                ctx.moveTo(0, -radius * 0.55);
                ctx.lineTo(-radius * 0.25, -radius * 0.78);
                ctx.stroke();
            }
            ctx.restore();
        }

        function drawFourPointStar(x, y, size, alpha) {
            ctx.save();
            ctx.translate(x, y);
            ctx.fillStyle = "rgba(255, 234, 158, " + alpha.toFixed(2) + ")";
            ctx.beginPath();
            ctx.moveTo(0, -size);
            ctx.quadraticCurveTo(size * 0.2, -size * 0.2, size, 0);
            ctx.quadraticCurveTo(size * 0.2, size * 0.2, 0, size);
            ctx.quadraticCurveTo(-size * 0.2, size * 0.2, -size, 0);
            ctx.quadraticCurveTo(-size * 0.2, -size * 0.2, 0, -size);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        function spawnShootingStar() {
            shootingStar = {
                x: width * (0.15 + Math.random() * 0.65),
                y: 22 + Math.random() * (height * 0.2),
                vx: 6 + Math.random() * 4,
                vy: 1.8 + Math.random() * 1.5,
                len: 55 + Math.random() * 35,
                life: 1
            };
        }

        function spawnSleigh() {
            if (width < 600 || window.scrollY > 180) return false;
            sleigh = {
                x: -280,
                docY: 75 + Math.random() * 40,
                vx: 1.85,
                phase: 0
            };
            return true;
        }

        function drawReindeer(rx, ry, gallopPhase, isRudolph) {
            ctx.save();
            ctx.translate(rx, ry + Math.sin(gallopPhase) * 2.8);

            const frontLegAngle = Math.sin(gallopPhase) * 0.55;
            const backLegAngle = -Math.sin(gallopPhase + 0.5) * 0.55;

            ctx.fillStyle = "rgba(255, 232, 165, 0.94)";
            ctx.strokeStyle = "rgba(255, 232, 165, 0.96)";
            ctx.lineCap = "round";

            ctx.lineWidth = 2.1;
            ctx.beginPath();
            ctx.moveTo(-8, 3);
            ctx.lineTo(-13 + backLegAngle * 10, 12);
            ctx.lineTo(-16 + backLegAngle * 12, 16);
            ctx.moveTo(-5, 3);
            ctx.lineTo(-8 - backLegAngle * 8, 12);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(8, 2);
            ctx.lineTo(14 + frontLegAngle * 10, 10);
            ctx.lineTo(17 + frontLegAngle * 12, 14);
            ctx.moveTo(6, 3);
            ctx.lineTo(10 - frontLegAngle * 8, 11);
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(0, 0, 12, 5.2, -0.08, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(-11, -1);
            ctx.lineTo(-15, -4);
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(8, -2);
            ctx.quadraticCurveTo(13, -7, 15, -12);
            ctx.lineWidth = 4.2;
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(18, -13, 5.2, 3, 0.12, 0, Math.PI * 2);
            ctx.fill();

            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(15, -15);
            ctx.lineTo(13, -23);
            ctx.lineTo(17, -26);
            ctx.moveTo(14, -20);
            ctx.lineTo(10, -22);
            ctx.moveTo(17, -15);
            ctx.lineTo(18, -22);
            ctx.lineTo(22, -24);
            ctx.stroke();

            if (isRudolph) {
                ctx.save();
                ctx.shadowColor = "rgba(255, 50, 60, 1)";
                ctx.shadowBlur = 12;
                ctx.fillStyle = "#ff3b47";
                ctx.beginPath();
                ctx.arc(23.5, -12.5, 2.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            ctx.restore();
        }

        function drawDeluxeSleigh(s, scrollY) {
            const docBobY = s.docY + Math.sin(s.phase * 0.6) * 6;
            const screenY = docBobY - scrollY;

            if (screenY < -60) return;

            ctx.save();
            ctx.translate(s.x, screenY);
            ctx.shadowColor = "rgba(255, 215, 100, 0.65)";
            ctx.shadowBlur = 10;

            ctx.fillStyle = "rgba(255, 228, 150, 0.94)";
            ctx.strokeStyle = "rgba(255, 236, 175, 0.96)";

            ctx.lineWidth = 2.4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(-48, 16);
            ctx.lineTo(16, 16);
            ctx.quadraticCurveTo(30, 16, 33, 6);
            ctx.quadraticCurveTo(34, 1, 29, 2);
            ctx.stroke();

            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-34, 16);
            ctx.lineTo(-30, 7);
            ctx.moveTo(-10, 16);
            ctx.lineTo(-10, 8);
            ctx.moveTo(10, 16);
            ctx.lineTo(8, 8);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(-44, -8);
            ctx.quadraticCurveTo(-48, -14, -40, -14);
            ctx.quadraticCurveTo(-36, -6, -34, 6);
            ctx.lineTo(18, 8);
            ctx.quadraticCurveTo(25, 4, 24, -4);
            ctx.quadraticCurveTo(18, -2, 12, 1);
            ctx.lineTo(-14, 1);
            ctx.quadraticCurveTo(-24, -2, -30, -9);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.ellipse(-28, -9, 11, 9, -0.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(-20, -16, 7, 7);

            ctx.beginPath();
            ctx.ellipse(-7, -7, 8, 9, 0.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(-4, -18, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-9, -20);
            ctx.quadraticCurveTo(-15, -26, -21, -21);
            ctx.lineTo(-6, -18);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.arc(-22, -20.5, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(-2, -10);
            ctx.lineTo(9, -7);
            ctx.stroke();

            ctx.lineWidth = 1;
            ctx.strokeStyle = "rgba(255, 236, 175, 0.65)";
            ctx.beginPath();
            ctx.moveTo(9, -7);
            ctx.quadraticCurveTo(45, 2, 74, -4);
            ctx.quadraticCurveTo(115, 0, 148, -6);
            ctx.quadraticCurveTo(180, -2, 208, -10);
            ctx.stroke();

            drawReindeer(68, -2, s.phase * 1.4, false);
            drawReindeer(112, -5, s.phase * 1.4 + 0.9, false);
            drawReindeer(156, -4, s.phase * 1.4 + 1.8, false);
            drawReindeer(202, -8, s.phase * 1.4 + 2.6, true);

            ctx.restore();

            if (Math.random() < 0.85) {
                sparkles.push({
                    x: s.x - 46 + (Math.random() - 0.5) * 14,
                    docY: docBobY + 10 + (Math.random() - 0.5) * 14,
                    size: Math.random() < 0.35 ? 4 + Math.random() * 3.5 : 1.4 + Math.random() * 1.6,
                    isStar: Math.random() < 0.35,
                    alpha: 0.95,
                    vx: -0.35 - Math.random() * 0.4,
                    vy: 0.15 + Math.random() * 0.4
                });
            }
        }

        function resizeCanvas() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
            createFlakes();
        }

        function updateToggleUI() {
            document.documentElement.classList.toggle("xmas-snow-paused", isPaused);
            snowBtn.classList.toggle("is-off", isPaused);
            snowBtn.setAttribute("aria-pressed", String(!isPaused));
            snowBtn.setAttribute(
                "aria-label",
                isPaused ? "Attiva neve ed effetti natalizi" : "Metti in pausa neve ed effetti natalizi"
            );
            snowBtn.textContent = isPaused ? "\u2744 Neve OFF" : "\u2744 Neve ON";
        }

        function render() {
            if (isPaused || document.hidden) {
                animId = null;
                return;
            }

            const now = Date.now();
            const scrollY = window.scrollY || window.pageYOffset || 0;
            ctx.clearRect(0, 0, width, height);

            currentWind += (targetWind - currentWind) * 0.03;

            for (let i = 0; i < flakes.length; i++) {
                const f = flakes[i];
                const windFactor = f.layer === 0 ? 0.35 : f.layer === 1 ? 0.8 : 1.25;
                f.y += f.speedY;
                f.phase += 0.012;
                f.x += f.drift + Math.sin(f.phase) * 0.28 + currentWind * windFactor;
                f.rot += f.rotSpeed;

                if (f.y > height + 10) {
                    f.y = -10;
                    f.x = Math.random() * width;
                }
                if (f.x > width + 10) f.x = -10;
                if (f.x < -10) f.x = width + 10;

                if (f.layer === 2) {
                    drawCrystal(f.x, f.y, f.r, f.rot, f.alpha);
                } else {
                    ctx.beginPath();
                    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                    ctx.fillStyle = "rgba(255, 250, 240, " + f.alpha.toFixed(2) + ")";
                    ctx.fill();
                }
            }

            if (!shootingStar && now > nextStarTime) {
                spawnShootingStar();
                nextStarTime = now + 13000 + Math.random() * 10000;
            }
            if (shootingStar) {
                const st = shootingStar;
                st.x += st.vx;
                st.y += st.vy;
                st.life -= 0.025;

                if (st.life <= 0) {
                    shootingStar = null;
                } else {
                    const grad = ctx.createLinearGradient(
                        st.x,
                        st.y,
                        st.x - st.vx * (st.len / 8),
                        st.y - st.vy * (st.len / 8)
                    );
                    grad.addColorStop(0, "rgba(255, 236, 179, " + (st.life * 0.9).toFixed(2) + ")");
                    grad.addColorStop(1, "rgba(255, 236, 179, 0)");
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    ctx.moveTo(st.x, st.y);
                    ctx.lineTo(st.x - st.vx * (st.len / 8), st.y - st.vy * (st.len / 8));
                    ctx.stroke();
                }
            }

            if (!sleigh && now > nextSleighTime) {
                if (spawnSleigh()) {
                    nextSleighTime = now + randomSleighDelay();
                } else {
                    nextSleighTime = now + 15000;
                }
            }
            if (sleigh) {
                sleigh.x += sleigh.vx;
                sleigh.phase += 0.075;
                drawDeluxeSleigh(sleigh, scrollY);
                if (sleigh.x > width + 180) {
                    sleigh = null;
                }
            }

            for (let j = sparkles.length - 1; j >= 0; j--) {
                const sp = sparkles[j];
                sp.x += sp.vx;
                sp.docY += sp.vy;
                sp.alpha -= 0.018;
                const spScreenY = sp.docY - scrollY;
                if (sp.alpha <= 0) {
                    sparkles.splice(j, 1);
                } else if (spScreenY >= -20 && spScreenY <= height + 20) {
                    if (sp.isStar) {
                        drawFourPointStar(sp.x, spScreenY, sp.size, sp.alpha);
                    } else {
                        ctx.beginPath();
                        ctx.arc(sp.x, spScreenY, sp.size, 0, Math.PI * 2);
                        ctx.fillStyle = "rgba(255, 234, 158, " + sp.alpha.toFixed(2) + ")";
                        ctx.fill();
                    }
                }
            }

            animId = window.requestAnimationFrame(render);
        }

        function startLoop() {
            if (!isPaused && !document.hidden && animId === null) {
                animId = window.requestAnimationFrame(render);
            }
        }

        function stopLoop() {
            if (animId !== null) {
                window.cancelAnimationFrame(animId);
                animId = null;
            }
        }

        snowBtn.addEventListener("click", function () {
            isPaused = !isPaused;
            try {
                window.localStorage.setItem(STORAGE_KEY_SNOW, isPaused ? "off" : "on");
            } catch (e) {
                // ignore storage errors
            }
            updateToggleUI();
            if (isPaused) {
                stopLoop();
                ctx.clearRect(0, 0, width, height);
            } else {
                startLoop();
            }
        });

        window.addEventListener(
            "mousemove",
            function (e) {
                if (!width) return;
                targetWind = ((e.clientX / width) - 0.5) * 2.2;
            },
            { passive: true }
        );

        document.addEventListener("visibilitychange", function () {
            if (document.hidden) {
                stopLoop();
            } else {
                startLoop();
            }
        });

        let resizeTimer = null;
        window.addEventListener("resize", function () {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(resizeCanvas, 200);
        });

        resizeCanvas();
        updateToggleUI();
        startLoop();
    }

    onReady(function () {
        initFooterSnowcap();
        initChristmas32Bot();
        initDeluxeCanvas();
    });
})();
