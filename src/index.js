const logHelper = require('./helpers/log'); 
const dateHelper = require('./helpers/date');
const ResultsEvents = require('./events/results-events');

(() => {
    const search = 'covid';
    const pages = [ 'veja' ]; 
    const start = new Date();
    
    const event = new ResultsEvents(); 
    event.on('results', (alias, event) => {
        const message = `Processando resultados de: ${alias}. Quantidade de registros: ${event.length}`
        console.log(message); 
        logHelper.createReportFiles(alias, event);
    });

    for (const page of pages) {
        let script = require(`./pages/${page}`);
        script.getResults(search, event)
            .then(results => logElapsedTime(script.config, start, results))
            .catch(error => logHelper.logError(error));
    }
})();

function logElapsedTime(config, start, results) {
    const duration = dateHelper.calculateElapsedTime(start);
    logHelper.logToFile(`Site: ${config.site} - Registros: ${results.length} - Início: ${start.toISOString()} - Duração: ${duration}`, 'info');
}