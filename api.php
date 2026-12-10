<?php
/**
 * «Tangani ushla!» ustaxonasi — server qismi (JSON API).
 *   api.php?amal=sozlama   — kirish kodi kerakmi
 *   api.php?amal=kirish    — POST: ism, guruh, kod
 *   api.php?amal=holat     — kim kirgan, nechanchi bosqich, saqlangan kod
 *   api.php?amal=daraja    — POST: daraja, html, css, js (bosqich bajarildi)
 *   api.php?amal=ochko     — POST: ochko (o'yin natijasi)
 *   api.php?amal=reyting   — eng yaxshi natijalar
 *   api.php?amal=chiqish   — POST: chiqish
 */
declare(strict_types=1);
require __DIR__ . "/../app/umumiy.php";

$amal = $_GET["amal"] ?? "";
$post = $_SERVER["REQUEST_METHOD"] === "POST";

try {
    switch ($amal) {

        case "sozlama":
            javob(["ok" => true, "kod_kerak" => sozlama("KIRISH_KODI") !== ""]);

        case "kirish":
            if (!$post) {
                xato("POST kerak", 405);
            }
            $ism   = preg_replace('/\s+/u', " ", trim((string)($_POST["ism"] ?? "")));
            $guruh = mb_strtoupper(preg_replace('/\s+/u', "", trim((string)($_POST["guruh"] ?? ""))));
            $kod   = trim((string)($_POST["kod"] ?? ""));

            if (mb_strlen($ism) < 3 || mb_strlen($ism) > 60) {
                xato("Ism va familiyani to'liq yozing (3–60 belgi).");
            }
            if (!preg_match('/^[\p{L}\p{N}\-]{2,20}$/u', $guruh)) {
                xato("Guruhni yozing, masalan: PM-21");
            }
            $kirishKodi = sozlama("KIRISH_KODI");
            if ($kirishKodi !== "" && !hash_equals(mb_strtolower($kirishKodi), mb_strtolower($kod))) {
                xato("Dars kodi noto'g'ri. Uni o'qituvchidan so'rang.");
            }

            $st = db()->prepare("SELECT * FROM talabalar WHERE ism = ? AND guruh = ?");
            $st->execute([$ism, $guruh]);
            $t = $st->fetch();
            if (!$t) {
                $token = bin2hex(random_bytes(24));
                db()->prepare("INSERT INTO talabalar (ism, guruh, token, yaratilgan, faollik) VALUES (?, ?, ?, ?, ?)")
                    ->execute([$ism, $guruh, $token, hozir(), hozir()]);
                $st->execute([$ism, $guruh]);
                $t = $st->fetch();
            }
            kukiQoy($t["token"], time() + 90 * 86400);
            javob(holat($t));

        case "holat":
            $t = joriyTalaba();
            if ($t === null) {
                javob(["ok" => false, "kirish_kerak" => true, "kod_kerak" => sozlama("KIRISH_KODI") !== ""]);
            }
            db()->prepare("UPDATE talabalar SET faollik = ? WHERE id = ?")->execute([hozir(), $t["id"]]);
            javob(holat($t));

        case "daraja":
            if (!$post) {
                xato("POST kerak", 405);
            }
            $t = talabaYokiXato();
            $n = filter_var($_POST["daraja"] ?? "", FILTER_VALIDATE_INT, ["options" => ["min_range" => 1, "max_range" => 8]]);
            if ($n === false) {
                xato("Noto'g'ri bosqich raqami.");
            }
            if ($n > (int)$t["daraja"] + 1) {
                xato("Avval oldingi bosqichlarni bajaring.");
            }
            $kod = [];
            foreach (["html", "css", "js"] as $k) {
                $kod[$k] = (string)($_POST[$k] ?? "");
                if (strlen($kod[$k]) > 100000) {
                    xato("Kod juda katta.");
                }
            }
            $yangi = max((int)$t["daraja"], $n);
            db()->prepare("UPDATE talabalar SET daraja = ?, html = ?, css = ?, js = ?, faollik = ? WHERE id = ?")
                ->execute([$yangi, $kod["html"], $kod["css"], $kod["js"], hozir(), $t["id"]]);
            db()->prepare("INSERT OR IGNORE INTO bosqichlar (talaba_id, daraja, vaqt) VALUES (?, ?, ?)")
                ->execute([$t["id"], $n, hozir()]);
            javob(["ok" => true, "daraja" => $yangi]);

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

        case "reyting":
            $guruh = mb_strtoupper(trim((string)($_GET["guruh"] ?? "")));
            $sql = "SELECT t.ism, t.guruh, MAX(n.ochko) AS ochko, COUNT(n.id) AS oyinlar
                    FROM natijalar n JOIN talabalar t ON t.id = n.talaba_id";
            $param = [];
            if ($guruh !== "") {
                $sql .= " WHERE t.guruh = ?";
                $param[] = $guruh;
            }
            $sql .= " GROUP BY t.id ORDER BY ochko DESC, oyinlar ASC, t.ism LIMIT 20";
            $st = db()->prepare($sql);
            $st->execute($param);
            $guruhlar = db()->query("SELECT DISTINCT guruh FROM talabalar ORDER BY guruh")->fetchAll(PDO::FETCH_COLUMN);
            javob(["ok" => true, "royxat" => $st->fetchAll(), "guruhlar" => $guruhlar]);

        case "chiqish":
            kukiQoy("", time() - 3600);
            javob(["ok" => true]);

        default:
            xato("Noma'lum amal", 404);
    }
} catch (PDOException $e) {
    error_log("ustaxona: " . $e->getMessage());
    xato("Server bazasida xato. Birozdan keyin qayta urinib ko'ring.", 500);
}

function holat(array $t): array
{
    $kod = null;
    if ($t["html"] !== null || $t["css"] !== null || $t["js"] !== null) {
        $kod = ["html" => $t["html"] ?? "", "css" => $t["css"] ?? "", "js" => $t["js"] ?? ""];
    }
    return [
        "ok"         => true,
        "id"         => (int)$t["id"],
        "ism"        => $t["ism"],
        "guruh"      => $t["guruh"],
        "daraja"     => (int)$t["daraja"],
        "kod"        => $kod,
        "eng_yaxshi" => engYaxshi((int)$t["id"]),
    ];
}

function oxirgiNatijadanBeri(int $talabaId): int
{
    $st = db()->prepare("SELECT MAX(vaqt) FROM natijalar WHERE talaba_id = ?");
    $st->execute([$talabaId]);
    $v = $st->fetchColumn();
    return $v ? time() - strtotime((string)$v) : PHP_INT_MAX;
}
