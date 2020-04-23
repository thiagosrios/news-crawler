const logHelper = require('./helpers/log'); 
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
            .then(results => logHelper.logElapsedTime(start, script.config.site, results))
            .catch(error => logHelper.logError(error));
    }
})();