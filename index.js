// Helpers
const reports = require('./helpers/reports'); 
const date = require('./helpers/date');

// Pages
const extra = require('./pages/extra');
const metro = require('./pages/metro'); 
const correio = require('./pages/correio');

(async () => {
    const search = 'covid';
    const start = new Date();

    // await metro.initialize(search);
    // await metro.getResults()
    //     .then((results) => reports.createReportFiles('result', results))
    //     .catch(err => { console.log(err); return false; });
    
    await correio.initialize(search);
    await correio.getResults()
        .then((results) => reports.createReportFiles('result', results))
        .catch(err => { console.log(err); return false; });

    const duration = date.calculateElapsedTime(start);
    console.log(`Tempo de duração: ${duration}`); 
})();

// (async () => {
//     const search = 'cerveja';
//     const start = new Date(); 

//     try {
//         await extra.initialize(search);
//         await extra.getResults()
//             .then((results) => reports.createReportFiles('result', results))
//             .catch(err => { console.log(err); return false; });
    
//         const duration = date.calculateElapsedTime(start);
//         console.log(`Tempo de duração: ${duration}`);

//     } catch (error) {
//         throw error; 
//     }
// })();