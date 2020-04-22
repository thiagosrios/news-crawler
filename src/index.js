const log = require('./helpers/log'); 
const date = require('./helpers/date');
const file = require('./helpers/file');
const page = require('./pages/metropole');

(async () => {
    const start = new Date();
    const config = page.config;
    const results = await extractPage(config);
    const duration = date.calculateElapsedTime(start);
    log.logToFile(`Site: ${config.site} - Registros: ${results} - Início: ${start.toISOString()} - Duração: ${duration}`, 'info');
})();

async function extractPage(config) {
    let total = 0;
    const search = 'covid';
    const last = file.getMoreRecentResult(config.alias); 
    
    await page.getResults(search, last)
        .then(result => { 
            total = result 
        })
        .catch(error => log.logError(error));
    
    return total;
}