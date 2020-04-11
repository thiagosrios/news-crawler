const reports = require('./helpers/reports'); 
const date = require('./helpers/date');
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