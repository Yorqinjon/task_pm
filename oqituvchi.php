<?php
/**
 * O'qituvchi paneli: kim qaysi bosqichda, eng yaxshi natijalar, talabaning kodi, CSV.
 * Parol Railway → Variables dagi OQITUVCHI_PAROL o'zgaruvchisidan olinadi.
 */
declare(strict_types=1);
require __DIR__ . "/../app/umumiy.php";

session_name("oqituvchi");
session_set_cookie_params(["httponly" => true, "samesite" => "Lax", "secure" => httpsmi()]);
session_start();

const BOSQICH_SONI = 8;
$parol = sozlama("OQITUVCHI_PAROL");
$loginXato = "";

if (isset($_GET["chiqish"])) {
    $_SESSION = [];
    session_destroy();
    header("Location: oqituvchi.php");
    exit;
}

if (isset($_POST["parol"]) && empty($_SESSION["oqituvchi"])) {
    if ($parol !== "" && hash_equals($parol, (string)$_POST["parol"])) {
        session_regenerate_id(true);
        $_SESSION["oqituvchi"] = true;
        $_SESSION["csrf"] = bin2hex(random_bytes(16));
        header("Location: oqituvchi.php");
        exit;
    }
    usleep(700000);                       // parol tanlashni sekinlashtirish
    $loginXato = "Parol noto'g'ri.";
}

if (empty($_SESSION["oqituvchi"])) {
    sahifaBoshi("O'qituvchi paneli — kirish");
    echo '<main class="kirish">';
    if ($parol === "") {
        echo '<h1>Panel yopiq</h1><p>Railway da <b>Variables</b> bo\'limiga <code>OQITUVCHI_PAROL</code> o\'zgaruvchisini qo\'shing
              va qayta joylang (Deploy). Shundan keyin shu sahifadan parol bilan kirasiz.</p>';
    } else {
        echo '<h1>O\'qituvchi paneli</h1>';
        if ($loginXato) {
            echo '<p class="xato">' . h($loginXato) . '</p>';
        }
        echo '<form method="post"><label>Parol<input type="password" name="parol" autofocus required></label>
              <button type="submit">Kirish</button></form>';
    }
    echo '</main>';
    sahifaOxiri();
    exit;
}

$guruh = mb_strtoupper(trim((string)($_GET["guruh"] ?? "")));
$qaytish = "oqituvchi.php" . ($guruh !== "" ? "?guruh=" . urlencode($guruh) : "");

/* ---------------------------------------------------------------- amallar */
if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_POST["amal"])) {
    if (!hash_equals($_SESSION["csrf"] ?? "", (string)($_POST["csrf"] ?? ""))) {
        http_response_code(400);
        exit("Sahifa eskirgan — qayta oching.");
    }
    switch ($_POST["amal"]) {
        case "ochir":
            db()->prepare("DELETE FROM talabalar WHERE id = ?")->execute([(int)($_POST["id"] ?? 0)]);
            break;
        case "natijalar":
            db()->exec("DELETE FROM natijalar");
            break;
        case "hammasi":
            db()->exec("DELETE FROM natijalar; DELETE FROM bosqichlar; DELETE FROM talabalar;");
            break;
    }
    header("Location: " . $qaytish);
    exit;
}

/* ---------------------------------------------------------------- CSV */
if (isset($_GET["csv"])) {
    header("Content-Type: text/csv; charset=utf-8");
    header('Content-Disposition: attachment; filename="ustaxona-natijalar-' . date("Y-m-d") . '.csv"');
    $f = fopen("php://output", "w");
    fwrite($f, "\xEF\xBB\xBF");           // Excel o'zbekcha harflarni to'g'ri ko'rsatsin
    fputcsv($f, ["Ism", "Guruh", "Bosqich (" . BOSQICH_SONI . " tadan)", "Eng yaxshi ochko", "O'yinlar", "Oxirgi faollik"], ";", "\"", "");
    foreach (talabalar($guruh) as $t) {
        fputcsv($f, [$t["ism"], $t["guruh"], $t["daraja"], $t["eng"] ?? "", $t["oyinlar"], $t["faollik"]], ";", "\"", "");
    }
    exit;
}

