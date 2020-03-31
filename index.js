const metro = require('./metro'); 

(async () => {
    await metro.initialize();

    let results = await metro.getResults('corona')
        .then((results) => console.log(results))
        .catch(err => { console.log(err); return false; });
})();