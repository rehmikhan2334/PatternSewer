<?php
/* PatternSewer — MySQLi connection + small helpers */
require_once __DIR__ . '/config.php';

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

function db() {
    static $conn = null;
    if ($conn === null) {
        $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT);
        $conn->set_charset('utf8mb4');
    }
    return $conn;
}

/* Run a prepared query. $types like "ssi", $params array. Returns mysqli_stmt. */
function q($sql, $types = '', $params = []) {
    $stmt = db()->prepare($sql);
    if ($types !== '') {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    return $stmt;
}

/* Fetch all rows as associative arrays */
function rows($sql, $types = '', $params = []) {
    $res = q($sql, $types, $params)->get_result();
    return $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
}

function row($sql, $types = '', $params = []) {
    $r = rows($sql, $types, $params);
    return $r ? $r[0] : null;
}

function json_out($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail($msg, $code = 400) {
    json_out(['ok' => false, 'error' => $msg], $code);
}

function input() {
    static $in = null;
    if ($in === null) {
        $raw = file_get_contents('php://input');
        $in = $raw ? json_decode($raw, true) : [];
        if (!is_array($in)) $in = [];
        $in = array_merge($_POST, $in);
    }
    return $in;
}

function str($v, $max = 255) {
    $v = trim((string)($v ?? ''));
    return mb_substr($v, 0, $max);
}

function jenc($v) {
    return json_encode($v ?? [], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

function jdec($v) {
    $d = json_decode((string)$v, true);
    return is_array($d) ? $d : [];
}
