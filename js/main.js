/**
 * Main Application Entry Point
 * Handles Data Loading and Initialization
 */

let appData = {
    baseCosts: [],
    multipliers: {},
    serviceRules: []
};

// State
let appState = {
    brand: null,
    year: null,
    km: null,
    fuel: null,
    condition: null
};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await loadData();
        initUI(); // Defined in ui.js
        console.log('App Initialized');
    } catch (e) {
        console.error('Failed to load data:', e);
        // Fallback for local file usage without server
        alert('Note: To load JSON configuration, please run this project on a local server (e.g. Live Server). Data loading failed.');
    }
});

async function loadData() {
    const [costsRes, multRes, rulesRes] = await Promise.all([
        fetch('./data/baseCosts.json'),
        fetch('./data/multipliers.json'),
        fetch('./data/serviceRules.json')
    ]);

    appData.baseCosts = await costsRes.json();
    appData.multipliers = await multRes.json();
    appData.serviceRules = await rulesRes.json();
}
