const log = require('./helpers/log'); 
const date = require('./helpers/date');

(() => {
    const search = 'covid';
    const pages = [ 'correio' ]; 
    const start = new Date();

    for (const page of pages) {
        let script = require(`./pages/${page}`);
        script.getResults(search)
            .then(results => logElapsedTime(script.config, start, results))
            .catch(error => log.logError(error));
    }
})();

function logElapsedTime(config, start, results) {
    const duration = date.calculateElapsedTime(start);
    log.logToFile(`Site: ${config.site} - Registros: ${results.length} - Início: ${start.toISOString()} - Duração: ${duration}`, 'info');
}