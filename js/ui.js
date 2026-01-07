/**
 * UI Controller
 * Handles DOM events and updates
 */

const ui = {
    elements: {},

    cacheDOM: () => {
        ui.elements = {
            form: document.getElementById('estimator-form'),
            brand: document.getElementById('brand'),
            year: document.getElementById('year'),
            km: document.getElementById('km'),
            fuel: document.getElementById('fuel'),
            condition: document.getElementById('condition'),
            btn: document.getElementById('calculate-btn'),

            // Result Areas
            resultPanel: document.getElementById('result-panel'),
            placeholder: document.getElementById('placeholder-state'),

            // Values
            monthlyVal: document.getElementById('monthly-cost'),
            yearlyVal: document.getElementById('yearly-cost'),
            riskBadge: document.getElementById('risk-badge'),

            // Breakdown
            barRoutine: document.getElementById('bar-routine'),
            barWear: document.getElementById('bar-wear'),
            barReplace: document.getElementById('bar-replace'),
            valRoutine: document.getElementById('val-routine'),
            valWear: document.getElementById('val-wear'),
            valReplace: document.getElementById('val-replace'),

            // Insights
            insightsList: document.getElementById('insights-list')
        };
    },

    populateBrands: () => {
        // Sort brands alphabetically
        const sorted = [...appData.baseCosts].sort((a, b) => a.name.localeCompare(b.name));
        sorted.forEach(b => {
            const opt = document.createElement('option');
            opt.value = b.id;
            opt.textContent = b.name;
            ui.elements.brand.appendChild(opt);
        });
    },

    bindEvents: () => {
        ui.elements.form.addEventListener('input', ui.validate);
        ui.elements.form.addEventListener('change', ui.validate);
        ui.elements.btn.addEventListener('click', ui.handleCalculate);
    },

    validate: () => {
        const isValid = ui.elements.brand.value &&
            ui.elements.year.value &&
            ui.elements.km.value &&
            ui.elements.fuel.value &&
            ui.elements.condition.value;

        ui.elements.btn.disabled = !isValid;
    },

    handleCalculate: (e) => {
        e.preventDefault();

        // Update State
        appState = {
            brand: ui.elements.brand.value,
            year: ui.elements.year.value,
            km: ui.elements.km.value,
            fuel: ui.elements.fuel.value,
            condition: ui.elements.condition.value
        };

        // Run Logic
        const result = Estimator.calculate(appState, appData);
        if (!result) return;

        const insights = InsightsEngine.generate(appState, appData.serviceRules);

        // Render
        ui.renderResults(result, insights);
    },

    renderResults: (result, insights) => {
        ui.elements.placeholder.classList.add('hidden');
        ui.elements.resultPanel.classList.remove('hidden');
        ui.elements.resultPanel.classList.add('fade-in');

        // Costs
        ui.animateValue(ui.elements.monthlyVal, result.monthly);
        ui.elements.yearlyVal.textContent = result.yearly.toLocaleString();

        // Badge
        ui.elements.riskBadge.textContent = `${result.level} Risk`;
        ui.elements.riskBadge.className = `badge badge-${result.level.toLowerCase()}`;

        // Breakdown
        ui.updateBar(ui.elements.barRoutine, ui.elements.valRoutine, result.breakdown.routine, result.monthly);
        ui.updateBar(ui.elements.barWear, ui.elements.valWear, result.breakdown.wear, result.monthly);
        ui.updateBar(ui.elements.barReplace, ui.elements.valReplace, result.breakdown.replace, result.monthly);

        // Insights
        ui.elements.insightsList.innerHTML = '';
        insights.forEach(text => {
            const li = document.createElement('div');
            li.className = 'insight-item';
            li.innerHTML = `<span class="icon">💡</span> <span>${text}</span>`;
            ui.elements.insightsList.appendChild(li);
        });
    },

    updateBar: (bar, valLabel, val, total) => {
        const pct = (val / total) * 100;
        bar.style.width = `${pct}%`;
        valLabel.textContent = `$${val.toLocaleString()}`;
    },

    animateValue: (obj, end, duration = 800) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * end).toLocaleString();
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
};

function initUI() {
    ui.cacheDOM();
    ui.populateBrands();
    ui.bindEvents();
}
