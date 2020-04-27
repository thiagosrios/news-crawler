// import logHelper from './helpers/log'; 

(() => {
    const search = 'covid';
    const pages = [ 'correio' ]; 
    // const start = new Date();

    for (const page of pages) {
        let script = require(`./pages/${page}`);
        script.getResults(search);
    }
})();