const reports = require('./helpers/reports'); 
const date = require('./helpers/date');
const extra = require('./pages/extra');
const metro = require('./pages/metro'); 
const correio = require('./pages/correio');

(async () => {
    const start = new Date();
    await extractCorreio();
    const duration = date.calculateElapsedTime(start);
    console.log(`Tempo de duração: ${duration}`); 
})();

async function extractCorreio() {
    try {
        const search = 'covid';
        await correio.initialize(search);
        await correio.getResults()
            .then((results) => reports.createReportFiles('result', results))
            .catch(err => reports.logToFile(err.message));
        
    } catch (error) {
        reports.logToFile(error.message);
    }
}

async function extractMetro() {
    try {
        const search = 'covid';
        await metro.initialize(search);
        await metro.getResults()
            .then((results) => reports.createReportFiles('result', results))
            .catch(err => reports.logToFile(err.message));
        
    } catch (error) {
        reports.logToFile(error.message);
    }
}

async function extractExtra() {
    try {
        const search = 'cerveja';
        await extra.initialize(search);
        await extra.getResults()
            .then((results) => reports.createReportFiles('result', results))
            .catch(err => reports.logToFile(err.message));

    } catch (error) {
        reports.logToFile(error.message);
    }
}