const log = require('./helpers/log'); 
const date = require('./helpers/date');
const comparable = require('./helpers/comparable');
const page = require('./pages/metropole');

(async () => {
    const start = new Date();
    await extractPage();
    const duration = date.calculateElapsedTime(start);
    log.logToFile(`Carga de notícias ${page.site} - Início: ${start.toISOString()} - Tempo de duração: ${duration}`, 'info');
})();

async function extractPage() {
    const search = 'covid';
    await page.initialize(search)
        .catch(error => log.logError(error));

    await page.getResults()
        .then((results) => { 
            const data = results.sort(comparable.sortByDateDesc);
            log.createReportFiles('result', data);
        })
        .catch(error => log.logError(error));
}