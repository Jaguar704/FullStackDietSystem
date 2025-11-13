// workout.js
$(function() {
    // Ensure user is logged in
    if (!window.auth.ensureAuthenticated()) return;

    // Load today's workout data
    window.api.getWorkout()
        .then(data => {
            if (data && data.exercises) {
                sessions = data.exercises.map(ex => ({
                    name: ex.name,
                    calories: ex.duration * 5, // rough estimate
                    type: ex.reps ? 'reps' : 'time',
                    value: ex.reps || ex.duration,
                    mult: ex.reps || (ex.duration / 30) // normalize to 30-min blocks
                }));
                renderSessions();
            }
        })
        .catch(err => console.warn('No workout data found:', err));
    // Static workout database (sample, can be expanded)
    const workoutDB = [
        { name: 'Running (30 min)', calories: 300 },
        { name: 'Walking (30 min)', calories: 120 },
        { name: 'Cycling (30 min)', calories: 250 },
        { name: 'Swimming (30 min)', calories: 220 },
        { name: 'Yoga (45 min)', calories: 180 },
        { name: 'Push-ups (15 min)', calories: 80 },
        { name: 'Jump Rope (15 min)', calories: 200 },
        { name: 'HIIT (20 min)', calories: 250 },
        { name: 'Dancing (30 min)', calories: 150 },
        { name: 'Strength Training (30 min)', calories: 180 },
        { name: 'Rowing Machine (20 min)', calories: 160 },
        { name: 'Elliptical (30 min)', calories: 210 },
        { name: 'Stair Climber (20 min)', calories: 140 },
        { name: 'Pilates (45 min)', calories: 170 },
        { name: 'Football (60 min)', calories: 400 },
        { name: 'Badminton (30 min)', calories: 120 },
        { name: 'Basketball (30 min)', calories: 220 },
        { name: 'Table Tennis (30 min)', calories: 90 },
        { name: 'Squats (15 min)', calories: 70 },
        { name: 'Plank (10 min)', calories: 40 }
    ];

    // Sessions structure
    let sessions = [];

    // Render sessions
    function renderSessions() {
        let totalBurned = 0;
        let maxBurned = 0;
        let html = '';
        if (sessions.length === 0) {
            html = '<div class="text-muted">No workouts added yet.</div>';
        } else {
            html += `<div class="col-md-12 session-section"><ul class="session-list">`;
            sessions.forEach((workout, idx) => {
                totalBurned += workout.calories * (workout.mult || 1);
                if ((workout.calories * (workout.mult || 1)) > maxBurned) maxBurned = workout.calories * (workout.mult || 1);
                let extra = '';
                if (workout.type === 'reps') {
                    extra = ` | <span>${workout.value || 1} reps</span>`;
                } else if (workout.type === 'time') {
                    extra = ` | <span>${workout.value || 1} min</span>`;
                }
                html += `<li>${workout.name} <span>${workout.calories * (workout.mult || 1)} kcal${extra}</span> <span class="remove-session" data-idx="${idx}">&times;</span></li>`;
            });
            html += `</ul></div>`;
        }
        $('#sessions-list').html(html);
        $('#total-burned').text(totalBurned);
        $('#total-workouts').text(sessions.length);
        $('#max-burned').text(maxBurned);
    }

    // Remove workout from session (with confirmation)
    $('#sessions-list').on('click', '.remove-session', function() {
        let idx = $(this).data('idx');
        const doRemove = () => { sessions.splice(idx, 1); renderSessions(); };
        if (window.dialog && window.dialog.confirm) {
            window.dialog.confirm('Delete this workout session?', doRemove, 'Delete Session');
        } else {
            doRemove();
        }
    });

    // Workout search
    $('#workout-search-form').on('submit', function(e) {
        e.preventDefault();
        let query = $('#workout-search').val().trim().toLowerCase();
        if (!query) return;
        let found = workoutDB.filter(w => w.name.toLowerCase().includes(query));
        let html = '';
        if (found.length === 0) {
            html = '<div class="alert alert-warning">No workout found. Try another name.</div>';
        } else {
            found.forEach(workout => {
                html += `<div class="card mb-2 p-2"><b>${workout.name}</b> - ${workout.calories} kcal<br>`;
                html += `<div class="mt-2">`;
                html += `<select class="form-select form-select-sm d-inline w-auto workout-type-select" data-workout='${JSON.stringify(workout)}'>`;
                html += `<option value="default">Default</option>`;
                html += `<option value="reps">Reps</option>`;
                html += `<option value="time">Minutes</option>`;
                html += `</select> `;
                html += `<input type="number" class="form-control form-control-sm d-inline w-auto workout-value-input ms-1" min="1" value="1" style="width:70px;display:none;">`;
                html += `<button class="btn btn-outline-success btn-sm ms-2 add-workout-btn" data-workout='${JSON.stringify(workout)}'>Add to Session</button></div></div>`;
            });
        }
        $('#workout-search-result').html(html);
    });

    // Show/hide value input based on dropdown
    $('#workout-search-result').on('change', '.workout-type-select', function() {
        let val = $(this).val();
        let $input = $(this).siblings('.workout-value-input');
        if (val === 'default') {
            $input.hide();
        } else {
            $input.show();
            $input.attr('placeholder', val === 'reps' ? 'Reps' : 'Minutes');
        }
    });

    // Add workout to session
    $('#workout-search-result').on('click', '.add-workout-btn', function() {
        let $parent = $(this).closest('.mt-2');
        let workout = $(this).data('workout');
        if (typeof workout === 'string') workout = JSON.parse(workout);
        let type = $parent.find('.workout-type-select').val();
        let value = parseInt($parent.find('.workout-value-input').val()) || 1;
        let mult = 1;
        if (type === 'reps' || type === 'time') mult = value;
        sessions.push({ ...workout, type, value, mult });
        renderSessions();
    });

    // Initial render
    renderSessions();

    // Save button (confirm before saving to DB)
    $('#save-workout').on('click', async function() {
        const proceed = async () => {
            let totalDuration = 0;
            let totalCalories = 0;
            
            // Convert sessions to exercises array for DB
            const exercises = sessions.map(session => {
                const duration = session.type === 'time' ? session.value : 15; // default 15 min for rep-based
                totalDuration += duration;
                totalCalories += session.calories * session.mult;
                
                return {
                    name: session.name,
                    sets: 1,
                    reps: session.type === 'reps' ? session.value : null,
                    duration: session.type === 'time' ? session.value : null,
                    weight: null // could add weight input in UI later
                };
            });

            try {
                await window.api.saveWorkout({
                    exercises,
                    totalDuration,
                    caloriesBurned: totalCalories
                });
                showAlert('Workout data saved successfully!', 'success');
            } catch (err) {
                showAlert(err.message || 'Failed to save workout data', 'danger');
            }
        };

        if (window.dialog && window.dialog.confirm) {
            window.dialog.confirm('Save workout data to the database?', proceed, 'Save Workout');
        } else {
            await proceed();
        }
    });

    function showAlert(msg, type = 'danger') {
        const alert = $('<div>')
            .addClass('alert alert-' + type)
            .text(msg);
        $('#alerts').html(alert);
        setTimeout(() => alert.fadeOut(), 3000);
    }
});
