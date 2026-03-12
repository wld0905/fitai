<?php
require_once 'db_config.php';

$body     = getBody();
$username = trim($body['username'] ?? '');
$password = $body['password']        ?? '';

if (!$username || !$password)
    sendJSON(['success' => false, 'message' => 'Username and password required.']);
if (strlen($username) < 3)
    sendJSON(['success' => false, 'message' => 'Username must be at least 3 characters.']);
if (strlen($password) < 6)
    sendJSON(['success' => false, 'message' => 'Password must be at least 6 characters.']);

$db   = getDB();
$chk  = $db->prepare("SELECT user_id FROM users WHERE username = ?");
$chk->bind_param("s", $username);
$chk->execute();
$chk->store_result();
if ($chk->num_rows > 0) {
    $chk->close(); $db->close();
    sendJSON(['success' => false, 'message' => 'Username already taken.']);
}
$chk->close();

$hash = password_hash($password, PASSWORD_DEFAULT);
$ins  = $db->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
$ins->bind_param("ss", $username, $hash);

if ($ins->execute()) {
    $id = $db->insert_id;
    $ins->close(); $db->close();
    sendJSON(['success' => true, 'user_id' => $id, 'username' => $username]);
} else {
    $ins->close(); $db->close();
    sendJSON(['success' => false, 'message' => 'Registration failed. Try again.']);
}
?>