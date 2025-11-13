// wellness.js
$(function() {
    // Ensure user is logged in
    if (!window.auth.ensureAuthenticated()) return;

    // Load today's wellness data
    window.api.getWellness()
        .then(data => {
            if (data) {
                if (typeof data.sleep === 'number') {
                    $('#sleep-input').val(data.sleep);
                    $('#sleep-result').html(`You tracked <b>${data.sleep} hours</b> of sleep!`);
                }
                if (typeof data.waterIntake === 'number') {
                    $('#water-input').val(data.waterIntake);
                    $('#water-result').html('You tracked <b>' + data.waterIntake + ' L</b> of water today!');
                }
                if (typeof data.steps === 'number') {
                    $('#steps-input').val(data.steps);
                    $('#steps-result').html('You tracked <b>' + data.steps + ' steps</b> today!');
                }
            }
        })
        .catch(err => console.warn('No wellness data found:', err));

    // Water tracking and save
    $('#water-form').on('submit', async function(e) {
        e.preventDefault();
        let val = parseFloat($('#water-input').val());
        if (!isNaN(val)) {
            try {
                await window.api.saveWellness({ waterIntake: val });
                $('#water-result').html('You tracked <b>' + val + ' L</b> of water today!');
                showAlert('Water intake saved!', 'success');
            } catch (err) {
                showAlert('Failed to save water intake', 'danger');
            }
        }
    });

    // Sleep tracking and save (as number)
    $('#sleep-form').on('submit', async function(e) {
        e.preventDefault();
        let val = parseFloat($('#sleep-input').val());
        if (!isNaN(val)) {
            try {
                await window.api.saveWellness({ sleep: val });
                $('#sleep-result').html('You tracked <b>' + val + ' hours</b> of sleep!');
                showAlert('Sleep hours saved!', 'success');
            } catch (err) {
                showAlert('Failed to save sleep hours', 'danger');
            }
        }
    });

    // Steps tracking and save
    $('#steps-form').on('submit', async function(e) {
        e.preventDefault();
        let val = parseInt($('#steps-input').val());
        if (!isNaN(val)) {
            try {
                await window.api.saveWellness({ steps: val });
                $('#steps-result').html('You tracked <b>' + val + ' steps</b> today!');
                showAlert('Steps saved!', 'success');
            } catch (err) {
                showAlert('Failed to save steps', 'danger');
            }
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
