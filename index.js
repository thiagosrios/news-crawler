(async () => {
    const search = 'covid';
    const pages = [ 'cnn', 'g1' ]; 

    for (const page of pages) {
        let script = require(`./src/pages/${page}`);
        await script.getResults(search);
    }
})();