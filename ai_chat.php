<?php
// ============================================================
//  ai_chat.php  —  Proxies messages to Claude API (server-side)
//  POST /php/ai_chat.php
//  Body: { "message": "Create a workout plan for muscle gain" }
//
//  ⚠️  Replace YOUR_ANTHROPIC_API_KEY_HERE with your real key
//      Get one at: https://console.anthropic.com
// ============================================================
require_once 'db_config.php';

$body    = getBody();
$message = trim($body['message'] ?? '');

if (!$message)
    sendJSON(['success'=>false,'message'=>'Message is required.']);

$apiKey = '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';

$payload = json_encode([
    'model'      => 'claude-sonnet-4-6',
    'max_tokens' => 1024,
    'system'     => 'You are FitAI, an expert personal fitness coach and nutritionist. Provide personalized, actionable workout advice. Be encouraging, specific, and science-based. Format responses clearly. Keep responses focused on health and fitness only.',
    'messages'   => [['role'=>'user','content'=>$message]]
]);

$ch = curl_init('https://openrouter.ai/api/v1/chat/completions');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => json_encode([
        'model'    => 'anthropic/claude-sonnet-4-5',
        'messages' => [
            ['role'=>'system','content'=>'You are FitAI, an expert personal fitness coach and nutritionist. Provide personalized, actionable workout advice. Be encouraging, specific, and science-based. Format responses clearly. Keep responses focused on health and fitness only.'],
            ['role'=>'user','content'=>$message]
        ]
    ]),
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey,
        'HTTP-Referer: http://localhost',
        'X-Title: FitAI'
    ],
    CURLOPT_TIMEOUT => 30
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode !== 200)
    sendJSON(['success'=>false,'message'=>'AI service unavailable.']);

$data = json_decode($response, true);
$text = $data['choices'][0]['message']['content'] ?? '';

if ($text) {
    sendJSON(['success'=>true,'response'=>$text]);
} else {
    sendJSON(['success'=>false,'message'=>'No response from AI.']);
}