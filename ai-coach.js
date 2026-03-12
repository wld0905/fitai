// ai-coach.js — OpenRouter API, no PHP, no login needed

var API_KEY     = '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';
var chatHistory = [];
var recognition = null;
var isRecording = false;

window.addEventListener('DOMContentLoaded', function() {
  setupVoice();
});

// ── Use a suggested prompt chip ──────────────────────────────
function usePrompt(btn) {
  document.getElementById('chatInput').value = btn.textContent.trim();
  document.getElementById('promptChips').style.display = 'none';
  sendMessage();
}

// ── Auto-resize textarea ─────────────────────────────────────
function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 140) + 'px';
}

// ── Send message ─────────────────────────────────────────────
function sendMessage() {
  var input = document.getElementById('chatInput');
  var msg   = input.value.trim();
  if (!msg) return;

  input.value = '';
  input.style.height = 'auto';
  document.getElementById('promptChips').style.display = 'none';

  chatHistory.push({ role: 'user', content: msg });
  appendMessage(msg, 'user');
  var typingId = appendTyping();

  // Try OpenRouter API
  var payload = JSON.stringify({
    model:    'anthropic/claude-sonnet-4-5',
    messages: [
      {
        role:    'system',
        content: 'You are FitAI, an expert personal fitness coach. Give specific, science-backed, encouraging advice about workouts, nutrition, and recovery. Use **bold** for key terms. Keep answers under 250 words unless a full plan is asked for.'
      }
    ].concat(chatHistory)
  });

  var xhr = new XMLHttpRequest();
  xhr.open('POST', 'https://openrouter.ai/api/v1/chat/completions', true);
  xhr.setRequestHeader('Content-Type', 'application/json');
  xhr.setRequestHeader('Authorization', 'Bearer ' + API_KEY);
  xhr.setRequestHeader('HTTP-Referer', 'http://localhost');
  xhr.setRequestHeader('X-Title', 'FitAI');

  xhr.onload = function() {
    removeTyping(typingId);
    var reply;
    if (xhr.status === 200) {
      try {
        var data = JSON.parse(xhr.responseText);
        reply = data.choices[0].message.content;
      } catch(e) {
        reply = getFallback(msg);
      }
    } else {
      console.warn('API error ' + xhr.status + ': ' + xhr.responseText);
      reply = getFallback(msg);
    }
    chatHistory.push({ role: 'assistant', content: reply });
    if (chatHistory.length > 20) chatHistory = chatHistory.slice(-20);
    appendMessage(reply, 'ai');
  };

  xhr.onerror = function() {
    removeTyping(typingId);
    var reply = getFallback(msg);
    chatHistory.push({ role: 'assistant', content: reply });
    appendMessage(reply, 'ai');
  };

  xhr.send(payload);
}

// ── Render helpers ───────────────────────────────────────────
function appendMessage(text, role) {
  var box = document.getElementById('chatMessages');
  var div = document.createElement('div');
  div.className = 'message ' + (role === 'user' ? 'user-message' : 'ai-message');
  div.innerHTML = '<div class="message-avatar">' + (role === 'user' ? '👤' : '🤖') + '</div>'
                + '<div class="message-bubble">' + formatText(text) + '</div>';
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function appendTyping() {
  var box = document.getElementById('chatMessages');
  var id  = 'typing' + Date.now();
  var div = document.createElement('div');
  div.id        = id;
  div.className = 'message ai-message';
  div.innerHTML = '<div class="message-avatar">🤖</div>'
                + '<div class="message-bubble"><div class="typing-indicator"><span></span><span></span><span></span></div></div>';
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return id;
}

function removeTyping(id) {
  var el = document.getElementById(id);
  if (el) el.remove();
}

function formatText(t) {
  return t
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,'<em>$1</em>')
    .replace(/\n\n/g,'</p><p style="margin-top:8px">')
    .replace(/\n/g,'<br>')
    .replace(/^/,'<p>').replace(/$/,'</p>');
}

