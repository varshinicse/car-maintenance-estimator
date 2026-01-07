/**
 * Estimator Engine
 * Pure logic for cost calculation
 */

class Estimator {
    static calculate(state, data) {
        const { brand, year, km, fuel, condition } = state;
        const brandData = data.baseCosts.find(b => b.id === brand);

        if (!brandData || !year || !km || !fuel || !condition) return null;

        const currentYear = new Date().getFullYear();
        const carAge = Math.max(0, currentYear - parseInt(year));

        // Multipliers
        const ageFactor = 1 + (carAge * data.multipliers.ageMultiplierPerYear);
        const kmFactor = 1 + ((parseInt(km) / 10000) * data.multipliers.kmMultiplierPer10k);
        const condFactor = data.multipliers.condition[condition] || 1.0;
        const fuelFactor = data.multipliers.fuel[fuel] || 1.0;

        // Base Calc
        let rawCost = brandData.baseMaintenance * ageFactor * kmFactor * condFactor * fuelFactor;

        // Rounding
        const monthly = Math.round(rawCost);
        const yearly = monthly * 12;

        // Classification
        let level = 'Low';
        if ((carAge > 6 && km > 80000) || condition === 'poor' || monthly > 1500) {
            level = 'High';
        } else if (carAge > 3 || km > 40000 || condition === 'average') {
            level = 'Moderate';
        }

        // Breakdown Logic (Approximate)
        let routinePct = 0.60;
        let wearPct = 0.30;
        let replacePct = 0.10;

        // Dynamic Shift
        if (carAge > 5) { routinePct -= 0.1; replacePct += 0.1; }
        if (condition === 'poor') { replacePct += 0.15; routinePct -= 0.15; }

        // Normalize
        const total = routinePct + wearPct + replacePct;

        return {
            monthly,
            yearly,
            level,
            breakdown: {
                routine: Math.round(monthly * (routinePct / total)),
                wear: Math.round(monthly * (wearPct / total)),
                replace: Math.round(monthly * (replacePct / total))
            }
        };
    }
}
