<?php
/**
 * Umumiy funksiyalar: sozlamalar, SQLite baza, cookie va JSON javoblar.
 * Bu papka (app/) brauzerdan ochilmaydi — faqat PHP fayllar ichidan ulanadi.
 */
declare(strict_types=1);

date_default_timezone_set(sozlama("VAQT_ZONASI", "Asia/Tashkent"));

/** Muhit o'zgaruvchisi (Railway → Variables) yoki standart qiymat */
function sozlama(string $nom, string $standart = ""): string
{
    $q = getenv($nom);
    if ($q === false || $q === "") {
        $q = $_SERVER[$nom] ?? $_ENV[$nom] ?? $standart;
    }
    return trim((string)$q);
}

/** Ma'lumotlar papkasi: Railway Volume ulangan bo'lsa — o'sha yerda */
function malumotPapkasi(): string
{
    $p = sozlama("RAILWAY_VOLUME_MOUNT_PATH") ?: sozlama("DATA_DIR") ?: __DIR__ . "/data";
    if (!is_dir($p)) {
        @mkdir($p, 0777, true);
    }
    return rtrim($p, "/");
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }
    $pdo = new PDO("sqlite:" . malumotPapkasi() . "/ustaxona.sqlite", null, null, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec("PRAGMA foreign_keys = ON");
    $pdo->exec("PRAGMA busy_timeout = 5000");
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS talabalar (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            ism         TEXT    NOT NULL COLLATE NOCASE,
            guruh       TEXT    NOT NULL COLLATE NOCASE,
            token       TEXT    NOT NULL UNIQUE,
            daraja      INTEGER NOT NULL DEFAULT 0,
            html        TEXT,
            css         TEXT,
            js          TEXT,
            yaratilgan  TEXT    NOT NULL,
            faollik     TEXT    NOT NULL,
            UNIQUE (ism, guruh)
        );
        CREATE TABLE IF NOT EXISTS bosqichlar (
            talaba_id   INTEGER NOT NULL REFERENCES talabalar(id) ON DELETE CASCADE,
            daraja      INTEGER NOT NULL,
            vaqt        TEXT    NOT NULL,
            PRIMARY KEY (talaba_id, daraja)
        );
        CREATE TABLE IF NOT EXISTS natijalar (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            talaba_id   INTEGER NOT NULL REFERENCES talabalar(id) ON DELETE CASCADE,
            ochko       INTEGER NOT NULL,
            vaqt        TEXT    NOT NULL
        );
    ");
    return $pdo;
}

function hozir(): string
{
    return date("Y-m-d H:i:s");
}

/** JSON javob qaytarib, skriptni tugatadi */
function javob(array $malumot, int $kod = 200): never
{
    http_response_code($kod);
    header("Content-Type: application/json; charset=utf-8");
    header("Cache-Control: no-store");
    echo json_encode($malumot, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Xato javobi. «xabar» maydoni doim bor — o'yin kodi uni ekranga chiqaradi */
function xato(string $matn, int $kod = 422): never
{
    javob(["ok" => false, "xabar" => $matn], $kod);
}

function httpsmi(): bool
{
    return (($_SERVER["HTTPS"] ?? "") === "on")
        || (strtolower($_SERVER["HTTP_X_FORWARDED_PROTO"] ?? "") === "https");
}

const KUKI = "ustaxona";

function kukiQoy(string $token, int $muddat): void
{
    setcookie(KUKI, $token, [
        "expires"  => $muddat,
        "path"     => "/",
        "httponly" => true,
        "samesite" => "Lax",
        "secure"   => httpsmi(),
    ]);
}

/** Cookie dagi token bo'yicha talaba yoki null */
function joriyTalaba(): ?array
{
    $token = $_COOKIE[KUKI] ?? "";
    if (!is_string($token) || !preg_match('/^[a-f0-9]{48}$/', $token)) {
        return null;
    }
    $st = db()->prepare("SELECT * FROM talabalar WHERE token = ?");
    $st->execute([$token]);
    $t = $st->fetch();
    return $t ?: null;
}

function talabaYokiXato(): array
{
    $t = joriyTalaba();
    if ($t === null) {
        xato("Avval ismingiz bilan kiring.", 401);
    }
    return $t;
}

function engYaxshi(int $talabaId): ?int
{
    $st = db()->prepare("SELECT MAX(ochko) FROM natijalar WHERE talaba_id = ?");
    $st->execute([$talabaId]);
    $q = $st->fetchColumn();
    return $q === null || $q === false ? null : (int)$q;
}

/** Reytingdagi o'rin: eng yaxshi natijasi bundan katta bo'lgan talabalar soni + 1 */
function reytingdagiJoy(int $talabaId): int
{
    $men = engYaxshi($talabaId) ?? 0;
    $st = db()->prepare("
        SELECT COUNT(*) FROM (
            SELECT talaba_id, MAX(ochko) AS eng FROM natijalar GROUP BY talaba_id
        ) WHERE eng > ?");
    $st->execute([$men]);
    return (int)$st->fetchColumn() + 1;
}

function h(?string $s): string
{
    return htmlspecialchars($s ?? "", ENT_QUOTES, "UTF-8");
}
