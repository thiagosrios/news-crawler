// import ResultsEvents from './events/results-events';
// import logHelper from './helpers/log'; 

(() => {
    const search = 'covid';
    const pages = [ 'cnn' ]; 
    // const start = new Date();
    
    // const event = new ResultsEvents(); 
    // event.on('results', (alias, event) => {
    //     const message = `Processando resultados de: ${alias}. Quantidade de registros: ${event.length}`
    //     console.log(message); 
    //     logHelper.createReportFiles(alias, event);
    // });

    for (const page of pages) {
        let script = require(`./pages/${page}`);
        script.getResults(search);
    }
})();