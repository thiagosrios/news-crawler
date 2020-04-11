const reports = require('./helpers/reports'); 
const date = require('./helpers/date');
const page = require('./pages/cnn-brasil');

(async () => {
    const start = new Date();
    await extractPage();
    const duration = date.calculateElapsedTime(start);
    console.log(`Tempo de duração: ${duration}`); 
})();

async function extractPage() {
    try {
        const search = 'covid';
        await page.initialize(search);
        // await page.getResults()
        //     .then((results) => reports.createReportFiles('result', results))
        //     .catch(err => reports.logToFile(err.message));
        
    } catch (error) {
        reports.logToFile(error.message);
    }
}