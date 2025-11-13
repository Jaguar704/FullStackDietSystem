// calculators.js
$(function() {
    // BMI Calculator
    $('#bmi-form').on('submit', function(e) {
        e.preventDefault();
        var h = parseFloat($('#bmi-height').val()) / 100;
        var w = parseFloat($('#bmi-weight').val());
        if (h > 0 && w > 0) {
            var bmi = w / (h * h);
            var cat = '';
            if (bmi < 18.5) cat = 'Underweight';
            else if (bmi < 25) cat = 'Normal';
            else if (bmi < 30) cat = 'Overweight';
            else cat = 'Obese';
            $('#bmi-result').html('Your BMI: <b>' + bmi.toFixed(1) + '</b> (' + cat + ')');
        }
    });

    // BMR & TDEE Calculator (Mifflin-St Jeor)
    $('#bmr-form').on('submit', function(e) {
        e.preventDefault();
        var age = parseInt($('#bmr-age').val());
        var gender = $('#bmr-gender').val();
        var w = parseFloat($('#bmr-weight').val());
        var h = parseFloat($('#bmr-height').val());
        var activity = parseFloat($('#bmr-activity').val());
        var bmr = 0;
        if (gender === 'male') {
            bmr = 10 * w + 6.25 * h - 5 * age + 5;
        } else {
            bmr = 10 * w + 6.25 * h - 5 * age - 161;
        }
        var tdee = bmr * activity;
        $('#bmr-result').html('BMR: <b>' + Math.round(bmr) + ' kcal</b><br>TDEE: <b>' + Math.round(tdee) + ' kcal</b>');
    });

    // Macros Calculator (calculator.net logic)
    $('#macros-form').on('submit', function(e) {
        e.preventDefault();
        // Collect inputs
        var age = parseInt($('#macros-age').val());
        var gender = $('#macros-gender').val();
        var height = parseFloat($('#macros-height').val());
        var weight = parseFloat($('#macros-weight').val());
        var activity = parseFloat($('#macros-activity').val());
        var goal = $('#macros-goal').val();
        var bodyfat = parseFloat($('#macros-bodyfat').val());
        // Calculate BMR (Mifflin-St Jeor)
        var bmr = gender === 'male'
            ? 10 * weight + 6.25 * height - 5 * age + 5
            : 10 * weight + 6.25 * height - 5 * age - 161;
        // If body fat is provided, use Katch-McArdle
        if (!isNaN(bodyfat)) {
            var lbm = weight * (1 - bodyfat / 100);
            bmr = 370 + (21.6 * lbm);
        }
        var tdee = bmr * activity;
        // BMI
        var bmi = weight / Math.pow(height/100, 2);
        // Calorie recommendations
        var calOptions = {
            maintain: { label: 'Maintain Weight', cal: tdee, pct: 100 },
            mild_loss: { label: 'Mild Weight Loss (0.25 kg/week)', cal: tdee - 250, pct: Math.round((tdee-250)/tdee*100) },
            loss: { label: 'Weight Loss (0.5 kg/week)', cal: tdee - 500, pct: Math.round((tdee-500)/tdee*100) },
            mild_gain: { label: 'Mild Gain (0.25 kg/week)', cal: tdee + 250, pct: Math.round((tdee+250)/tdee*100) },
            gain: { label: 'Weight Gain (0.5 kg/week)', cal: tdee + 500, pct: Math.round((tdee+500)/tdee*100) },
            fast_gain: { label: 'Fast Gain (1 kg/week)', cal: tdee + 1000, pct: Math.round((tdee+1000)/tdee*100) }
        };
        // Macro splits (calculator.net default)
        function macroSplit(calories, goal) {
            var p=0.3, c=0.4, f=0.3;
            if (goal === 'mild_loss' || goal === 'loss') { p=0.4; c=0.4; f=0.2; }
            if (goal === 'mild_gain' || goal === 'gain' || goal === 'fast_gain') { p=0.3; c=0.5; f=0.2; }
            return {
                pro: Math.round((calories * p) / 4),
                carb: Math.round((calories * c) / 4),
                fat: Math.round((calories * f) / 9)
            };
        }
        var selected = calOptions[goal];
        var macros = macroSplit(selected.cal, goal);
    // Result HTML (calculator.net style)
    var html = '';
    html += '<div class="card mb-3 p-3">';
    html += '<h5 class="text-success">' + selected.label + '</h5>';
    html += '<div class="mb-2">' + Math.round(selected.cal) + ' Calories/day</div>';
    html += '<div class="row g-2 text-center">';
    html += '<div class="col"><div class="card p-2"><b>Protein</b><br>' + macros.pro + ' g</div></div>';
    html += '<div class="col"><div class="card p-2"><b>Carbs</b><br>' + macros.carb + ' g</div></div>';
    html += '<div class="col"><div class="card p-2"><b>Fats</b><br>' + macros.fat + ' g</div></div>';
    html += '</div>';
    html += '</div>';
    $('#macros-result').html(html);
    });

    // Body Fat Calculator (US Navy + BMI method + extra info)
    function calcBodyFatNavy(gender, waist, neck, height, hip) {
        if (gender === 'male') {
            return 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
        } else {
            return 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.22100 * Math.log10(height)) - 450;
        }
    }
    function calcBodyFatBMI(gender, bmi, age) {
        if (gender === 'male') return 1.20 * bmi + 0.23 * age - 16.2;
        else return 1.20 * bmi + 0.23 * age - 5.4;
    }
    function getBodyFatCategory(gender, bf) {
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
    $('#bodyfat-gender').on('change', function() {
        if ($(this).val() === 'female') {
            $('#bodyfat-hip-group').show();
            $('#bodyfat-hip').attr('required', true);
        } else {
            $('#bodyfat-hip-group').hide();
            $('#bodyfat-hip').removeAttr('required');
        }
    });
    $('#bodyfat-form').on('submit', function(e) {
        e.preventDefault();
        var gender = $('#bodyfat-gender').val();
        var age = parseInt($('#bodyfat-age').val());
        var weight = parseFloat($('#bodyfat-weight').val());
        var height = parseFloat($('#bodyfat-height').val());
        var waist = parseFloat($('#bodyfat-waist').val());
        var neck = parseFloat($('#bodyfat-neck').val());
        var hip = gender === 'female' ? parseFloat($('#bodyfat-hip').val()) : 0;
        // US Navy method
        var bf = calcBodyFatNavy(gender, waist, neck, height, hip);
        // BMI method
        var bmi = weight / Math.pow(height/100, 2);
        var bf_bmi = calcBodyFatBMI(gender, bmi, age);
        // Fat mass, lean mass
        var fat_mass = weight * (bf/100);
        var lean_mass = weight - fat_mass;
        // Category
        var cat = getBodyFatCategory(gender, bf);
        $('#bodyfat-result').html(
            '<div class="row g-2 text-center">'
            +'<div class="col"><div class="card p-2"><b>Body Fat (US Navy)</b><br>'+bf.toFixed(1)+'%</div></div>'
            +'<div class="col"><div class="card p-2"><b>Body Fat (BMI)</b><br>'+bf_bmi.toFixed(1)+'%</div></div>'
            +'<div class="col"><div class="card p-2"><b>Fat Mass</b><br>'+fat_mass.toFixed(1)+' kg</div></div>'
            +'<div class="col"><div class="card p-2"><b>Lean Mass</b><br>'+lean_mass.toFixed(1)+' kg</div></div>'
            +'<div class="col"><div class="card p-2"><b>Category</b><br>'+cat+'</div></div>'
            +'</div>'
        );
    });
});
