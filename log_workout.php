<?php
require_once 'db_config.php';

$body     = getBody();
$user_id  = intval($body['user_id']   ?? 0);
$exercise = trim($body['exercise']    ?? '');
$duration = intval($body['duration']  ?? 0) ?: null;
$sets     = intval($body['sets']      ?? 0) ?: null;
$notes    = trim($body['notes']       ?? '') ?: null;

if (!$user_id || !$exercise)
    sendJSON(['success' => false, 'message' => 'Missing required fields.']);

$db   = getDB();
$stmt = $db->prepare("INSERT INTO workouts (user_id, exercise, duration, sets, notes) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("isiss", $user_id, $exercise, $duration, $sets, $notes);

if ($stmt->execute()) {
    $id = $db->insert_id;
    $stmt->close(); $db->close();
    sendJSON(['success' => true, 'workout_id' => $id]);
} else {
    $stmt->close(); $db->close();
    sendJSON(['success' => false, 'message' => 'Failed to save workout.']);
}
?>