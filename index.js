import logHelper from './src/helpers/logHelper'; 
import scrapHelper from './src/helpers/scrapHelper';

/**
 * Inicializa captura através da criação de objeto do Borwser do Puppeter, 
 * direcionando para acesso à URL espeficada dentro da config do site. 
 * Após o carregamento página, o termo a ser pesquisado (se a flag inputSearch, 
 * for igual a TRUE, o termo é digitado no input e o evento de enter é executado). 
 * Em seguida, obtém informações da página através dos seletores e do método 
 * de callback para realizar aextração dos dados em cada página, retornando
 * resultado através do Observable
 */
(async () => {
    const search = 'covid';
    const sites = [ 'bbc', 'cnn', 'correio', 'epoca', 'g1', 'metropole', 'veja' ];
    const start = new Date();
    const browser = await scrapHelper.createBrowser({ headless: true });

    for (const siteName of sites) {
        let site = require(`./src/pages/${siteName}`);
        let count = 0;
        let config = site.config; 
        config.search = (siteName === "veja") ? 'coronavirus' : search; 
        config.url = (config.inputSearch) ? config.url : `${config.url}${config.search}`;
        config.extractFunction = site.extractResults;
        let page = await scrapHelper.createAndConfigurePage(config, browser);

        // eslint-disable-next-line no-unused-vars
        let observable = scrapHelper.getResults(page, config)
            .subscribe(
                (next) => {
                    if(next) {
                        count += next.newResults.length;
                        logHelper.createReportFiles(config.alias, next);
                    }
                }, 
                (error) => { 
                    scrapHelper.closePage(browser, page);
                    logHelper.logError(error)
                },
                () => { 
                    scrapHelper.closePage(browser, page);
                    logHelper.logElapsedTime(start, count, config.site);
                }
            );
    }
})();