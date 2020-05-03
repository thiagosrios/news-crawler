(() => {
    const search = 'covid';
    const pages = [ 'g1' ]; 
    // const start = new Date();

    for (const page of pages) {
        let script = require(`./src/pages/${page}`);
        script.getResults(search);
    }
})();