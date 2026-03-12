<?php
require_once 'db_config.php';

$body     = getBody();
$username = trim($body['username'] ?? '');
$password = $body['password']        ?? '';

if (!$username || !$password)
    sendJSON(['success' => false, 'message' => 'Please enter username and password.']);

$db   = getDB();
$stmt = $db->prepare("SELECT user_id, username, password FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close(); $db->close();
    sendJSON(['success' => false, 'message' => 'Invalid username or password.']);
}

$user = $result->fetch_assoc();
$stmt->close(); $db->close();

if (!password_verify($password, $user['password']))
    sendJSON(['success' => false, 'message' => 'Invalid username or password.']);

sendJSON([
    'success'  => true,
    'user_id'  => $user['user_id'],
    'username' => $user['username']
]);
?>