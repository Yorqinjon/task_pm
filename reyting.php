<?php
/** Reyting — proyektor uchun katta ekran. Har 5 soniyada o'zi yangilanadi. */
declare(strict_types=1);
require __DIR__ . "/../app/umumiy.php";
$guruh = mb_strtoupper(trim((string)($_GET["guruh"] ?? "")));
?>
<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Reyting — Tangani ushla!</title>
<style>
    body { margin: 0; min-height: 100vh; background: #18222f; color: #fff; font: 18px/1.4 "Segoe UI", system-ui, Arial, sans-serif; }
    main { max-width: 980px; margin: 0 auto; padding: 28px 20px; }
    h1 { font-size: 40px; margin: 0; display: flex; align-items: center; gap: 14px; }
    .tanga { width: 40px; height: 40px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #ffe680, #f0b400 70%); box-shadow: 0 0 0 4px #c98f00 inset; }
    .izoh { color: #9fb0c4; margin: 6px 0 22px; }
    .izoh b { color: #ffb38a; }
    select { font: inherit; font-size: 16px; padding: 4px 10px; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 12px 14px; border-bottom: 1px solid #2c3b50; font-size: 24px; }
    td.joy { width: 70px; text-align: center; font-size: 28px; }
    td.ochko { text-align: right; font-weight: 700; color: #ffd54a; font-size: 30px; }
    td.guruh { color: #9fb0c4; font-size: 18px; width: 120px; }
    tr.yangi td { animation: chaqnash 1.5s ease-out; }
    @keyframes chaqnash { from { background: #2f4566; } to { background: transparent; } }
    .bosh { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
    .bosh-matn { color: #9fb0c4; text-align: center; padding: 40px 0; font-size: 22px; }
</style>
</head>
<body>
<main>
    <div class="bosh">
        <div>
            <h1><span class="tanga"></span> Reyting</h1>
            <p class="izoh">Qatnashish: <b id="manzil"></b></p>
        </div>
        <label>Guruh: <select id="guruh"><option value="">Hammasi</option></select></label>
    </div>
    <table id="jadval"></table>
</main>
<script>
const tanlangan = <?= json_encode($guruh, JSON_UNESCAPED_UNICODE) ?>;
document.getElementById("manzil").textContent = location.host;
const sel = document.getElementById("guruh");
sel.addEventListener("change", () => { history.replaceState(null, "", sel.value ? "?guruh=" + encodeURIComponent(sel.value) : "reyting.php"); yukla(); });
let oldingi = {};
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
async function yukla() {
    try {
        const g = sel.value || "";
        const d = await (await fetch("api.php?amal=reyting&guruh=" + encodeURIComponent(g), { cache: "no-store" })).json();
        if (sel.options.length === 1 && d.guruhlar) {
            d.guruhlar.forEach((x) => { const o = new Option(x, x); sel.add(o); });
            if (tanlangan) sel.value = tanlangan;
            if (tanlangan && !g) return yukla();
        }
        const j = document.getElementById("jadval");
        if (!d.royxat || !d.royxat.length) {
            j.innerHTML = '<tr><td class="bosh-matn">Hali natija yo\'q — birinchi bo\'ling!</td></tr>';
            return;
        }
        const yangi = {};
        j.innerHTML = d.royxat.slice(0, 12).map((r, i) => {
            const k = r.ism + "|" + r.guruh;
            yangi[k] = r.ochko;
            const chaqnasin = oldingi[k] !== undefined && oldingi[k] !== r.ochko;
            return `<tr class="${chaqnasin ? "yangi" : ""}"><td class="joy">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</td>` +
                   `<td>${esc(r.ism)}</td><td class="guruh">${esc(r.guruh)}</td><td class="ochko">${r.ochko}</td></tr>`;
        }).join("");
        oldingi = yangi;
    } catch (e) { /* tarmoq uzilsa — keyingi safar */ }
}
yukla();
setInterval(yukla, 5000);
</script>
</body>
</html>
