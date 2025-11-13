// diet.js
$(function() {
    // Ensure user is logged in
    if (!window.auth.ensureAuthenticated()) return;

    // Load today's diet data
    window.api.getDiet()
        .then(data => {
            if (data && data.meals) {
                mealNames.forEach(meal => {
                    meals[meal] = data.meals.filter(m => m.time === meal);
                });
                renderMeals();
            }
        })
        .catch(err => console.warn('No diet data found:', err));
    // Static food database (sample, can be expanded)
    const foodDB = [
        { name: 'Apple', calories: 52, protein: 0.3, carbs: 14, fats: 0.2 },
        { name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fats: 0.3 },
        { name: 'Egg', calories: 68, protein: 5.5, carbs: 0.6, fats: 4.8 },
        { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fats: 3.6 },
        { name: 'Rice (cooked)', calories: 130, protein: 2.7, carbs: 28, fats: 0.3 },
        { name: 'Broccoli', calories: 34, protein: 2.8, carbs: 7, fats: 0.4 },
        { name: 'Almonds', calories: 579, protein: 21, carbs: 22, fats: 50 },
        { name: 'Milk (1 cup)', calories: 103, protein: 8, carbs: 12, fats: 2.4 },
        { name: 'Oats', calories: 389, protein: 17, carbs: 66, fats: 7 },
        { name: 'Paneer', calories: 265, protein: 18, carbs: 6, fats: 20 },
        { name: 'Chapati', calories: 70, protein: 2.7, carbs: 15, fats: 0.4 },
        { name: 'Tofu', calories: 76, protein: 8, carbs: 1.9, fats: 4.8 },
        { name: 'Fish', calories: 206, protein: 22, carbs: 0, fats: 12 },
        { name: 'Potato', calories: 77, protein: 2, carbs: 17, fats: 0.1 },
        { name: 'Orange', calories: 47, protein: 0.9, carbs: 12, fats: 0.1 },
        { name: 'Peanut Butter', calories: 588, protein: 25, carbs: 20, fats: 50 },
        { name: 'Curd', calories: 98, protein: 11, carbs: 3.4, fats: 4.3 },
        { name: 'Dal (cooked)', calories: 116, protein: 9, carbs: 20, fats: 0.4 },
        { name: 'Paneer Tikka', calories: 150, protein: 10, carbs: 6, fats: 10 },
        { name: 'Idli', calories: 39, protein: 1.6, carbs: 7.4, fats: 0.2 }
    ];

    // Meals structure
    const mealNames = [
        'Breakfast',
        'Morning Snack',
        'Lunch',
        'Evening Snack',
        'Dinner'
    ];
    let meals = {};
    mealNames.forEach(m => meals[m] = []);

    // Render meals
    function renderMeals() {
        let totalCalories = 0, totalProtein = 0, totalCarbs = 0, totalFats = 0;
        let html = '';
        mealNames.forEach(meal => {
            let foods = meals[meal];
            let mealCal = 0;
            html += `<div class="col-md-6 meal-section"><h6>${meal}</h6><ul class="meal-food-list">`;
            foods.forEach((food, idx) => {
                mealCal += food.calories;
                totalCalories += food.calories;
                totalProtein += food.protein;
                totalCarbs += food.carbs;
                totalFats += food.fats;
                html += `<li>${food.name} <span>${food.calories} kcal</span> <span class="remove-food" data-meal="${meal}" data-idx="${idx}">&times;</span></li>`;
            });
            html += `</ul><div class="small text-muted">Meal Calories: <span>${mealCal}</span></div></div>`;
        });
        $('#meals-list').html(html);
        $('#total-calories').text(totalCalories);
        $('#macro-protein').text(totalProtein.toFixed(1));
        $('#macro-carbs').text(totalCarbs.toFixed(1));
        $('#macro-fats').text(totalFats.toFixed(1));
    }

    // Remove food from meal
    // Remove food from meal (confirm)
    $('#meals-list').on('click', '.remove-food', function() {
        let meal = $(this).data('meal');
        let idx = $(this).data('idx');
        const doRemove = () => { meals[meal].splice(idx, 1); renderMeals(); };
        if (window.dialog && window.dialog.confirm) {
            window.dialog.confirm('Delete this food item from the meal?', doRemove, 'Delete Food');
        } else {
            doRemove();
        }
    });

    // Food search
    $('#food-search-form').on('submit', function(e) {
        e.preventDefault();
        let query = $('#food-search').val().trim().toLowerCase();
        if (!query) return;
        let found = foodDB.filter(f => f.name.toLowerCase().includes(query));
        let html = '';
        if (found.length === 0) {
            html = '<div class="alert alert-warning">No food found. Try another name.</div>';
        } else {
            found.forEach(food => {
                html += `<div class="card mb-2 p-2"><b>${food.name}</b> - ${food.calories} kcal | Protein: ${food.protein}g | Carbs: ${food.carbs}g | Fats: ${food.fats}g<br>`;
                html += '<div class="mt-2">Add to: ';
                mealNames.forEach(meal => {
                    html += `<button class="btn btn-outline-success btn-sm ms-1 add-food-btn" data-meal="${meal}" data-food='${JSON.stringify(food)}'>${meal}</button>`;
                });
                html += '</div></div>';
            });
        }
        $('#food-search-result').html(html);
    });

    // Add food to meal
    $('#food-search-result').on('click', '.add-food-btn', function() {
        let meal = $(this).data('meal');
        let food = $(this).data('food');
        if (typeof food === 'string') food = JSON.parse(food);
        meals[meal].push(food);
        renderMeals();
    });

    // Initial render
    renderMeals();

    // Save button (confirm before saving to DB)
    $('#save-diet').on('click', async function() {
        const proceed = async () => {
            const mealsList = [];
            let totalCalories = 0;
            // Convert meals object to array format for DB
            Object.entries(meals).forEach(([time, foods]) => {
                foods.forEach(food => {
                    totalCalories += food.calories;
                    mealsList.push({
                        name: food.name,
                        calories: food.calories,
                        protein: food.protein,
                        carbs: food.carbs,
                        fat: food.fats,
                        time: time
                    });
                });
            });

            try {
                await window.api.saveDiet({
                    meals: mealsList,
                    totalCalories: totalCalories,
                    waterIntake: $('#water-intake').val() || 0
                });
                showAlert('Diet data saved successfully!', 'success');
            } catch (err) {
                showAlert(err.message || 'Failed to save diet data', 'danger');
            }
        };

        if (window.dialog && window.dialog.confirm) {
            window.dialog.confirm('Save diet data to the database?', proceed, 'Save Diet');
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
