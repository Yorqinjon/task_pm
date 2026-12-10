/*
 * «Tangani ushla!» — bosqichlar: vazifa, yordam, tekshiruv.
 * Har bir bosqich o'yinga bitta yangi narsa qo'shadi:
 *   1 HTML  →  2 CSS  →  3–6 JavaScript  →  7 fetch + PHP  →  8 bonus
 */
(function () {
"use strict";

/* ---------------------------------------------------------------- boshlang'ich kod */
const BOSHLANGICH = {
html: `<h1>Tangani ushla!</h1>

<!-- 1-BOSQICH (a): panel — ochko, vaqt va Boshlash tugmasi.
     Kerakli id lar: ochko (boshida 0), vaqt (boshida 30), start (tugma) -->


<!-- 1-BOSQICH (b): o'yin maydoni id="maydon"
     va uning ICHIDA tanga id="tanga" -->


<p id="xabar">Boshlash tugmasini bosing</p>
`,

css: `/* Tayyor bezaklar — o'zgartirish shart emas */
body {
    font-family: "Segoe UI", Arial, sans-serif;
    background: #eef2f7;
    color: #18222f;
    text-align: center;
    margin: 0;
    padding: 10px;
}
h1 {
    margin: 4px 0 10px;
    font-size: 28px;
}
#panel {
    display: flex;
    gap: 24px;
    justify-content: center;
    align-items: center;
    font-size: 20px;
    margin-bottom: 10px;
}
#start {
    padding: 8px 22px;
    font-size: 18px;
    border: 0;
    border-radius: 8px;
    background: #e8553a;
    color: white;
    cursor: pointer;
}
#xabar {
    font-size: 18px;
}

/* 2-BOSQICH: o'yin maydoni
   kerak: position: relative; kengligi 600px; balandligi 400px; fon rangi */
#maydon {
    margin: 0 auto;

}

/* 2-BOSQICH: tanga
   kerak: position: absolute; o'lchami 50x50 px; dumaloq; oltin rang */
#tanga {
    cursor: pointer;

}
`,

js: `// ===== O'yin holati =====
let ochko = 0;          // to'plangan ochko
let vaqt = 30;          // qolgan soniyalar
let oyinda = false;     // o'yin ketyaptimi?
let taymer = null;      // setInterval raqami

// ===== Sahifadagi elementlar =====
const ochkoEl = document.getElementById("ochko");
const vaqtEl  = document.getElementById("vaqt");
const maydon  = document.getElementById("maydon");
const tanga   = document.getElementById("tanga");
const xabar   = document.getElementById("xabar");
const start   = document.getElementById("start");

// 3-BOSQICH: ochko va vaqtni ekranga chiqarish
function yangila() {
    // ochkoEl va vaqtEl ning textContent iga qiymat bering

}

// 3-BOSQICH: o'yinni boshlash
function boshlash() {
    // ochko = 0, vaqt = 30, oyinda = true; ekranni yangilang; xabar matnini o'zgartiring

}
start.addEventListener("click", boshlash);

// 4-BOSQICH: tanga bosilganda
tanga.addEventListener("click", function () {
    // o'yin ketmayotgan bo'lsa — hech narsa qilmang
    // aks holda: ochko 1 ga oshsin va ekran yangilansin

});

// 5-BOSQICH: tangani tasodifiy joyga ko'chirish
function kochir() {

}

// 6-BOSQICH: har soniyada chaqiriladi
function sekund() {

}

// 6-BOSQICH: o'yin tugashi
function tugat() {

}

// 7-BOSQICH: natijani serverga yuborish
function yuborish() {

}
`
};

/* ---------------------------------------------------------------- yordamchilar */
function fonBor(cs) {
    const c = cs.backgroundColor;
    const rang = c && c !== "transparent" && c !== "rgba(0, 0, 0, 0)";
    return rang || (cs.backgroundImage && cs.backgroundImage !== "none");
}
function matn(el) {
    return el ? el.textContent.trim() : "";
}
function joyi(tg) {
    return tg.offsetLeft + "," + tg.offsetTop;
}

/* ---------------------------------------------------------------- bosqichlar */
const BOSQICHLAR = [

/* ===================================================== 1 */
{
    nom: "O'yin sahnasi",
    mavzu: "HTML",
    vazifa: `
<p>HTML tabida o'yinning «sahnasini» quring — izohlarda ko'rsatilgan bo'sh joylarga:</p>
<ul>
  <li><b>panel</b>: ochko (boshida <code>0</code>), vaqt (boshida <code>30</code>) va <b>Boshlash</b> tugmasi;</li>
  <li><b>o'yin maydoni</b> va uning <b>ichida</b> tanga.</li>
</ul>
<p>Elementlarga aynan shu <code>id</code> larni bering: <code>ochko</code>, <code>vaqt</code>, <code>start</code>, <code>maydon</code>, <code>tanga</code>.
JavaScript ularni keyin shu nomlar bilan topadi.</p>`,
    yordam: [
        { matn: "Son uchun qisqa teg yetarli: <b id=\"ochko\">0</b>. Tugma — <button>. Tanga maydonning ichida bo'lishi uchun uning tegi maydon tegining ochilishi va yopilishi orasida turadi." },
        { matn: "Bo'sh joylarni to'ldiring:", kod:
`<div id="panel">
    <span>Ochko: <b id="ochko">0</b></span>
    <span>Vaqt: <b id="____">30</b></span>
    <button id="____">Boshlash</button>
</div>

<div id="maydon">
    <div id="____"></div>
</div>` }
    ],
    nega: `<code>id</code> — elementning «pasporti»: sahifada yagona bo'ladi va JavaScript uni
<code>document.getElementById("ochko")</code> bilan topadi. Tanga maydonning ichida turibdi — keyingi bosqichlarda u aynan shu maydon chegarasida harakatlanadi.`,
    async tekshir(t) {
        const och = t.el("ochko"), vq = t.el("vaqt"), st = t.el("start"), my = t.el("maydon"), tg = t.el("tanga");
        if (t.ok(och, `id="ochko" topildi`, `id="ochko" li element yo'q. Panelga qo'shing: <b id="ochko">0</b>`)) {
            t.ok(matn(och) === "0", `ochko boshida 0`, `ochko elementining ichida 0 yozilsin (hozir: "${matn(och)}")`);
        }
        if (t.ok(vq, `id="vaqt" topildi`, `id="vaqt" li element yo'q`)) {
            t.ok(matn(vq) === "30", `vaqt boshida 30`, `vaqt elementining ichida 30 yozilsin (hozir: "${matn(vq)}")`);
        }
        if (t.ok(st, `id="start" topildi`, `id="start" li tugma yo'q`)) {
            t.ok(st.tagName === "BUTTON", `start — tugma`, `id="start" — <${st.tagName.toLowerCase()}>, lekin <button> bo'lishi kerak`);
            t.ok(/boshla/i.test(st.textContent), `tugmada «Boshlash» yozuvi bor`, `tugma ichiga Boshlash deb yozing`);
        }
        t.ok(my, `id="maydon" topildi`, `id="maydon" li element yo'q`);
        t.ok(tg, `id="tanga" topildi`, `id="tanga" li element yo'q`);
        if (my && tg) {
            t.ok(my.contains(tg) && my !== tg, `tanga maydonning ichida`,
                `tanga maydonning ICHIDA bo'lishi kerak: <div id="maydon"> <div id="tanga"></div> </div>`);
        }
        t.ok(t.el("xabar"), `xabar joyida`, `id="xabar" li paragraf o'chib ketgan — uni qaytaring`);
    }
},

/* ===================================================== 2 */
{
    nom: "Bezak",
    mavzu: "CSS",
    vazifa: `
<p>CSS tabi ochildi. Pastdagi ikki bo'sh blokni to'ldiring:</p>
<ul>
  <li><code>#maydon</code>: <code>position: relative</code>; kengligi <b>600px</b>, balandligi <b>400px</b>; fon rangi (masalan <code>#1d3557</code>).</li>
  <li><code>#tanga</code>: <code>position: absolute</code>; o'lchami <b>50×50 px</b>; dumaloq; oltin rang (<code>gold</code>).</li>
</ul>
<p>«O'yin» tabida darhol ko'rasiz: rangli maydon va uning burchagida sariq tanga.</p>`,
    yordam: [
        { matn: "relative + absolute juftligi: absolute element o'zining eng yaqin relative «ota»siga nisbatan joylashadi — shunda tanga maydon ichida erkin yura oladi. Dumaloq qilish: border-radius: 50%." },
        { matn: "Bo'sh joylarni to'ldiring:", kod:
`#maydon {
    margin: 0 auto;
    position: relative;
    width: 600px;
    height: _____;
    background: #1d3557;
}

#tanga {
    cursor: pointer;
    position: ________;
    width: 50px;
    height: 50px;
    border-radius: ___;
    background: gold;
}` }
    ],
    nega: `Keyingi bosqichlarda JavaScript tanganing <code>left</code> va <code>top</code> qiymatlarini o'zgartiradi.
Ular <code>absolute</code> element uchun ishlaydi va hisob <code>relative</code> maydonning chap-yuqori burchagidan boshlanadi.`,
    async tekshir(t) {
        const my = t.el("maydon"), tg = t.el("tanga");
        if (!t.ok(my && tg, `maydon va tanga joyida`, `1-bosqichdagi maydon yoki tanga topilmadi — HTML ni tekshiring`)) return;
        const cm = t.css(my), ct = t.css(tg);
        t.ok(cm.position === "relative", `maydon: position relative`, `maydon uchun position: relative yozing (hozir: ${cm.position})`);
        const w = my.clientWidth, h = my.clientHeight;
        t.ok(w >= 500 && w <= 700 && h >= 300 && h <= 500, `maydon o'lchami ${w}×${h}`,
            `maydon 600×400 px bo'lsin (hozir: ${w}×${h})`);
        t.ok(fonBor(cm), `maydonning fon rangi bor`, `maydonga background bering, masalan: background: #1d3557;`);
        t.ok(ct.position === "absolute", `tanga: position absolute`, `tanga uchun position: absolute yozing (hozir: ${ct.position})`);
        const tw = tg.offsetWidth, th = tg.offsetHeight;
        t.ok(tw >= 40 && tw <= 60 && Math.abs(tw - th) <= 2, `tanga o'lchami ${tw}×${th}`,
            `tanga 50×50 px bo'lsin (hozir: ${tw}×${th})`);
        const r = ct.borderTopLeftRadius;
        const dumaloq = r.indexOf("%") >= 0 ? parseFloat(r) >= 50 : parseFloat(r) >= tw / 2 - 1;
        t.ok(dumaloq, `tanga dumaloq`, `tangani dumaloq qiling: border-radius: 50%; (hozir: ${r || "0"})`);
        t.ok(fonBor(ct), `tanganing rangi bor`, `tangaga rang bering: background: gold;`);
        if (ct.position === "absolute" && tw > 0 && w > 0) {
            t.ok(tg.offsetLeft >= 0 && tg.offsetTop >= 0 && tg.offsetLeft + tw <= w + 1 && tg.offsetTop + th <= h + 1,
                `tanga maydon ichida ko'rinadi`, `tanga maydondan tashqarida turibdi — left va top qiymatlarini olib tashlang`);
        }
    }
},

/* ===================================================== 3 */
{
    nom: "Boshlash tugmasi",
    mavzu: "JS: funksiya",
    vazifa: `
<p>JS tabi ochildi. Ikki funksiyani to'ldiring:</p>
<ul>
  <li><code>yangila()</code> — <code>ochkoEl</code> va <code>vaqtEl</code> ichiga <code>ochko</code> va <code>vaqt</code> qiymatlarini yozadi (<code>textContent</code>);</li>
  <li><code>boshlash()</code> — <code>ochko = 0</code>, <code>vaqt = 30</code>, <code>oyinda = true</code> qiladi, <code>yangila()</code> ni chaqiradi
  va <code>xabar</code> matnini «Tangani bosing!» ga o'zgartiradi.</li>
</ul>
<p>Tugma bosilganda <code>boshlash()</code> ishlashi uchun kerakli qator allaqachon yozilgan.</p>`,
    yordam: [
        { matn: "Element ichidagi matnni o'zgartirish: element.textContent = qiymat;  Funksiyani chaqirish: yangila();" },
        { matn: "Bo'sh joylarni to'ldiring:", kod:
`function yangila() {
    ochkoEl.textContent = ochko;
    vaqtEl.textContent = ____;
}

function boshlash() {
    ochko = 0;
    vaqt = ____;
    oyinda = ____;
    yangila();
    xabar.textContent = "Tangani bosing!";
}` }
    ],
    nega: `O'yin holati o'zgaruvchilarda saqlanadi, ekran esa faqat <code>yangila()</code> orqali o'zgaradi.
Holat bitta joyda, ekranni yangilash ham bitta joyda — shunda xato qilish qiyinlashadi.`,
    async tekshir(t) {
        const f1 = t.ev("typeof yangila"), f2 = t.ev("typeof boshlash");
        t.ok(f1 === "function", `yangila() funksiyasi bor`, `yangila funksiyasi topilmadi`);
        if (!t.ok(f2 === "function", `boshlash() funksiyasi bor`, `boshlash funksiyasi topilmadi`)) return;
        t.ev("ochko = 7; vaqt = 12; yangila();");
        const a = matn(t.el("ochko")), b = matn(t.el("vaqt"));
        t.ok(a === "7" && b === "12", `yangila() ekranni yangilaydi`,
            `ochko = 7, vaqt = 12 qilib yangila() chaqirildi, lekin ekranda ${a} va ${b} ko'rindi. textContent ga qiymat bering`);
        const eski = matn(t.el("xabar"));
        t.bos(t.el("start"));
        t.ok(matn(t.el("ochko")) === "0" && matn(t.el("vaqt")) === "30", `Boshlash bosilganda ochko 0, vaqt 30`,
            `Boshlash bosilgandan keyin ekranda ochko 0 va vaqt 30 bo'lishi kerak (hozir: ${matn(t.el("ochko"))} va ${matn(t.el("vaqt"))})`);
        t.ok(t.ev("oyinda") === true, `oyinda = true bo'ldi`, `boshlash() ichida oyinda = true qiling`);
        const yangi = matn(t.el("xabar"));
        t.ok(yangi !== "" && yangi !== eski, `xabar o'zgardi: «${yangi}»`, `boshlash() xabar matnini o'zgartirsin, masalan: Tangani bosing!`);
    }
},

/* ===================================================== 4 */
{
    nom: "Tangani bosish",
    mavzu: "JS: hodisa va shart",
    vazifa: `
<p>Tanga bosilganda ishlaydigan funksiyani to'ldiring:</p>
<ul>
  <li>o'yin hali boshlanmagan bo'lsa (<code>oyinda</code> — <code>false</code>) — hech narsa qilmasin;</li>
  <li>aks holda <code>ochko</code> 1 ga oshsin va ekran yangilansin.</li>
</ul>
<p>Sinab ko'ring: avval tangani bosing (ochko o'zgarmasligi kerak), keyin Boshlash ni bosib, tangani bosing.</p>`,
    yordam: [
        { matn: "if (!oyinda) return;  — funksiyadan darhol chiqish. ! belgisi «emas» degani. ochko++ — 1 ga oshirish." },
        { matn: "Bo'sh joylarni to'ldiring:", kod:
`tanga.addEventListener("click", function () {
    if (!oyinda) {
        return;
    }
    ochko____;
    ________();
});` }
    ],
    nega: `<code>addEventListener</code> — «bosilganda shu funksiyani chaqir» degani.
Shart esa o'yin qoidasini himoya qiladi: o'yin boshlanmaguncha ochko yig'ib bo'lmaydi.`,
    async tekshir(t) {
        const tg = t.el("tanga"), st = t.el("start");
        t.bos(tg);
        t.ok(matn(t.el("ochko")) === "0" && t.ev("ochko") === 0, `o'yin boshlanmaguncha tanga ochko bermaydi`,
            `o'yin boshlanmasdan tanga bosildi — ochko o'zgarmasligi kerak edi. Boshiga if (!oyinda) return; yozing`);
        t.bos(st);
        t.bos(tg); t.bos(tg); t.bos(tg);
        const o = matn(t.el("ochko"));
        t.ok(o === "3", `3 marta bosildi — ekranda 3`,
            t.ev("ochko") === 3 ? `ochko 3 bo'ldi, lekin ekranda ${o} — yangila() ni chaqiring` : `Boshlash dan keyin 3 marta bosildi, ochko 3 bo'lishi kerak edi (hozir: ${t.ev("ochko")})`);
    }
},

/* ===================================================== 5 */
{
    nom: "Tasodifiy joy",
    mavzu: "JS: Math.random",
    vazifa: `
<p><code>kochir()</code> funksiyasini yozing: tanga maydon ichidagi tasodifiy joyga o'tsin.</p>
<ul>
  <li><code>x</code> — 0 dan <i>(maydon kengligi − tanga kengligi)</i> gacha tasodifiy son, <code>y</code> — xuddi shunday, balandlik bo'yicha;</li>
  <li>ularni <code>tanga.style.left</code> va <code>tanga.style.top</code> ga <code>"px"</code> bilan bering.</li>
</ul>
<p>So'ng <code>kochir()</code> ni ikki joyda chaqiring: tanga bosilganda (ochko oshgandan keyin) va <code>boshlash()</code> oxirida.</p>`,
    yordam: [
        { matn: "Math.random() — 0 dan 1 gacha son beradi. Uni N ga ko'paytirsangiz — 0 dan N gacha. Maydon o'lchami: maydon.clientWidth va maydon.clientHeight; tanga o'lchami: tanga.offsetWidth va tanga.offsetHeight." },
        { matn: "Bo'sh joylarni to'ldiring:", kod:
`function kochir() {
    const x = Math.random() * (maydon.clientWidth - tanga.offsetWidth);
    const y = Math.random() * (maydon.clientHeight - ____________);
    tanga.style.left = x + "px";
    tanga.style.top = ___ + "px";
}` }
    ],
    nega: `Nega ayiramiz? <code>left</code> — tanganing <b>chap</b> chekkasi. 600 − 50 = 550: chap chekka 0 dan 550 gacha bo'lsa,
tanga doim maydon ichida qoladi. Bu — oraliqni akslantirish: <code>[0; 1)</code> → <code>[0; 550)</code>.`,
    async tekshir(t) {
        if (!t.ok(t.ev("typeof kochir") === "function", `kochir() funksiyasi bor`, `kochir funksiyasi topilmadi`)) return;
        const my = t.el("maydon"), tg = t.el("tanga");
        const xs = [], ys = [], joylar = new Set();
        for (let i = 0; i < 25; i++) {
            t.ev("kochir()");
            xs.push(tg.offsetLeft); ys.push(tg.offsetTop); joylar.add(joyi(tg));
        }
        if (!t.ok(joylar.size >= 5, `tanga turli joylarga ko'chdi`,
            `kochir() 25 marta chaqirildi, lekin tanga ${joylar.size} xil joyda bo'ldi. tanga.style.left va tanga.style.top ga "px" bilan qiymat bering`)) return;
        const maxX = my.clientWidth - tg.offsetWidth, maxY = my.clientHeight - tg.offsetHeight;
        const ichida = xs.every((x) => x >= 0 && x <= maxX + 1) && ys.every((y) => y >= 0 && y <= maxY + 1);
        t.ok(ichida, `tanga hech qachon maydondan chiqmadi`,
            `tanga maydondan chiqib ketdi (eng katta x = ${Math.max(...xs)}, chegara ${maxX}). Kenglikdan tanga kengligini ayiring`);
        t.ok(Math.max(...xs) > maxX * 0.6 && Math.max(...ys) > maxY * 0.6, `butun maydondan foydalaniladi`,
            `tanga faqat maydonning bir burchagida yuribdi — Math.random() ni maydon kengligi va balandligiga ko'paytiring`);
        t.bos(t.el("start"));
        let kochdi = false;
        for (let i = 0; i < 3; i++) {
            const oldin = joyi(tg);
            t.bos(tg);
            if (joyi(tg) !== oldin) kochdi = true;
        }
        t.ok(kochdi, `bosilganda tanga yangi joyga o'tadi`, `tanga bosilganda joyi o'zgarmadi — click funksiyasi ichida kochir() ni chaqiring`);
    }
},

/* ===================================================== 6 */
{
    nom: "Taymer",
    mavzu: "JS: setInterval",
    vazifa: `
<p>O'yin 30 soniya davom etsin:</p>
<ul>
  <li><code>boshlash()</code> da: avval <code>clearInterval(taymer)</code>, so'ng <code>taymer = setInterval(sekund, 1000)</code>;</li>
  <li><code>sekund()</code>: vaqt 1 ga kamaysin, ekran yangilansin; vaqt 0 ga yetganda <code>tugat()</code> chaqirilsin;</li>
  <li><code>tugat()</code>: taymerni to'xtatsin, <code>oyinda = false</code>, xabarga «O'yin tugadi! Ochko: N» yozilsin.</li>
</ul>
<p>Tekshiruv taymerni haqiqatan sinaydi — taxminan 6 soniya kuting.</p>`,
    yordam: [
        { matn: "setInterval(funksiya, 1000) — funksiyani har 1000 ms da chaqiradi va raqam qaytaradi; clearInterval(raqam) — to'xtatadi. Boshlash ikki marta bosilsa ikkita taymer ishlamasligi uchun yangisini qo'yishdan oldin eskisini to'xtating." },
        { matn: "Bo'sh joylarni to'ldiring:", kod:
`// boshlash() ichiga qo'shing:
clearInterval(taymer);
taymer = setInterval(sekund, ____);

function sekund() {
    vaqt--;
    yangila();
    if (vaqt <= 0) {
        ______();
    }
}

function tugat() {
    clearInterval(______);
    oyinda = false;
    xabar.textContent = "O'yin tugadi! Ochko: " + ochko;
}` }
    ],
    nega: `Taymer — «har soniyada takrorla» degan ko'rsatma. Uni to'xtatmasangiz vaqt manfiy bo'lib ketadi;
ikki marta qo'ysangiz — ikki barobar tez yuradi. Shuning uchun taymer raqami o'zgaruvchida saqlanadi.`,
    sekin: true,
    async tekshir(t) {
        t.ok(t.ev("typeof sekund") === "function", `sekund() funksiyasi bor`, `sekund funksiyasi topilmadi`);
        if (!t.ok(t.ev("typeof tugat") === "function", `tugat() funksiyasi bor`, `tugat funksiyasi topilmadi`)) return;

        t.bos(t.el("start"));
        await t.kut(1350);
        const v1 = matn(t.el("vaqt"));
        if (!t.ok(v1 === "29", `1 soniyada vaqt 30 → 29`,
            v1 === "30" ? `1 soniya o'tdi, lekin vaqt o'zgarmadi — boshlash() da setInterval(sekund, 1000) yozing va sekund() da vaqt-- qiling`
                        : `1 soniyada vaqt 30 dan ${v1} ga tushdi — 29 bo'lishi kerak edi`)) return;

        await t.yangi();
        t.bos(t.el("start"));
        t.bos(t.el("start"));
        await t.kut(1350);
        const v2 = matn(t.el("vaqt"));
        t.ok(v2 === "29", `Boshlash ikki marta bosilsa ham vaqt to'g'ri yuradi`,
            `Boshlash ikki marta bosildi — 1 soniyada vaqt ${v2} bo'ldi. Ikkita taymer ishlayapti: boshlash() boshida clearInterval(taymer) yozing`);

        await t.yangi();
        t.bos(t.el("start"));
        t.ev("vaqt = 2; yangila();");
        await t.kut(2350);
        const tugadi = t.ev("oyinda") === false;
        const vOxir = matn(t.el("vaqt"));
        t.ok(tugadi && vOxir === "0", `vaqt 0 ga yetganda o'yin tugadi`,
            !tugadi ? `vaqt 0 ga yetdi, lekin o'yin tugamadi — sekund() da vaqt 0 bo'lganda tugat() ni chaqiring, tugat() da oyinda = false qiling`
                    : `o'yin tugadi, lekin ekranda vaqt ${vOxir} — 0 da to'xtashi kerak edi`);
        const x = matn(t.el("xabar"));
        t.ok(/tugadi/i.test(x) && x.indexOf(String(t.ev("ochko"))) >= 0, `xabar: «${x}»`,
            `tugat() xabarga «O'yin tugadi! Ochko: N» yozsin (hozir: «${x}»)`);
        const och = t.ev("ochko");
        t.bos(t.el("tanga"));
        t.ok(t.ev("ochko") === och, `o'yin tugagach tanga ochko bermaydi`, `o'yin tugagandan keyin ham tanga ochko beryapti — tugat() da oyinda = false qiling`);
        const v3 = matn(t.el("vaqt"));
        await t.kut(1200);
        t.ok(matn(t.el("vaqt")) === v3, `taymer to'xtatildi`, `o'yin tugagach ham vaqt kamayyapti — tugat() da clearInterval(taymer) yozing`);
    }
},

/* ===================================================== 7 */
{
    nom: "Natija serverga",
    mavzu: "fetch + PHP",
    vazifa: `
<p>O'yin tugaganda ochko serverga yuborilsin va server javobi ekranda ko'rinsin:</p>
<ul>
  <li><code>yuborish()</code>: <code>FormData</code> yarating, unga <code>"ochko"</code> ni qo'shing va <code>fetch</code> bilan <code>"api.php?amal=ochko"</code> manziliga <b>POST</b> qiling;</li>
  <li>javobni <code>.json()</code> bilan o'qing va <code>d.xabar</code> ni <code>xabar</code> elementiga qo'shing;</li>
  <li><code>tugat()</code> oxirida <code>yuborish()</code> ni chaqiring.</li>
</ul>
<p>«Server» tabida PHP kodni ko'ring: u <code>$_POST["ochko"]</code> ni o'qiydi — xuddi formadagi kabi.</p>`,
    yordam: [
        { matn: "fetch(manzil, { method: \"POST\", body: fd }) — brauzer forma yuborgandek so'rov jo'natadi. Javob kelgach .then(javob => javob.json()) uni obyektga aylantiradi, keyingi .then esa shu obyekt bilan ishlaydi." },
        { matn: "Bo'sh joylarni to'ldiring:", kod:
`function yuborish() {
    const fd = new FormData();
    fd.append("ochko", ochko);
    fetch("api.php?amal=ochko", { method: "____", body: fd })
        .then(javob => javob.json())
        .then(d => {
            xabar.textContent += " · " + d.______;
        });
}

// tugat() oxiriga:  yuborish();` }
    ],
    nega: `Brauzer (JavaScript) va server (PHP) — ikki alohida dastur. Ular HTTP orqali gaplashadi: brauzer POST yuboradi,
PHP <code>$_POST</code> dan o'qiydi, tekshiradi va JSON qaytaradi. Server brauzerga ishonmaydi: 0..100 dan tashqari ochko qabul qilinmaydi.
<b>Endi o'ynang — har bir o'yin natijasi reytingga tushadi!</b>`,
    async tekshir(t) {
        if (!t.ok(t.ev("typeof yuborish") === "function", `yuborish() funksiyasi bor`, `yuborish funksiyasi topilmadi`)) return;
        t.ev("ochko = 7; oyinda = true; tugat();");
        await t.kut(200);
        let s = t.sorovlar();
        if (s.length === 0) {
            t.ev("yuborish();");
            await t.kut(200);
            const bor = t.sorovlar().length > 0;
            t.ok(false, "", bor ? `yuborish() ishlaydi, lekin tugat() uni chaqirmayapti — tugat() oxiriga yuborish(); yozing`
                                : `o'yin tugadi, lekin serverga so'rov ketmadi — yuborish() ichida fetch(...) yozing`);
            return;
        }
        t.ok(true, `tugat() serverga so'rov yubordi`, "");
        const r = s[0];
        t.ok(/api\.php\?amal=ochko/.test(r.url), `manzil: ${r.url}`, `manzil api.php?amal=ochko bo'lishi kerak (hozir: ${r.url})`);
        const usul = String((r.opts && r.opts.method) || "GET").toUpperCase();
        t.ok(usul === "POST", `usul: POST`, `fetch ga { method: "POST", ... } bering (hozir: ${usul})`);
        const qiymat = t.tanaQiymati(r.opts && r.opts.body, "ochko");
        t.ok(qiymat === "7", `ochko yuborildi: 7`,
            qiymat === null ? `so'rov tanasida "ochko" topilmadi: fd.append("ochko", ochko) va body: fd`
                            : `ochko = 7 edi, lekin "${qiymat}" yuborildi`);
        for (let i = 0; i < 30 && !r.javob && !r.xato; i++) await t.kut(100);
        if (!t.ok(r.javob && r.javob.ok, `server javob berdi: «${r.javob && r.javob.xabar}»`,
            r.javob ? `server rad etdi: ${r.javob.xabar}` : `server javob bermadi ${r.xato ? "(" + r.xato + ")" : ""}`)) return;
        await t.kut(150);
        const x = matn(t.el("xabar"));
        t.ok(x.indexOf(r.javob.xabar) >= 0, `server javobi ekranda ko'rindi`,
            `server javobi xabarda ko'rinmadi — .then(d => { xabar.textContent += " · " + d.xabar; }) yozing (hozir: «${x}»)`);
    }
},

/* ===================================================== 8 */
{
    nom: "Qiyinlashtirish",
    mavzu: "Bonus",
    bonus: true,
    vazifa: `
<p>Har 5 ochkoda tanga 5px kichrayadi, lekin 20px dan kichik bo'lmaydi:</p>
<p style="text-align:center"><code>o'lcham = Math.max(20, 50 − Math.floor(ochko / 5) × 5)</code></p>
<ul>
  <li>shu o'lchamni <code>tanga.style.width</code> va <code>tanga.style.height</code> ga bering — tanga bosilganda, ochko oshgandan keyin;</li>
  <li>yangi o'yin boshlanganda tanga yana 50px bo'lsin.</li>
</ul>`,
    yordam: [
        { matn: "Math.floor(ochko / 5) — nechta «beshlik» to'plangani: 0..4 → 0, 5..9 → 1. Math.max(20, x) — x 20 dan kichik bo'lsa ham 20 qaytaradi. O'lchamni alohida funksiyaga ajrating va uni ikki joyda chaqiring." },
        { matn: "Bo'sh joylarni to'ldiring:", kod:
`function olcham() {
    const o = Math.max(20, 50 - Math.floor(ochko / 5) * 5);
    tanga.style.width = o + "px";
    tanga.style.height = __ + "px";
}

// olcham() ni chaqiring: tanga bosilganda (ochko++ dan keyin)
// va boshlash() ichida (ochko = 0 dan keyin)` }
    ],
    nega: `Bitta formula — butun qiyinlik zinapoyasi: 50, 45, 40 … 20. <code>Math.max</code> pastki chegarani ushlab turadi.
<code>kochir()</code> tanganing joriy o'lchamini (<code>offsetWidth</code>) ishlatgani uchun kichik tanga ham maydondan chiqmaydi.`,
    async tekshir(t) {
        const tg = t.el("tanga");
        t.bos(t.el("start"));
        for (let i = 0; i < 5; i++) t.bos(tg);
        const w5 = tg.offsetWidth;
        if (!t.ok(w5 >= 44 && w5 <= 46, `5 ochkoda tanga ${w5}px`,
            `5 ochko to'plandi — tanga 45px bo'lishi kerak edi (hozir: ${w5}px). Tanga bosilganda o'lchamni yangilang`)) return;
        t.ok(Math.abs(tg.offsetHeight - w5) <= 1, `tanga dumaloqligicha qoldi`, `kenglik ${w5}px, balandlik ${tg.offsetHeight}px — ikkalasini ham o'zgartiring`);
        t.ev("ochko = 39;");
        t.bos(tg);
        const w40 = tg.offsetWidth;
        t.ok(w40 >= 19 && w40 <= 21, `40 ochkoda ham tanga 20px dan kichraymaydi`,
            `40 ochkoda tanga ${w40}px bo'ldi — Math.max(20, ...) bilan pastki chegarani qo'ying`);
        const my = t.el("maydon");
        t.ok(tg.offsetLeft + tg.offsetWidth <= my.clientWidth + 1 && tg.offsetTop + tg.offsetHeight <= my.clientHeight + 1,
            `kichik tanga ham maydon ichida`, `kichraygan tanga maydondan chiqib ketdi`);
        t.bos(t.el("start"));
        const w0 = tg.offsetWidth;
        t.ok(w0 >= 49 && w0 <= 51, `yangi o'yinda tanga yana 50px`, `qayta boshlanganda tanga ${w0}px qoldi — boshlash() ichida ham olcham() ni chaqiring`);
    }
}
];

/* ---------------------------------------------------------------- server kodi (faqat o'qish uchun) */
const SERVER_KODI = `<?php
// api.php — server qismi. O'yiningiz fetch("api.php?amal=ochko") yuborganda shu kod ishlaydi.
// xato(...) — {"ok": false, "xabar": ...} qaytaradi;  javob(...) — JSON javob qaytaradi.

switch ($amal) {
    // ...
    // ---- 7-BOSQICH: o'yin natijasini qabul qilish -------------------------------
    case "ochko":
        $talaba = talabaYokiXato();                     // kimligini cookie dan bilamiz
        $ochko = filter_var($_POST["ochko"] ?? "", FILTER_VALIDATE_INT,
            ["options" => ["min_range" => 0, "max_range" => 100]]);
        if ($ochko === false) {
            xato("Ochko 0 dan 100 gacha butun son bo'lishi kerak.");
        }
        if ($talaba["daraja"] < 6) {
            xato("Avval o'yinni tayyorlang: 6-bosqichgacha.");
        }
        if (isset($_GET["sinov"])) {                    // «Tekshirish» yuborgan sinov so'rovi
            javob(["ok" => true, "xabar" => "Server ochkoni qabul qildi: $ochko"]);
        }
        if (oxirgiNatijadanBeri($talaba["id"]) < 20) {  // bitta o'yin 30 soniya davom etadi
            xato("Juda tez! Natija 20 soniyada bir marta qabul qilinadi.", 429);
        }
        db()->prepare("INSERT INTO natijalar (talaba_id, ochko, vaqt) VALUES (?, ?, ?)")
            ->execute([$talaba["id"], $ochko, hozir()]);
        $joy = reytingdagiJoy($talaba["id"]);
        javob(["ok" => true, "xabar" => "Natija saqlandi! Reytingdagi o'rningiz: $joy", "joy" => $joy]);
    // ...
}
`;

window.USTAXONA = { BOSHLANGICH, BOSQICHLAR, SERVER_KODI };
})();
