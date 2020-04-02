const metro = require('./metro'); 
const reports = require('./reports'); 

(async () => {
    const search = 'pearl jam';
    await metro.initialize(search);

    await metro.getResults()
        .then((results) => reports.createReportFiles('result', results))
        .catch(err => { console.log(err); return false; });
})();