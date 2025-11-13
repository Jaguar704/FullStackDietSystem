// Body tracking page script
$(function() {
    // Ensure user is logged in
    if (!window.auth.ensureAuthenticated()) return;
    
    const form = $('#body-form');
    const alertEl = $('#alert');
    
    function showAlert(msg, type = 'danger') {
        alertEl.removeClass().addClass('alert alert-' + type).text(msg).show();
    }
    
    // Load existing data
    window.api.getBody()
        .then(data => {
            if (!data) return;
            // Fill form with existing data
            Object.keys(data).forEach(key => {
                const input = form.find(`[name="${key}"]`);
                if (input.length && key !== 'email' && key !== '_id' && key !== '__v' && key !== 'date') {
                    input.val(data[key]);
                }
            });
            showAlert('Loaded your last saved data', 'info');
        })
        .catch(err => console.warn('No existing body data:', err));
    
    // Handle form submission
    form.on('submit', async function(e) {
        e.preventDefault();
        alertEl.hide();
        
        // Get all form data
        const data = {};
        form.serializeArray().forEach(item => {
            data[item.name] = item.value;
        });
        
        // Calculate BMI if height and weight are present
        if (data.height && data.weight) {
            const heightM = parseFloat(data.height) / 100; // cm to m
            const weightKg = parseFloat(data.weight);
            data.bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
        }
        
        try {
            await window.api.saveBody(data);
            showAlert('Body data saved successfully!', 'success');
        } catch (err) {
            showAlert(err.message || 'Failed to save body data');
        }
    });
});
