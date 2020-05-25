import ApiService from './src/services/api.service';
import crawlerHelper from './src/helpers/crawlerHelper';
import { forkJoin } from 'rxjs';
import logHelper from './src/helpers/logHelper'; 

/**
 * Inicializa captura através da criação de objeto do Browser do Puppeter, 
 * direcionando para acesso à URL espeficada dentro da configuração do site. 
 * Após o carregamento da página, o termo é pesquisado através do submissão no 
 * input ou concatenado com a URL base. 
 * 
 * Em seguida, obtém informações da página através dos seletores e do método 
 * de callback para realizar aextração dos dados em cada página, retornando
 * resultado através do Observable
 */
(async () => {
    await ApiService.verifyAPIStatus()
        .catch(error => {
            logHelper.logError(error);
            throw new Error(error);
        });
        
    const search = 'covid';
    const sites = [ 'bbc', 'cnn', 'correio', 'epoca', 'g1', 'metropole', 'veja' ];
    const start = new Date();
    const observablesArray = [];
    let browser = await crawlerHelper.createBrowser({ headless: true });

    for (const siteName of sites) {
        let target = require(`./src/pages/${siteName}`);
        let config = setConfig(target, siteName, search);
        let { alias, site } = config;

        let page = await crawlerHelper.createAndConfigurePage(config, browser);
        let observable = crawlerHelper.getResults(page, config);

        observable.subscribe({
            next: (value) => {
                if(value) {
                    config.count += value.newResults.length;
                    logHelper.createReportFiles(alias, value);
                    ApiService.sendResults(value.newResults);
                }
            }, 
            error: (err) => { 
                logHelper.logError(err);
                crawlerHelper.closePage(browser, page);
                page = null;
            },
            complete: () => { 
                logHelper.logElapsedTime(start, config.count, site);
            }
        });
        
        observablesArray.push(observable); 
    }
    
    handleObservables(observablesArray);
})();

/**
 * Configura objeto config 
 * 
 * @param {Object} target Objeto do script/site 
 * @param {string} siteName Nome do site
 * @param {string} search Termo  ser buscado
 * @returns {string} Objeto config
 */
function setConfig(target, siteName, search) {
    let config = target.config; 
    config.count = 0;
    config.search = (siteName === "veja") ? 'coronavirus' : search; 
    config.url = (config.inputSearch) ? config.url : `${config.url}${config.search}`;
    config.extractFunction = target.extractResults;

    return config;
}

/**
 * Identifica eventos dos observables gerados a partir 
 * da obtenção de resultados, tratando de forma geral  
 * o encerramento e tratamento de erros para todas as 
 * instâncias criadas
 * 
 * @param {Array} observablesArray Array de Observable para uso no forkJoin
 */
function handleObservables(observablesArray) {
    const observables = forkJoin(observablesArray);
    observables.subscribe({
        error: (err) => {
            logHelper.logError(err);
            crawlerHelper.closeBrowser();
        },
        complete: () => { 
            crawlerHelper.closeBrowser();
        }
    });
}