<?php
// ============================================================
//  check_session.php  —  Verify user is still valid (optional)
//  GET /php/check_session.php?user_id=5
// ============================================================
require_once 'db_config.php';

$user_id = intval($_GET['user_id'] ?? 0);

if (!$user_id)
    sendJSON(['success'=>false,'message'=>'No user_id provided.']);

$db   = getDB();
$stmt = $db->prepare("SELECT user_id, username FROM users WHERE user_id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close(); $db->close();
    sendJSON(['success'=>false,'message'=>'User not found.']);
}

$user = $result->fetch_assoc();
$stmt->close(); $db->close();

sendJSON(['success'=>true,'user_id'=>$user['user_id'],'username'=>$user['username']]);