const log = require('./helpers/log'); 
const date = require('./helpers/date');
const file = require('./helpers/file');
const page = require('./pages/correio');

(async () => {
    const start = new Date();
    const results = await extractPage();
    const duration = date.calculateElapsedTime(start);
    log.logToFile(`Site: ${page.site} - Registros: ${results} - Duração: ${duration}`, 'info');
})();

async function extractPage() {
    const search = 'covid';
    let total = 0;
    const last = file.getMoreRecentResult(); 

    await page.initialize(search)
        .catch(error => log.logError(error));

    await page.getResults(last)
        .then((results) => { 
            total = results.length;
            if(total) {
                log.createReportFiles('result', results);
            }
        })
        .catch(error => log.logError(error));
    
    return total;
}