const log = require('./helpers/log'); 
const date = require('./helpers/date');
const file = require('./helpers/file');
const page = require('./pages/metropole');

(async () => {
    const start = new Date();
    const site = page.config.site;
    const results = await extractPage(site);
    const duration = date.calculateElapsedTime(start);
    log.logToFile(`Site: ${site} - Registros: ${results} - Duração: ${duration}`, 'info');
})();

async function extractPage(site) {
    let total = 0;
    const search = 'covid';
    const last = file.getMoreRecentResult(); 

    // await page.initialize(search)
    //     .catch(error => log.logError(error));

    await page.getResults(search, last)
        .then((results) => { 
            total = results.length;
            if(total) {
                log.createReportFiles(site, results);
            }
        })
        .catch(error => log.logError(error));
    
    return total;
}