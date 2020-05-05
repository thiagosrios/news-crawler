(async () => {
    const search = 'covid';
    const pages = [ 'veja' ]; 

    for (const page of pages) {
        let script = require(`./src/pages/${page}`);
        await script.getResults(search);
    }
})();