/* ---------------------------------------------------------------- talaba kodi */
if (isset($_GET["kod"])) {
    $st = db()->prepare("SELECT * FROM talabalar WHERE id = ?");
    $st->execute([(int)$_GET["kod"]]);
    $t = $st->fetch();
    sahifaBoshi("Kod — " . ($t["ism"] ?? ""));
    echo '<main><p><a href="' . h($qaytish) . '">← Panelga qaytish</a></p>';
    if (!$t) {
        echo "<p>Talaba topilmadi.</p>";
    } else {
        echo "<h1>" . h($t["ism"]) . " <small>" . h($t["guruh"]) . " · " . (int)$t["daraja"] . "/" . BOSQICH_SONI . " bosqich</small></h1>";
        $st = db()->prepare("SELECT daraja, vaqt FROM bosqichlar WHERE talaba_id = ? ORDER BY daraja");
        $st->execute([$t["id"]]);
        echo '<p class="vaqtlar">';
        foreach ($st->fetchAll() as $b) {
            echo '<span>' . (int)$b["daraja"] . '-bosqich: ' . h(substr($b["vaqt"], 11, 5)) . '</span> ';
        }
        echo '</p><p class="izoh">Kod oxirgi bajarilgan bosqichdagi holatda saqlangan.</p>';
        foreach (["html" => "HTML", "css" => "CSS", "js" => "JavaScript"] as $k => $nom) {
            echo "<h2>$nom</h2><pre>" . h($t[$k] ?? "(hali yo'q)") . "</pre>";
        }
    }
    echo "</main>";
    sahifaOxiri();
    exit;
}

/* ---------------------------------------------------------------- asosiy sahifa */
$royxat = talabalar($guruh);
$guruhlar = db()->query("SELECT DISTINCT guruh FROM talabalar ORDER BY guruh")->fetchAll(PDO::FETCH_COLUMN);
$soni = count($royxat);
$tayyor = count(array_filter($royxat, fn($t) => $t["daraja"] >= 7));
$engYaxshi = $soni ? max(array_map(fn($t) => (int)($t["eng"] ?? 0), $royxat)) : 0;
$ortacha = $soni ? round(array_sum(array_column($royxat, "daraja")) / $soni, 1) : 0;
$bosqichda = array_fill(1, BOSQICH_SONI, 0);
foreach ($royxat as $t) {
    for ($i = 1; $i <= min((int)$t["daraja"], BOSQICH_SONI); $i++) {
        $bosqichda[$i]++;
    }
}

sahifaBoshi("O'qituvchi paneli", 30);
?>
<header class="bosh">
    <h1>O'qituvchi paneli <small>Tangani ushla! ustaxonasi</small></h1>
    <nav>
        <a href="reyting.php<?= $guruh !== "" ? "?guruh=" . urlencode($guruh) : "" ?>" target="_blank">Reyting (proyektor)</a>
        <a href="<?= h($qaytish) . ($guruh !== "" ? "&amp;" : "?") ?>csv=1">CSV yuklab olish</a>
        <a href="oqituvchi.php?chiqish=1">Chiqish</a>
    </nav>
