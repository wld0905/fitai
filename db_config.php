<?php
define('DB_HOST', 'sql1.njit.edu');
define('DB_USER', 'wd95');
define('DB_PASS', '@Livingston12!');
define('DB_NAME', 'wd95');

function getDB() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        sendJSON(['success' => false, 'message' => 'DB Error: ' . $conn->connect_error]);
    }
    $conn->set_charset('utf8mb4');
    return $conn;
}

function sendJSON($data) {
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    echo json_encode($data);
    exit();
}

function getBody() {
    $raw = file_get_contents('php://input');
    return json_decode($raw, true) ?? [];
}
?>