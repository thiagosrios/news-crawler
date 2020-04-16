const log = require('./helpers/log'); 
const date = require('./helpers/date');
const comparable = require('./helpers/comparable');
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
    
    await page.initialize(search)
        .catch(error => log.logError(error));

    await page.getResults()
        .then((results) => { 
            total = results.length;
            if(total) {
                const data = results.sort(comparable.sortByDateDesc);
                log.createReportFiles('result', data);
            }
        })
        .catch(error => log.logError(error));
    
    return total;
}