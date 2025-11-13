// Dashboard with real-time data and visualizations
$(function() {
    // --- Calculation functions replicated from calculators.js ---
    function calcBMI(weight, height) {
        if (!weight || !height) return null;
        var h = parseFloat(height) / 100;
        var w = parseFloat(weight);
        if (h > 0 && w > 0) return w / (h * h);
        return null;
    }

    function calcBMR(weight, height, age, gender) {
        if (!weight || !height || !age || !gender) return null;
        var w = parseFloat(weight);
        var h = parseFloat(height);
        var a = parseInt(age);
        if (gender === 'male') {
            return 10 * w + 6.25 * h - 5 * a + 5;
        } else {
            return 10 * w + 6.25 * h - 5 * a - 161;
        }
    }

    function calcTDEE(bmr, activityLevel) {
        if (!bmr || !activityLevel) return null;
        var activity = 1.2;
        switch (activityLevel) {
            case 'light': activity = 1.375; break;
            case 'moderate': activity = 1.55; break;
            case 'very': activity = 1.725; break;
            case 'extra': activity = 1.9; break;
        }
        return bmr * activity;
    }

    function calcBodyFatBMI(gender, bmi, age) {
        if (!gender || !bmi || !age) return null;
        if (gender === 'male') return 1.20 * bmi + 0.23 * age - 16.2;
        else return 1.20 * bmi + 0.23 * age - 5.4;
    }

    function getBodyFatCategory(gender, bf) {
        if (!gender || bf == null) return '';
        if (gender === 'male') {
            if (bf < 6) return 'Essential fat';
            if (bf < 14) return 'Athletes';
            if (bf < 18) return 'Fitness';
            if (bf < 25) return 'Average';
            return 'Obese';
        } else {
            if (bf < 14) return 'Essential fat';
            if (bf < 21) return 'Athletes';
            if (bf < 25) return 'Fitness';
            if (bf < 32) return 'Average';
            return 'Obese';
        }
    }
    // Ensure user is logged in
    if (!window.auth.ensureAuthenticated()) return;

    const user = window.auth.getCurrentUser();
    if (!user) return;

    // Show loading state
    $('#loading').show();
    $('#dashboard-content').addClass('loading');

    // Format date for charts
    function formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    // Create or update charts
    let calorieChart, workoutChart, wellnessChart;

    function initCharts() {
        // Calorie intake chart
        const calorieCtx = document.getElementById('calorieChart').getContext('2d');
        calorieChart = new Chart(calorieCtx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Calories Consumed',
                    data: [],
                    backgroundColor: 'rgba(75, 192, 192, 0.2)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Calories (kcal)'
                        }
                    }
                }
            }
        });

        // Workout progress chart
        const workoutCtx = document.getElementById('workoutChart').getContext('2d');
        workoutChart = new Chart(workoutCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Calories Burned',
                    data: [],
                    borderColor: 'rgba(255, 99, 132, 1)',
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Calories Burned'
                        }
                    }
                }
            }
        });

        // Wellness overview chart
        const wellnessCtx = document.getElementById('wellnessChart').getContext('2d');
        wellnessChart = new Chart(wellnessCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Sleep Hours',
                        data: [],
                        borderColor: 'rgba(54, 162, 235, 1)',
                        backgroundColor: 'rgba(54, 162, 235, 0.2)',
                        yAxisID: 'y'
                    },
                    {
                        label: 'Mood Rating',
                        data: [],
                        borderColor: 'rgba(255, 206, 86, 1)',
                        backgroundColor: 'rgba(255, 206, 86, 0.2)',
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Sleep Hours'
                        }
                    },
                    y1: {
                        beginAtZero: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Mood (1-10)'
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                }
            }
        });
    }

    // Initialize charts
    initCharts();

    // Load dashboard data
    window.api.get('/dashboard/' + user.email)
        .then(data => {
            // --- BMI ---
            let bmi = '--';
            if (data.body && data.body.weight && data.body.height) {
                let bmiVal = calcBMI(data.body.weight, data.body.height);
                if (bmiVal) bmi = bmiVal.toFixed(1);
            }
            $('#bmi-value').text(bmi);

            // --- TDEE ---
            let tdee = '--';
            if (data.body && data.body.weight && data.body.height && data.body.age && data.body.gender && data.body.activityLevel) {
                let bmr = calcBMR(data.body.weight, data.body.height, data.body.age, data.body.gender);
                let tdeeVal = calcTDEE(bmr, data.body.activityLevel);
                if (tdeeVal) tdee = Math.round(tdeeVal);
            }
            $('#tdee-value').text(tdee);

            // --- Calories Eaten vs Burned ---
            let caloriesEaten = '--', caloriesBurned = '--';
            if (data.diet && data.diet.latest && data.diet.latest.totalCalories) {
                caloriesEaten = data.diet.latest.totalCalories;
            }
            if (data.workout && data.workout.latest && data.workout.latest.caloriesBurned) {
                caloriesBurned = data.workout.latest.caloriesBurned;
            }
            let calText = caloriesEaten !== '--' && caloriesBurned !== '--'
                ? caloriesEaten + ' / ' + caloriesBurned + ' kcal'
                : '--';
            $('#calories-value').text(calText);

            // --- Steps, Water, Sleep (from wellness table) ---
            let steps = '--', water = '--', sleep = '--';
            if (data.wellness && data.wellness.latest) {
                if (typeof data.wellness.latest.steps === 'number') steps = data.wellness.latest.steps;
                if (typeof data.wellness.latest.waterIntake === 'number') water = data.wellness.latest.waterIntake + ' L';
                if (typeof data.wellness.latest.sleep === 'number') sleep = data.wellness.latest.sleep + ' hrs';
            }
            $('#steps-value').text(steps);
            $('#water-value').text(water);
            $('#sleep-value').text(sleep);

            // --- Weekly Progress ---
            try {
                const daySet = new Set();
                const pushDates = arr => arr.forEach(d => { if(d && d.date) daySet.add(new Date(d.date).toDateString()); });
                pushDates(data.diet.history || []);
                pushDates(data.workout.history || []);
                pushDates(data.wellness.history || []);
                const daysTracked = Math.min(7, daySet.size);
                const percent = Math.round((daysTracked / 7) * 100);
                $('#weekly-progress').css('width', percent + '%').attr('aria-valuenow', percent).text(percent + '%');
            } catch (e) {
                console.warn('Failed to compute weekly progress', e);
            }
        })
        .catch(err => {
            console.error('Failed to load dashboard data:', err);
            if (window.dialog && typeof window.dialog.error === 'function') {
                dialog.error('Failed to load dashboard data. Please try refreshing the page.');
            } else {
                alert('Failed to load dashboard data. Please try refreshing the page.');
            }
        })
        .finally(() => {
            // Hide loading state
            $('#loading').hide();
            $('#dashboard-content').removeClass('loading');
        });
});
