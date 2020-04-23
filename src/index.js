const log = require('./helpers/log'); 
const date = require('./helpers/date');
const page = require('./pages/correio');

(async () => {
    const start = new Date();
    const config = page.config;
    const results = await extractPage(config);
    const duration = date.calculateElapsedTime(start);
    log.logToFile(`Site: ${config.site} - Registros: ${results} - Início: ${start.toISOString()} - Duração: ${duration}`, 'info');
})();

async function extractPage() {
    let total = 0;
    const search = 'covid';
        
    await page.getResults(search)
        .then(result => { 
            total = result 
        })
        .catch(error => log.logError(error));
    
    return total;
}