</header>
<main>
    <form class="filtr" method="get">
        <label>Guruh:
            <select name="guruh" onchange="this.form.submit()">
                <option value="">Hammasi</option>
                <?php foreach ($guruhlar as $g): ?>
                    <option <?= $g === $guruh ? "selected" : "" ?>><?= h($g) ?></option>
                <?php endforeach; ?>
            </select>
        </label>
        <span class="izoh">Sahifa har 30 soniyada yangilanadi.</span>
    </form>

    <section class="kartalar">
        <div><b><?= $soni ?></b>talaba</div>
        <div><b><?= $ortacha ?></b>o'rtacha bosqich</div>
        <div><b><?= $tayyor ?></b>o'yinni tugatgan (7+)</div>
        <div><b><?= $engYaxshi ?></b>eng yaxshi ochko</div>
    </section>

    <section class="bosqichlar">
        <h2>Bosqichlar bo'yicha</h2>
        <?php foreach ($bosqichda as $n => $k): ?>
            <div class="qator">
                <span><?= $n === BOSQICH_SONI ? "★ bonus" : $n . "-bosqich" ?></span>
                <div class="chiziq"><i style="width: <?= $soni ? round($k / $soni * 100) : 0 ?>%"></i></div>
                <span><?= $k ?> / <?= $soni ?></span>
            </div>
        <?php endforeach; ?>
    </section>

    <section>
        <h2>Talabalar</h2>
        <table>
            <tr><th>#</th><th>Ism</th><th>Guruh</th><th>Bosqich</th><th>Eng yaxshi</th><th>O'yinlar</th><th>Oxirgi faollik</th><th></th></tr>
            <?php foreach ($royxat as $i => $t): ?>
                <tr>
                    <td><?= $i + 1 ?></td>
                    <td><?= h($t["ism"]) ?></td>
                    <td><?= h($t["guruh"]) ?></td>
                    <td>
                        <div class="kichik-chiziq"><i style="width: <?= round($t["daraja"] / BOSQICH_SONI * 100) ?>%"></i></div>
                        <?= (int)$t["daraja"] ?>/<?= BOSQICH_SONI ?>
                    </td>
                    <td><?= $t["eng"] === null ? "—" : (int)$t["eng"] ?></td>
                    <td><?= (int)$t["oyinlar"] ?></td>
                    <td><?= h(substr($t["faollik"], 0, 16)) ?></td>
                    <td class="amallar">
                        <a href="oqituvchi.php?kod=<?= (int)$t["id"] ?><?= $guruh !== "" ? "&guruh=" . urlencode($guruh) : "" ?>">Kod</a>
                        <form method="post" onsubmit="return confirm('Talaba va uning natijalari o\'chirilsinmi?')">
                            <input type="hidden" name="csrf" value="<?= h($_SESSION["csrf"]) ?>">
                            <input type="hidden" name="amal" value="ochir">
                            <input type="hidden" name="id" value="<?= (int)$t["id"] ?>">
                            <button type="submit">O'chirish</button>
                        </form>
                    </td>
                </tr>
            <?php endforeach; ?>
            <?php if (!$royxat): ?>
                <tr><td colspan="8" class="izoh">Hali hech kim kirmagan. Talabalarga sayt manzilini bering.</td></tr>
            <?php endif; ?>
        </table>
    </section>

    <section class="xavfli">
        <h2>Tozalash</h2>
        <form method="post" onsubmit="return confirm('Reytingdagi barcha natijalar o\'chirilsinmi? Bosqichlar saqlanib qoladi.')">
            <input type="hidden" name="csrf" value="<?= h($_SESSION["csrf"]) ?>">
            <input type="hidden" name="amal" value="natijalar">
            <button type="submit">Reytingni tozalash</button>
        </form>
        <form method="post" onsubmit="return confirm('BARCHA talabalar, bosqichlar va natijalar o\'chirilsinmi? Qaytarib bo\'lmaydi.')">
            <input type="hidden" name="csrf" value="<?= h($_SESSION["csrf"]) ?>">
            <input type="hidden" name="amal" value="hammasi">
            <button type="submit">Hammasini o'chirish (yangi dars)</button>
        </form>
    </section>
</main>
<?php
sahifaOxiri();

/* ---------------------------------------------------------------- yordamchilar */
function talabalar(string $guruh): array
{
    $sql = "SELECT t.id, t.ism, t.guruh, t.daraja, t.faollik,
                   (SELECT MAX(ochko) FROM natijalar WHERE talaba_id = t.id) AS eng,
                   (SELECT COUNT(*)   FROM natijalar WHERE talaba_id = t.id) AS oyinlar
            FROM talabalar t";
    $p = [];
    if ($guruh !== "") {
        $sql .= " WHERE t.guruh = ?";
        $p[] = $guruh;
    }
    $sql .= " ORDER BY t.daraja DESC, eng DESC, t.ism";
    $st = db()->prepare($sql);
    $st->execute($p);
    return $st->fetchAll();
}

