const reports = require('./helpers/reports'); 
const date = require('./helpers/date');
const page = require('./pages/g1');

(async () => {
    const start = new Date();
    await extractPage();
    const duration = date.calculateElapsedTime(start);
    reports.logToFile(`Início: ${start.toISOString()} - Tempo de duração: ${duration}`, 'info');
})();

async function extractPage() {
    const search = 'covid';
    await page.initialize(search)
        .catch(error => reports.logToFile(`Page: G1 | ${error.message}`));

    await page.getResults()
        .then((results) => reports.createReportFiles('result', results))
        .catch(err => reports.logToFile(`Page: G1 | ${err.message}`));
}