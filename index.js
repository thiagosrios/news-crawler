const metro = require('./news/metro'); 
const extra = require('./products/extra');
const reports = require('./reports'); 
const moment = require('moment');

(async () => {
    const search = 'covid';
    const start = moment();

    await metro.initialize(search);
    await metro.getResults()
        .then((results) => reports.createReportFiles('result', results))
        .catch(err => { console.log(err); return false; });
    
    console.log(start.startOf('hour').fromNow());
})();

// (async () => {
//     const search = 'cerveja';
//     const inicio = new moment(); 
//     await extra.initialize(search);

//     await extra.getResults()
//         .then((results) => reports.createReportFiles('result', results))
//         .catch(err => { console.log(err); return false; });

//     const fim = moment().startOf(inicio).fromNow();
//     console.log(fim);
// })();