function sahifaBoshi(string $sarlavha, int $yangilash = 0): void
{
    header("Cache-Control: no-store");
    echo '<!DOCTYPE html><html lang="uz"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">';
    if ($yangilash) {
        echo '<meta http-equiv="refresh" content="' . $yangilash . '">';
    }
    echo '<title>' . h($sarlavha) . '</title><style>
body { margin: 0; font: 15px/1.5 "Segoe UI", system-ui, Arial, sans-serif; background: #eef2f7; color: #18222f; }
a { color: #2563a8; }
.bosh { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; background: #18222f; color: #fff; padding: 12px 20px; }
.bosh h1 { margin: 0; font-size: 20px; } .bosh small { color: #9fb0c4; font-weight: 400; font-size: 14px; }
.bosh nav { display: flex; gap: 16px; } .bosh a { color: #ffb38a; }
main { max-width: 1100px; margin: 0 auto; padding: 16px; }
main.kirish { max-width: 420px; margin-top: 10vh; background: #fff; border-radius: 14px; padding: 24px; }
main.kirish label { display: block; font-weight: 600; margin: 12px 0; }
main.kirish input { display: block; width: 100%; padding: 9px 12px; margin-top: 4px; border: 1px solid #b9c3cf; border-radius: 8px; font: inherit; box-sizing: border-box; }
button { font: inherit; cursor: pointer; padding: 7px 16px; border-radius: 8px; border: 1px solid #d8dee6; background: #fff; }
main.kirish button { background: #e8553a; color: #fff; border: 0; }
.xato { background: #fbe9e7; color: #c0392b; padding: 8px 12px; border-radius: 8px; }
.filtr { display: flex; gap: 16px; align-items: center; margin-bottom: 12px; }
.filtr select { font: inherit; padding: 4px 8px; }
.izoh { color: #5b6676; font-size: 13px; }
.kartalar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 16px; }
.kartalar div { background: #fff; border: 1px solid #d8dee6; border-radius: 12px; padding: 14px; color: #5b6676; }
.kartalar b { display: block; font-size: 28px; color: #18222f; }
section { background: #fff; border: 1px solid #d8dee6; border-radius: 12px; padding: 14px 16px; margin-bottom: 16px; }
.kartalar { background: none; border: 0; padding: 0; }
section h2 { margin: 0 0 10px; font-size: 17px; }
.qator { display: grid; grid-template-columns: 90px 1fr 70px; gap: 10px; align-items: center; margin: 4px 0; font-size: 14px; }
.chiziq, .kichik-chiziq { background: #eef1f5; border-radius: 6px; height: 12px; overflow: hidden; }
.chiziq i, .kichik-chiziq i { display: block; height: 100%; background: #17866f; }
.kichik-chiziq { width: 80px; height: 8px; display: inline-block; vertical-align: middle; margin-right: 6px; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 8px; border-bottom: 1px solid #e4e9ef; font-size: 14px; }
th { font-size: 12px; color: #5b6676; text-transform: uppercase; letter-spacing: .04em; }
.amallar { display: flex; gap: 10px; align-items: center; }
.amallar form { margin: 0; } .amallar button { padding: 2px 8px; font-size: 12px; color: #c0392b; border-color: #efc3bd; }
.xavfli { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.xavfli h2 { width: 100%; } .xavfli form { margin: 0; } .xavfli button { color: #c0392b; border-color: #efc3bd; background: #fbe9e7; }
pre { background: #1b2430; color: #e6edf5; padding: 12px 14px; border-radius: 10px; overflow: auto; font: 13px/1.45 Consolas, "Courier New", monospace; }
.vaqtlar span { display: inline-block; background: #e3f4ef; color: #0f5e4e; border-radius: 6px; padding: 2px 8px; margin: 2px; font-size: 13px; }
@media (max-width: 760px) { .kartalar { grid-template-columns: repeat(2, 1fr); } }
</style></head><body>';
}

function sahifaOxiri(): void
{
    echo "</body></html>";
}
