/*
 * «Tangani ushla!» ustaxonasi — brauzer qismi.
 * Muharrir, o'yin oynasi, tekshiruv va server bilan aloqa.
 */
(function () {
"use strict";

const { BOSHLANGICH, BOSQICHLAR, SERVER_KODI } = window.USTAXONA;
const JAMI = BOSQICHLAR.length;
const $ = (s) => document.querySelector(s);

const holat = {
    talaba: null,
    daraja: 0,            // nechta bosqich bajarilgan
    korilayotgan: 1,      // ekrandagi bosqich
    kod: null,            // { html, css, js }
    tab: "html",
    ozgardi: false,
    sinovda: false,
    yordamOchilgan: {},   // { bosqich: nechta yordam ochilgan }
};

/* ============================================================ server */
async function api(amal, malumot) {
    const opts = { credentials: "same-origin" };
    if (malumot) {
        const fd = new FormData();
        Object.keys(malumot).forEach((k) => fd.append(k, malumot[k]));
        opts.method = "POST";
        opts.body = fd;
    }
    try {
        const r = await fetch("api.php?amal=" + amal, opts);
        return await r.json();
    } catch (e) {
        return { ok: false, xabar: "Server bilan aloqa yo'q. Internetni tekshiring." };
    }
}

/* ============================================================ saqlash */
function kalit() { return "ustaxona:v1:" + holat.talaba.id; }
function lokalSaqla() {
    try { localStorage.setItem(kalit(), JSON.stringify(holat.kod)); } catch (e) { /* xotira yopiq */ }
}
function lokalOqi() {
    try {
        const s = localStorage.getItem(kalit());
        const k = s ? JSON.parse(s) : null;
        return k && typeof k.html === "string" ? k : null;
    } catch (e) { return null; }
}
function belgi(nom, qiymat) {
    try {
        if (qiymat === undefined) return localStorage.getItem("ustaxona:" + nom);
        if (qiymat === null) localStorage.removeItem("ustaxona:" + nom);
        else localStorage.setItem("ustaxona:" + nom, qiymat);
    } catch (e) { return null; }
    return null;
}

/* ============================================================ yordamchi */
function ochiqBosqich() { return Math.min(holat.daraja + 1, JAMI); }
function tablar() {
    const n = ochiqBosqich();
    const t = ["html"];
    if (n >= 2) t.push("css");
    if (n >= 3) t.push("js");
    if (n >= 7) t.push("server");
    return t;
}
function jsQoshilsinmi() { return ochiqBosqich() >= 3; }
function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function el(teg, cls, html) {
    const e = document.createElement(teg);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
}
const kut = (ms) => new Promise((r) => setTimeout(r, ms));

/* ============================================================ o'yin hujjati */
const konsollar = {};            // freym nomi → yozuvlar
window.__konsol = function (freym, tur, matn) {
    (konsollar[freym] = konsollar[freym] || []).push({ tur, matn });
    if (freym === "oyin") konsolChiz();
};

function hujjat(kod, freym, sinov) {
    const prelude = `<script>
(function () {
    var P = window.parent, F = ${JSON.stringify(freym)};
    function yoz(tur, args) {
        try {
            var m = Array.prototype.map.call(args, function (a) {
                if (typeof a === "object" && a !== null) { try { return JSON.stringify(a); } catch (e) { return String(a); } }
                return String(a);
            }).join(" ");
            P.__konsol(F, tur, m);
        } catch (e) {}
    }
    ["log", "info", "warn", "error"].forEach(function (k) {
        var asl = console[k];
        console[k] = function () { yoz(k === "error" ? "xato" : k, arguments); asl.apply(console, arguments); };
    });
    window.addEventListener("error", function (e) {
        var q = e.filename && e.filename.indexOf("blob:") === 0 && e.lineno ? " (JS, " + e.lineno + "-qator)" : "";
        yoz("xato", [e.message + q]);
    });
    window.addEventListener("unhandledrejection", function (e) {
        yoz("xato", ["Promise xatosi: " + (e.reason && e.reason.message ? e.reason.message : e.reason)]);
    });
    ${sinov ? `
    window.alert = function (m) { yoz("log", ["alert: " + m]); };
    window.confirm = function () { return true; };
    window.prompt = function () { return null; };
    window.__sorovlar = [];
    var aslFetch = window.fetch;
    window.fetch = function (url, opts) {
        var u = String(url && url.url ? url.url : url);
        var s = { url: u, opts: opts || {}, javob: null, xato: null };
        window.__sorovlar.push(s);
        var u2 = /api\\.php/.test(u) ? u + (u.indexOf("?") >= 0 ? "&" : "?") + "sinov=1" : u;
        var p = aslFetch.call(window, u2, opts);
        p.then(function (r) { return r.clone().json(); })
         .then(function (d) { s.javob = d; })
         .catch(function (e) { s.xato = String(e); });
        return p;
    };` : ""}
})();
<\/script>`;
    let skript = "";
    if (jsQoshilsinmi()) {
        const url = URL.createObjectURL(new Blob([kod.js], { type: "text/javascript" }));
        setTimeout(() => URL.revokeObjectURL(url), 15000);
        skript = `<script src="${url}"><\/script>`;
    }
    return `<!DOCTYPE html><html lang="uz"><head><meta charset="utf-8"><base href="${esc(location.href)}">` +
        `<style>${kod.css}</style>${prelude}</head><body>${kod.html}${skript}</body></html>`;
}

function yukla(freym, html) {
    return new Promise((ok) => {
        freym.onload = () => ok();
        freym.srcdoc = html;
    });
}

/* ============================================================ ishga tushirish */
async function ishgaTushir() {
    muharrirdanOl();
    konsollar.oyin = [];
    konsolChiz();
    belgi("ishlayapti", "1");
    await yukla($("#oyin"), hujjat(holat.kod, "oyin", false));
    belgi("ishlayapti", null);
    holat.ozgardi = false;
    $("#ishga").classList.remove("ozgardi");
}

/* ============================================================ tekshiruv */
async function tekshir() {
    if (holat.sinovda) return;
    const n = holat.korilayotgan;
    if (n > ochiqBosqich()) return;
    const b = BOSQICHLAR[n - 1];
    muharrirdanOl();
    holat.sinovda = true;
    const tugma = $("#tekshir");
    tugma.disabled = true;
    tugma.textContent = b.sekin ? "Tekshirilmoqda… (≈6 s)" : "Tekshirilmoqda…";
    oyinTab("tekshiruv");
    $("#natijalar").innerHTML = `<p class="kutish">Kodingiz alohida oynada sinab ko'rilmoqda…</p>`;

    const natijalar = [];
    const freym = el("iframe", "sinov-freym");
    freym.setAttribute("sandbox", "allow-scripts allow-same-origin");
    document.body.appendChild(freym);
    const nom = "sinov" + Date.now();
    konsollar[nom] = [];
    const html = hujjat(holat.kod, nom, true);

    const t = {
        doc: null, win: null,
        async yangi() {
            konsollar[nom] = [];
            await yukla(freym, html);
            await kut(60);
            t.doc = freym.contentDocument;
            t.win = freym.contentWindow;
        },
        el: (id) => t.doc.getElementById(id),
        css: (e) => t.win.getComputedStyle(e),
        bos: (e) => { if (e) e.click(); },
        kut,
        ev(kod) {
            try { return t.win.eval(kod); } catch (e) { t.evXato = e.message; return undefined; }
        },
        sorovlar: () => (t.win.__sorovlar ? Array.prototype.slice.call(t.win.__sorovlar) : []),
        xatolar: () => (konsollar[nom] || []).filter((k) => k.tur === "xato").map((k) => k.matn),
        tanaQiymati(tana, nomi) {
            if (!tana) return null;
            if (typeof tana.get === "function") {
                const q = tana.get(nomi);
                return q === null || q === undefined ? null : String(q);
            }
            if (typeof tana === "string") {
                try { const j = JSON.parse(tana); if (j && j[nomi] !== undefined) return String(j[nomi]); } catch (e) { /* JSON emas */ }
                const q = new URLSearchParams(tana).get(nomi);
                return q === null ? null : q;
            }
            return null;
        },
        ok(shart, yaxshi, yomon) {
            natijalar.push({ ok: !!shart, matn: shart ? yaxshi : yomon });
            return !!shart;
        },
    };

    try {
        await t.yangi();
        if (n >= 3 && t.xatolar().length) {
            t.ok(false, "", "JavaScript da xato: " + t.xatolar()[0] + ". Konsol tabida batafsil.");
        } else {
            await b.tekshir(t);
        }
    } catch (e) {
        natijalar.push({ ok: false, matn: "Tekshiruv paytida xato: " + e.message });
    }
    const yangiXatolar = t.xatolar();
    freym.remove();
    delete konsollar[nom];

    const otdi = natijalar.length > 0 && natijalar.every((r) => r.ok);
    natijalarChiz(natijalar, otdi, yangiXatolar);
    tugma.disabled = false;
    tugma.textContent = "✓ Tekshirish";
    holat.sinovda = false;

    if (otdi) {
        const d = await api("daraja", { daraja: n, html: holat.kod.html, css: holat.kod.css, js: holat.kod.js });
        if (d.ok) {
            const avval = holat.daraja;
            holat.daraja = d.daraja;
            barchasiniChiz();
            if (d.daraja > avval) muvaffaqiyat(n);
        } else {
            $("#natijalar").insertAdjacentHTML("beforeend", `<p class="ogoh">Natija serverga saqlanmadi: ${esc(d.xabar || "")}</p>`);
        }
    }
}

function natijalarChiz(natijalar, otdi, xatolar) {
    const n = holat.korilayotgan;
    const q = el("div");
    q.appendChild(el("h3", "", `${n}-bosqich tekshiruvi`));
    const ul = el("ul", "royxat");
    natijalar.forEach((r) => {
        const li = el("li", r.ok ? "ha" : "yoq");
        li.textContent = (r.ok ? "✓ " : "✗ ") + r.matn;
        ul.appendChild(li);
    });
    q.appendChild(ul);
    const xulosa = el("div", otdi ? "xulosa ha" : "xulosa yoq");
    xulosa.textContent = otdi ? "Barcha shartlar bajarildi!"
        : "Qizil qatorni o'qing, kodni tuzating va yana tekshiring. Qiynalsangiz — chapdagi «Yordam» tugmasi.";
    q.appendChild(xulosa);
    if (xatolar.length && otdi) {
        q.appendChild(el("p", "ogoh", "Eslatma: sinov paytida konsolga xato chiqdi — " + esc(xatolar[0])));
    }
    const joy = $("#natijalar");
    joy.innerHTML = "";
    joy.appendChild(q);
}

/* ============================================================ muharrir */
function muharrirdanOl() {
    if (holat.tab !== "server") holat.kod[holat.tab] = $("#muharrir").value;
}
function tabOch(tab) {
    muharrirdanOl();
    holat.tab = tab;
    const m = $("#muharrir");
    if (tab === "server") {
        m.value = SERVER_KODI;
        m.readOnly = true;
    } else {
        m.value = holat.kod[tab];
        m.readOnly = false;
    }
    m.scrollTop = 0;
    qatorlarChiz();
    document.querySelectorAll(".kod-tablar button").forEach((b) => b.classList.toggle("faol", b.dataset.tab === tab));
    $("#server-izoh").hidden = tab !== "server";
    $("#tiklash").hidden = tab === "server";
}
function qatorlarChiz() {
    const m = $("#muharrir");
    const n = m.value.split("\n").length;
    let s = "";
    for (let i = 1; i <= n; i++) s += i + "\n";
    $("#qatorlar").textContent = s;
    $("#qatorlar").scrollTop = m.scrollTop;
}
let saqlashTaymeri = null;
function ozgarishBor() {
    if (holat.tab === "server") return;
    holat.kod[holat.tab] = $("#muharrir").value;
    holat.ozgardi = true;
    $("#ishga").classList.add("ozgardi");
    qatorlarChiz();
    clearTimeout(saqlashTaymeri);
    saqlashTaymeri = setTimeout(lokalSaqla, 400);
}
function muharrirSozla() {
    const m = $("#muharrir");
    m.addEventListener("input", ozgarishBor);
    m.addEventListener("scroll", () => { $("#qatorlar").scrollTop = m.scrollTop; });
    m.addEventListener("keydown", (e) => {
        if (e.ctrlKey || e.metaKey || m.readOnly) return;   // Ctrl+Enter / Ctrl+S — umumiy tutqichda
        if (e.key === "Tab") {
            e.preventDefault();
            qoy("    ");
        } else if (e.key === "Enter") {
            const oldin = m.value.slice(0, m.selectionStart);
            const qator = oldin.slice(oldin.lastIndexOf("\n") + 1);
            let chekinish = (qator.match(/^\s*/) || [""])[0];
            if (/[{([]\s*$/.test(qator)) chekinish += "    ";
            e.preventDefault();
            qoy("\n" + chekinish);
        }
    });
    function qoy(matn) {
        const b = m.selectionStart, o = m.selectionEnd;
        m.setRangeText(matn, b, o, "end");
        ozgarishBor();
    }
}

/* ============================================================ chizish */
function barchasiniChiz() {
    qadamlarChiz();
    bosqichChiz();
    tablarChiz();
    tayyorChiz();
}

function qadamlarChiz() {
    const q = $("#qadamlar");
    q.innerHTML = "";
    BOSQICHLAR.forEach((b, i) => {
        const n = i + 1;
        const tugma = el("button", "qadam");
        tugma.textContent = b.bonus ? "★" : String(n);
        tugma.title = `${n}. ${b.nom}`;
        if (n <= holat.daraja) tugma.classList.add("bajarildi");
        else if (n === ochiqBosqich()) tugma.classList.add("joriy");
        else { tugma.classList.add("yopiq"); tugma.disabled = true; }
        if (n === holat.korilayotgan) tugma.classList.add("tanlangan");
        tugma.addEventListener("click", () => { holat.korilayotgan = n; barchasiniChiz(); });
        q.appendChild(tugma);
    });
    $("#talaba").textContent = `${holat.talaba.ism} · ${holat.talaba.guruh}`;
}

function bosqichChiz() {
    const n = holat.korilayotgan, b = BOSQICHLAR[n - 1];
    const k = $("#bosqich");
    const bajarildi = n <= holat.daraja;
    k.innerHTML = `
        <div class="b-bosh">
            <span class="b-raqam${bajarildi ? " ok" : ""}">${bajarildi ? "✓" : (b.bonus ? "★" : n)}</span>
            <div><div class="b-mavzu">${n}-BOSQICH · ${esc(b.mavzu)}</div><h2>${esc(b.nom)}</h2></div>
        </div>
        <div class="b-vazifa">${b.vazifa}</div>
        <div class="b-yordam"></div>
        ${bajarildi ? `<div class="b-nega"><b>Nega shunday?</b> ${b.nega}</div>` : ""}`;
    const y = k.querySelector(".b-yordam");
    const ochilgan = holat.yordamOchilgan[n] || 0;
    b.yordam.forEach((yo, i) => {
        if (i < ochilgan) {
            const blok = el("div", "yordam-blok");
            blok.appendChild(el("div", "yordam-sarlavha", `Yordam ${i + 1}`));
            const p = el("p");
            p.textContent = yo.matn;
            blok.appendChild(p);
            if (yo.kod) {
                const pre = el("pre");
                pre.textContent = yo.kod;
                blok.appendChild(pre);
            }
            y.appendChild(blok);
        }
    });
    if (ochilgan < b.yordam.length) {
        const tugma = el("button", "yordam-tugma", `💡 Yordam ${ochilgan + 1}`);
        tugma.addEventListener("click", () => {
            holat.yordamOchilgan[n] = ochilgan + 1;
            bosqichChiz();
        });
        y.appendChild(tugma);
    }
    $("#tekshir").disabled = n > ochiqBosqich() || holat.sinovda;
}

function tablarChiz() {
    const t = tablar();
    const q = $(".kod-tablar");
    q.innerHTML = "";
    const nomlar = { html: "HTML", css: "CSS", js: "JS", server: "Server" };
    t.forEach((tab) => {
        const b = el("button", tab === holat.tab ? "faol" : "", nomlar[tab]);
        b.dataset.tab = tab;
        b.addEventListener("click", () => tabOch(tab));
        q.appendChild(b);
    });
    if (t.indexOf(holat.tab) < 0) tabOch(t[t.length - 1]);
}

function tayyorChiz() {
    $("#tayyor").hidden = holat.daraja < 7;
}

function konsolChiz() {
    const yozuvlar = konsollar.oyin || [];
    const q = $("#konsol-royxat");
    q.innerHTML = "";
    if (!yozuvlar.length) {
        q.appendChild(el("p", "kutish", "Konsol bo'sh. console.log(...) natijalari va JS xatolari shu yerda chiqadi."));
    }
    yozuvlar.forEach((y) => {
        const d = el("div", "k-" + y.tur);
        d.textContent = (y.tur === "xato" ? "✗ " : "› ") + y.matn;
        q.appendChild(d);
    });
    const xatolar = yozuvlar.filter((y) => y.tur === "xato").length;
    const nishon = $("#konsol-son");
    nishon.textContent = xatolar;
    nishon.hidden = xatolar === 0;
}

function oyinTab(nom) {
    document.querySelectorAll(".oyin-tablar button").forEach((b) => b.classList.toggle("faol", b.dataset.oyna === nom));
    document.querySelectorAll(".oyna").forEach((o) => { o.hidden = o.id !== "oyna-" + nom; });
    if (nom === "reyting") reytingYukla();
}

async function reytingYukla() {
    const q = $("#reyting-joy");
    q.innerHTML = `<p class="kutish">Yuklanmoqda…</p>`;
    const d = await api("reyting");
    if (!d.ok) { q.innerHTML = `<p class="ogoh">${esc(d.xabar || "Xato")}</p>`; return; }
    if (!d.royxat.length) {
        q.innerHTML = `<p class="kutish">Hali natija yo'q. 7-bosqichdan keyin o'ynagan har bir o'yin shu yerga tushadi.</p>`;
        return;
    }
    let s = `<table class="reyting"><tr><th>#</th><th>Ism</th><th>Guruh</th><th>Ochko</th><th>O'yinlar</th></tr>`;
    d.royxat.forEach((r, i) => {
        const men = r.ism === holat.talaba.ism && r.guruh === holat.talaba.guruh;
        s += `<tr class="${men ? "men" : ""}"><td>${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</td><td>${esc(r.ism)}</td>` +
             `<td>${esc(r.guruh)}</td><td><b>${r.ochko}</b></td><td>${r.oyinlar}</td></tr>`;
    });
    q.innerHTML = s + "</table>";
}

/* ============================================================ oynalar */
function modal(html, tugmalar) {
    const fon = el("div", "modal-fon");
    const oyna = el("div", "modal", html);
    const qator = el("div", "modal-tugmalar");
    tugmalar.forEach(([matn, cls, fn]) => {
        const b = el("button", cls, matn);
        b.addEventListener("click", () => { fon.remove(); if (fn) fn(); });
        qator.appendChild(b);
    });
    oyna.appendChild(qator);
    fon.appendChild(oyna);
    document.body.appendChild(fon);
    const birinchi = qator.querySelector("button");
    if (birinchi) birinchi.focus();
}

function muvaffaqiyat(n) {
    const b = BOSQICHLAR[n - 1];
    const keyingi = n < JAMI ? n + 1 : null;
    let html = `<div class="modal-belgi">✓</div><h2>${n}-bosqich bajarildi!</h2><p class="nega"><b>Nega shunday?</b> ${b.nega}</p>`;
    const tugmalar = [];
    if (n === 7) {
        html += `<p class="tayyor-matn">🎮 O'yin tayyor! «O'yin» tabida o'ynang — har bir natija reytingga tushadi. Xohlasangiz, bonus bosqichni ham bajaring.</p>`;
        tugmalar.push(["🎮 O'ynash", "asosiy", () => { holat.korilayotgan = 8; barchasiniChiz(); ishgaTushir(); oyinTab("oyin"); }]);
        tugmalar.push(["★ Bonus bosqich", "", () => { holat.korilayotgan = 8; barchasiniChiz(); ishgaTushir(); }]);
    } else if (keyingi) {
        tugmalar.push(["Keyingi bosqich →", "asosiy", () => { holat.korilayotgan = keyingi; barchasiniChiz(); ishgaTushir(); oyinTab("oyin"); }]);
    } else {
        html += `<p class="tayyor-matn">🏆 Barcha bosqichlar bajarildi! Endi o'ynang va reytingda birinchi o'ringa chiqing.</p>`;
        tugmalar.push(["🎮 O'ynash", "asosiy", () => { ishgaTushir(); oyinTab("oyin"); }]);
    }
    modal(html, tugmalar);
}

function tanishuv() {
    modal(`<h2>Qanday ishlaymiz?</h2>
        <ol class="tanishuv">
            <li><b>Chapda — vazifa.</b> O'qing va kodni pastdagi muharrirga yozing.</li>
            <li><b>▶ Ishga tushirish</b> (Ctrl+Enter) — natija o'ngdagi «O'yin» tabida ko'rinadi.</li>
            <li><b>✓ Tekshirish</b> — dastur kodingizni sinaydi va nimasi yetishmasligini aytadi.</li>
            <li>Qiynalsangiz — <b>💡 Yordam</b> tugmalari. Kod avtomatik saqlanadi.</li>
        </ol>
        <p>8 bosqichdan so'ng sizda haqiqiy o'yin bo'ladi, natijalaringiz esa umumiy reytingga tushadi.</p>`,
        [["Boshladik!", "asosiy", () => belgi("tanishuv", "1")]]);
}

function kirishOyna(kodKerak) {
    const fon = el("div", "modal-fon");
    fon.innerHTML = `
        <form class="modal kirish" autocomplete="off">
            <div class="modal-belgi tanga-belgi"></div>
            <h2>Tangani ushla!</h2>
            <p>Web o'yin ustaxonasi: HTML, CSS va JavaScript bilan o'z o'yiningizni yasang.</p>
            <label>Ism va familiya<input name="ism" required maxlength="60" placeholder="Masalan: Karimov Alisher"></label>
            <label>Guruh<input name="guruh" required maxlength="20" placeholder="Masalan: PM-21"></label>
            ${kodKerak ? `<label>Dars kodi<input name="kod" required maxlength="40" placeholder="O'qituvchidan so'rang"></label>` : ""}
            <p class="xato-matn" hidden></p>
            <div class="modal-tugmalar"><button class="asosiy" type="submit">Kirish</button></div>
        </form>`;
    document.body.appendChild(fon);
    const f = fon.querySelector("form");
    f.querySelector("input").focus();
    f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const d = await api("kirish", {
            ism: f.ism.value, guruh: f.guruh.value, kod: f.kod ? f.kod.value : "",
        });
        if (!d.ok) {
            const x = f.querySelector(".xato-matn");
            x.textContent = d.xabar || "Xato";
            x.hidden = false;
            return;
        }
        fon.remove();
        kirdi(d);
    });
}

/* ============================================================ boshlanish */
function kirdi(h) {
    holat.talaba = h;
    holat.daraja = h.daraja;
    holat.kod = lokalOqi() || h.kod || Object.assign({}, BOSHLANGICH);
    ["html", "css", "js"].forEach((k) => { if (typeof holat.kod[k] !== "string") holat.kod[k] = BOSHLANGICH[k]; });
    holat.korilayotgan = ochiqBosqich();
    holat.tab = "html";
    $("#muharrir").value = holat.kod.html;
    barchasiniChiz();
    tabOch(tablar()[tablar().length - 1] === "server" ? "js" : tablar()[tablar().length - 1]);
    if (belgi("ishlayapti") === "1") {
        belgi("ishlayapti", null);
        $("#natijalar").innerHTML = `<p class="ogoh">Oldingi safar kod sahifani qotirib qo'ygan bo'lishi mumkin (masalan, cheksiz takrorlash).
            Kodni tekshiring, keyin ▶ Ishga tushirish ni bosing.</p>`;
        oyinTab("tekshiruv");
    } else {
        ishgaTushir();
    }
    if (!belgi("tanishuv")) tanishuv();
}

async function boshla() {
    muharrirSozla();
    $("#ishga").addEventListener("click", () => { ishgaTushir(); oyinTab("oyin"); });
    $("#tekshir").addEventListener("click", tekshir);
    $("#tiklash").addEventListener("click", () => {
        if (holat.tab === "server") return;
        const nom = holat.tab.toUpperCase();
        modal(`<h2>${nom} kodini tiklash?</h2><p>${nom} tabidagi barcha o'zgarishlaringiz o'chadi va boshlang'ich kod qaytadi.
            Bajarilgan bosqichlar hisobi saqlanib qoladi.</p>`, [
            ["Bekor qilish", "asosiy"],
            ["Tiklash", "xavfli", () => {
                holat.kod[holat.tab] = BOSHLANGICH[holat.tab];
                $("#muharrir").value = holat.kod[holat.tab];
                qatorlarChiz();
                lokalSaqla();
                ishgaTushir();
            }],
        ]);
    });
    document.querySelectorAll(".oyin-tablar button").forEach((b) => b.addEventListener("click", () => oyinTab(b.dataset.oyna)));
    $("#reyting-yangila").addEventListener("click", reytingYukla);
    $("#chiqish").addEventListener("click", async () => {
        await api("chiqish", {});
        location.reload();
    });
    $("#oynash").addEventListener("click", () => { ishgaTushir(); oyinTab("oyin"); });
    document.addEventListener("keydown", (e) => {
        if (!(e.ctrlKey || e.metaKey) || !holat.talaba || document.querySelector(".modal-fon")) return;
        if (e.key === "Enter" || e.key === "s" || e.key === "S") {
            e.preventDefault();
            ishgaTushir();
            oyinTab("oyin");
        }
    });

    const h = await api("holat");
    if (h.ok) kirdi(h);
    else kirishOyna(h.kod_kerak);
}

boshla();
})();