// ── Fallback responses (if API fails) ───────────────────────
function getFallback(msg) {
  var q = msg.toLowerCase();
  if (q.indexOf('muscle') !== -1 || q.indexOf('bulk') !== -1 || q.indexOf('gain') !== -1)
    return '**Muscle Gain Plan** 💪\n\n**Day 1 – Push:** Bench Press 4x8 · Incline DB 3x10 · Tricep Dips 3x10\n**Day 2 – Pull:** Deadlift 4x5 · Pull-ups 3x8 · Barbell Curls 3x10\n**Day 3 – Legs:** Squats 4x8 · Romanian DL 3x10 · Leg Press 3x12\n**Day 4 – Rest**\nRepeat\n\nEat 250–500 cal surplus · 0.8–1g protein/lb · 7–9hrs sleep';
  if (q.indexOf('fat') !== -1 || q.indexOf('lose') !== -1 || q.indexOf('weight') !== -1)
    return '**Fat Loss Plan** 🔥\n\n**HIIT 3x/week:** 20 min — 30s sprint, 90s walk\n**Strength 3x/week:** Preserve muscle while cutting\n**Best moves:** Burpees · Mountain Climbers · Jump Rope · Kettlebell Swings\n\n300–500 calorie deficit. Hit protein targets to keep muscle.';
  if (q.indexOf('rest') !== -1 || q.indexOf('sets') !== -1 || q.indexOf('recovery') !== -1)
    return '**Rest Guide** ⏱️\n\n**Heavy compound (squat/deadlift):** 3–5 min\n**Moderate weight (8–12 reps):** 60–90 sec\n**Light isolation:** 30–60 sec\n\nSame muscle every 48–72hrs. Signs of overtraining: soreness 3+ days, dropping weights, bad sleep.';
  if (q.indexOf('beginner') !== -1 || q.indexOf('start') !== -1)
    return '**Beginner Routine** 🌟\n\n3 days/week — alternate A & B:\n**Workout A:** Squats 3x5 · Bench 3x5 · Row 3x5\n**Workout B:** Squats 3x5 · OHP 3x5 · Deadlift 1x5\n\nAdd 5 lbs each session. **Form > weight every time.**';
  if (q.indexOf('eat') !== -1 || q.indexOf('food') !== -1 || q.indexOf('nutrition') !== -1 || q.indexOf('diet') !== -1)
    return '**Nutrition Basics** 🥗\n\n**Protein:** 0.7–1g/lb — chicken, eggs, fish, Greek yogurt\n**Carbs:** Main fuel source — eat around training\n**Fats:** Keep 20%+ of total calories\n\n**Pre-workout (1–2hr):** Oats + banana\n**Post-workout:** Protein + carbs within 2hrs';
  return '**Core Fitness Principles** 💪\n\n**Consistency** — 3–5x/week beats any "perfect" program done once\n**Progressive Overload** — increase reps or weight each week\n**Recovery** — 7–9hrs sleep, take rest days seriously\n**Protein** — hit your daily target every day\n\nAsk me about specific plans, exercises, nutrition or recovery!';
}

// ── Voice input ──────────────────────────────────────────────
function setupVoice() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { document.getElementById('micBtn').style.display = 'none'; return; }
  recognition = new SR();
  recognition.continuous     = false;
  recognition.interimResults = false;
  recognition.lang           = 'en-US';
  recognition.onresult = function(e) {
    document.getElementById('chatInput').value = e.results[0][0].transcript;
    stopVoice();
    sendMessage();
  };
  recognition.onerror = function() { stopVoice(); };
  recognition.onend   = function() { stopVoice(); };
}

function toggleVoice() {
  if (!recognition) return;
  isRecording ? stopVoice() : startVoice();
}
function startVoice() {
  isRecording = true;
  document.getElementById('micBtn').classList.add('recording');
  recognition.start();
}
function stopVoice() {
  isRecording = false;
  document.getElementById('micBtn').classList.remove('recording');
  try { recognition.stop(); } catch(e) {}
}