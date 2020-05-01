// import logHelper from './src/helpers/log'; 

(() => {
    const search = 'covid';
    const pages = [ 'cnn' ]; 
    // const start = new Date();

    for (const page of pages) {
        let script = require(`./src/pages/${page}`);
        script.getResults(search);
    }
})();