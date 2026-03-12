// history.js

var user        = null;
var allWorkouts = [];

window.addEventListener('DOMContentLoaded', function() {
    var stored = localStorage.getItem('fitai_user');
    if (!stored) { window.location.href = 'index.html'; return; }
    user = JSON.parse(stored);

    document.getElementById('sidebarUsername').textContent = user.username;
    document.querySelector('.user-avatar').textContent     = user.username[0].toUpperCase();

    loadHistory();
});

function loadHistory() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'php/get_workouts.php?user_id=' + user.id, true);
    xhr.onload = function() {
        if (xhr.status === 200) {
            try {
                var data = JSON.parse(xhr.responseText);
                if (data.success) {
                    allWorkouts = data.workouts;
                    renderTable(allWorkouts);
                    return;
                }
            } catch(e) {}
        }
        // Fallback
        try { allWorkouts = JSON.parse(localStorage.getItem('fitai_workouts') || '[]').reverse(); }
        catch(e) { allWorkouts = []; }
        renderTable(allWorkouts);
    };
    xhr.onerror = function() {
        try { allWorkouts = JSON.parse(localStorage.getItem('fitai_workouts') || '[]').reverse(); }
        catch(e) { allWorkouts = []; }
        renderTable(allWorkouts);
    };
    xhr.send();
}

function renderTable(list) {
    var el = document.getElementById('historyList');
    if (list.length === 0) {
        el.innerHTML = '<p class="empty-state">No workouts logged yet. Head to the dashboard! 💪</p>';
        return;
    }
    var rows = '';
    for (var i = 0; i < list.length; i++) {
        var w  = list[i];
        var id = w.workout_id || w.id;
        rows += '<tr>'
              + '<td><span class="badge">' + w.exercise + '</span></td>'
              + '<td>' + (w.duration ? w.duration+' min' : '—') + '</td>'
              + '<td>' + (w.sets     || '—') + '</td>'
              + '<td>' + (w.notes    || '—') + '</td>'
              + '<td>' + new Date(w.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) + '</td>'
              + '<td><button class="delete-btn" onclick="deleteWorkout('+id+')">Delete</button></td>'
              + '</tr>';
    }
    el.innerHTML = '<table>'
        + '<thead><tr><th>Exercise</th><th>Duration</th><th>Sets</th><th>Notes</th><th>Date</th><th></th></tr></thead>'
        + '<tbody>' + rows + '</tbody></table>';
}

function filterHistory() {
    var q = document.getElementById('searchInput').value.toLowerCase();
    renderTable(allWorkouts.filter(function(w){ return w.exercise.toLowerCase().indexOf(q) !== -1; }));
}

function deleteWorkout(id) {
    // Try PHP delete
    var xhr = new XMLHttpRequest();
    xhr.open('POST', 'php/delete_workout.php', true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.onload = function() { loadHistory(); };
    xhr.onerror = function() {
        // Fallback: delete from localStorage
        var list = JSON.parse(localStorage.getItem('fitai_workouts') || '[]');
        list = list.filter(function(w){ return (w.workout_id || w.id) !== id; });
        localStorage.setItem('fitai_workouts', JSON.stringify(list));
        loadHistory();
    };
    xhr.send(JSON.stringify({ workout_id: id, user_id: user.id }));
}

function logout() {
    localStorage.removeItem('fitai_user');
    window.location.href = 'index.html';
}