/**
 * Insights Engine
 * Generates predictive alerts based on rules
 */

class InsightsEngine {
    static generate(state, rules) {
        const insights = [];
        const km = parseInt(state.km);
        const age = new Date().getFullYear() - parseInt(state.year);

        rules.forEach(rule => {
            let triggered = false;

            if (rule.type === 'mileage') {
                if (rule.modulo) {
                    // Cyclic check (e.g. every 10k)
                    const remainder = km % rule.modulo;
                    // Trigger if within 1000km of the modulo threshold
                    if (km > rule.threshold && (remainder > (rule.modulo - 2000) || remainder < 1000)) {
                        triggered = true;
                    }
                } else if (km > rule.threshold) {
                    triggered = true;
                }
            } else if (rule.type === 'age') {
                if (rule.modulo) {
                    if (age > 0 && age % rule.modulo === 0) triggered = true;
                } else if (age >= rule.threshold) {
                    triggered = true;
                }
            } else if (rule.type === 'fuel') {
                if (state.fuel === rule.value) triggered = true;
            }

            if (triggered) insights.push(rule.message);
        });

        // Always add next service
        const nextService = 10000 - (km % 10000);
        insights.unshift(`Next major service due in ~${nextService.toLocaleString()} km`);

        return insights;
    }
}
