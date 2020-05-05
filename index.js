(async () => {
    const search = 'covid';
    const pages = [ 'bbc', 'cnn', 'correio', 'epoca', 'g1', 'metropole', 'veja' ]; 

    for (const page of pages) {
        let script = require(`./src/pages/${page}`);
        await script.getResults(search);
    }
})();