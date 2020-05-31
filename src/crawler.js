import ApiService from './services/api.service';
import crawlerHelper from './helpers/crawlerHelper';
import { forkJoin } from 'rxjs';
import logHelper from './helpers/logHelper'; 

const Crawler = {

    /**
     * Inicializa captura através da criação de objeto do Browser do Puppeter, direcionando
     * para acesso à URL espeficada dentro da configuração de cada script de site. Após o 
     * carregamento da página, o termo é pesquisado através do submissão no input ou 
     * concatenado com a URL base. 
     * 
     * Em seguida, obtém informações da página através dos seletores e do método 
     * de callback para realizar aextração dos dados em cada página, retornando
     * resultado através do Observable
     * 
     * @param {string} search Termo ser buscado
     * @param {boolean} fullSearch Flag para busca completa nos sites
     */
    initialize: async (search, fullSearch = null) => {

        const scripts = Crawler.getScripts();
        const start = new Date();
        const observablesArray = [];
        let browser = await crawlerHelper.createBrowser({ headless: true });

        for (const script of scripts) {
            let { siteName, target } = script;
            let config = await Crawler.setConfig(target, siteName, search, fullSearch);
            let { alias, site } = config;
            
            let page = await crawlerHelper.createAndConfigurePage(config, browser);
            let observable = crawlerHelper.getResults(page, config);
    
            observable.subscribe({
                next: (value) => {
                    if(value) {
                        config.count += value.newResults.length;
                        Crawler.handleResults(value.newResults, search, alias)
                    }
                }, 
                error: Crawler.handleError,
                complete: () => logHelper.logElapsedTime(start, config.count, site)
            });
            
            observablesArray.push(observable); 
        }

        Crawler.handleObservables(observablesArray);
    },

    /**
     * Retorna array de scripts usados na captura das páginas
     * 
     * @returns {Array} Array de objetos contendo os scripts para as páginas da captura de notícias
     */
    getScripts: () => {
        let scripts = [];
        const sites = [ 'cnn', 'correio', 'epoca', 'g1', 'metropole', 'bbc', 'veja' ];
        for (const siteName of sites) {
            let target = require(`./pages/${siteName}`);
            scripts.push({ siteName, target });
        }

        return scripts;
    },

    /**
     * Tratamento de erros do observable
     * 
     * @param {object} error Objeto retornado pelo observable
     * @param {object} browser Objeto Browser usado na captura
     * @param {objeto} page Objeto da página/tab usada para carregamento do site 
     */
    handleError: (error, browser, page) => {
        logHelper.logError(error);
        crawlerHelper.closePage(browser, page)
            .catch(error => {
                console.log(error);
                logHelper.logError(error) 
            });
    },

    /**
     * Adiciona termo pesquisado aos objetos do array
     * e envia para inclusão na API
     * 
     * @param {array} results Array de resultados obtidos na extração
     * @param {string} search Termo pesquisado
     */
    handleResults: (results, search, alias) => {
        results.forEach(result => {
            result.subject = search;
        });
        
        ApiService.sendResults(results)
            .then(() => logHelper.createReportFiles(alias, results));
    },

    /**
     * Configura objeto config para uso no crawlerHelper 
     * 
     * @param {Object} target Objeto do script/site 
     * @param {string} siteName Nome do site
     * @param {string} search Termo ser buscado
     * @param {boolean} fullSearch Flag para busca completa nos sites
     * @returns {string} Objeto config
     */
    setConfig: async (target, siteName, search, fullSearch) => {
        let config = target.config; 
        config.count = 0;
        config.search = (siteName === "veja") ? 'coronavirus' : search; 
        config.url = (config.inputSearch) ? config.url : `${config.url}${config.search}`;
        config.extractFunction = target.extractResults;
        if(!fullSearch) {
            config.lastResults = await ApiService
                .findLatestResults(config.alias)
                .catch(error => {
                    logHelper.logError(error);    
                });
        }

        return config;
    },

    /**
     * Identifica eventos dos observables gerados a partir 
     * da obtenção de resultados, tratando de forma geral  
     * o encerramento e tratamento de erros para todas as 
     * instâncias criadas
     * 
     * @param {Array} observablesArray Array de Observable para uso no forkJoin
     */
    handleObservables: (observablesArray) => {
        const observables = forkJoin(observablesArray);
        observables.subscribe({
            error: (err) => {
                logHelper.logError(err);
            },
            complete: () => { 
                crawlerHelper.closeBrowser();
            }
        });

    }
};

export default Crawler;