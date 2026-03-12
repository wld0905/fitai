// dashboard.js
// Works with PHP+MySQL (NJIT) OR localStorage fallback

var user = null;

window.addEventListener('DOMContentLoaded', function() {
    // Get logged in user
    var stored = localStorage.getItem('fitai_user');
    if (!stored) {
        window.location.href = 'index.html';
        return;
    }
    user = JSON.parse(stored);

    document.getElementById('greetName').textContent    = user.username;
    document.getElementById('sidebarUsername').textContent = user.username;
    document.querySelector('.user-avatar').textContent  = user.username[0].toUpperCase();

    loadWorkouts();
    showTip();
});

// ── Load workouts from PHP first, fallback localStorage ──────
function loadWorkouts() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'php/get_workouts.php?user_id=' + user.id, true);
    xhr.onload = function() {
        if (xhr.status === 200) {
            try {
                var data = JSON.parse(xhr.responseText);
                if (data.success) {
                    // Save to localStorage as cache
                    localStorage.setItem('fitai_workouts', JSON.stringify(data.workouts));
                    refreshStats(data.workouts);
                    refreshRecent(data.workouts);
                    return;
                }
            } catch(e) {}
        }
        // Fallback to localStorage
        useCachedWorkouts();
    };
    xhr.onerror = function() { useCachedWorkouts(); };
    xhr.send();
}

function useCachedWorkouts() {
    var list = getLocalWorkouts();
    refreshStats(list);
    refreshRecent(list);
}

function getLocalWorkouts() {
    try { return JSON.parse(localStorage.getItem('fitai_workouts') || '[]'); }
    catch(e) { return []; }
}

// ── Log workout ──────────────────────────────────────────────
function logWorkout() {
    var exercise = document.getElementById('exercise').value;
    var duration = document.getElementById('duration').value;
    var sets     = document.getElementById('sets').value;
    var notes    = document.getElementById('notes').value;
    var msgEl    = document.getElementById('logMsg');

    if (!exercise) {
        showMsg(msgEl, '⚠️ Please select an exercise.', 'error');
        return;
    }

    var workout = {
        workout_id: Date.now(),
        user_id:    user.id,
        exercise:   exercise,
        duration:   duration ? parseInt(duration) : null,
        sets:       sets     ? parseInt(sets)     : null,
        notes:      notes.trim() || null,
        date:       new Date().toISOString()
    };

    // Save to PHP
    var xhr = new XMLHttpRequest();
    xhr.open('POST', 'php/log_workout.php', true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.onload = function() {
        var saved = false;
        if (xhr.status === 200) {
            try {
                var data = JSON.parse(xhr.responseText);
                if (data.success) {
                    workout.workout_id = data.workout_id;
                    saved = true;
                }
            } catch(e) {}
        }
        if (!saved) {
            // Fallback: save to localStorage only
            var list = getLocalWorkouts();
            list.push(workout);
            localStorage.setItem('fitai_workouts', JSON.stringify(list));
        }
        showMsg(msgEl, '✅ Workout saved!', 'success');
        clearForm();
        loadWorkouts();
    };
    xhr.onerror = function() {
        // Offline fallback
        var list = getLocalWorkouts();
        list.push(workout);
        localStorage.setItem('fitai_workouts', JSON.stringify(list));
        showMsg(msgEl, '✅ Saved locally!', 'success');
        clearForm();
        useCachedWorkouts();
    };
    xhr.send(JSON.stringify({ ...workout, user_id: user.id }));
}

function clearForm() {
    document.getElementById('exercise').value = '';
    document.getElementById('duration').value = '';
    document.getElementById('sets').value     = '';
    document.getElementById('notes').value    = '';
}

// ── Stats ────────────────────────────────────────────────────
function refreshStats(list) {
    var now     = new Date();
    var weekAgo = new Date(now - 7*24*60*60*1000);
    var total   = list.length;
    var mins    = 0;
    var week    = 0;
    for (var i = 0; i < list.length; i++) {
        mins += parseInt(list[i].duration) || 0;
        if (new Date(list[i].date) >= weekAgo) week++;
    }
    // streak
    var streak = 0;
    var days   = {};
    for (var j = 0; j < list.length; j++)
        days[new Date(list[j].date).toDateString()] = true;
    var d = new Date();
    while (days[d.toDateString()]) { streak++; d.setDate(d.getDate()-1); }

    document.getElementById('totalWorkouts').textContent = total;
    document.getElementById('totalMinutes').textContent  = mins;
    document.getElementById('thisWeek').textContent      = week;
    document.getElementById('streak').textContent        = streak;
}

// ── Recent ───────────────────────────────────────────────────
function refreshRecent(list) {
    var el   = document.getElementById('recentList');
    var recent = list.slice().reverse().slice(0, 5);
    if (recent.length === 0) {
        el.innerHTML = '<p class="empty-state">No workouts yet. Log your first one! 💪</p>';
        return;
    }
    var html = '';
    for (var i = 0; i < recent.length; i++) {
        var w    = recent[i];
        var meta = [];
        if (w.duration) meta.push(w.duration + ' min');
        if (w.sets)     meta.push(w.sets + ' sets');
        if (w.notes)    meta.push(w.notes);
        html += '<div class="workout-item">'
              + '<div class="workout-item-left">'
              + '<span class="workout-name">'  + w.exercise        + '</span>'
              + '<span class="workout-meta">'  + meta.join(' · ')  + '</span>'
              + '</div>'
              + '<span class="workout-date">'  + niceDate(w.date)  + '</span>'
              + '</div>';
    }
    el.innerHTML = html;
}

// ── Daily tip ────────────────────────────────────────────────
function showTip() {
    var tips = [
        "Progressive overload is key — add weight or reps each week.",
        "Rest days are part of training. Muscles grow during recovery.",
        "Aim for 0.7–1g of protein per lb of bodyweight daily.",
        "Compound lifts give you the most gains per session.",
        "Sleep 7–9 hours — your most powerful recovery tool.",
        "Drink water before, during, and after every workout.",
        "Warm up 5–10 min before every session."
    ];
    var el = document.getElementById('dailyTip');
    if (el) el.textContent = tips[new Date().getDay() % tips.length];
}

// ── Helpers ──────────────────────────────────────────────────
function showMsg(el, msg, type) {
    el.textContent = msg;
    el.className   = 'msg-box show ' + type;
    setTimeout(function(){ el.className = 'msg-box'; }, 3500);
}

function niceDate(iso) {
    var d    = new Date(iso);
    var diff = Math.floor((new Date() - d) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return d.toLocaleDateString('en-US', {month:'short', day:'numeric'});
}

function logout() {
    localStorage.removeItem('fitai_user');
    window.location.href = 'index.html';
}