import ApiService from './services/api.service';
import CrawlerHelper from './helpers/crawlerHelper';
import LogHelper from './helpers/logHelper'; 

const self = {

    /**
     * Quantidade de sites para processamento
     */
    sitesToProcess: 0,

    /**
     * Quantidade de sites processados
     */
    sitesProcessed: 0,
    
    /**
     * Determina se o script do site processado é o último, 
     * para encerramento do ciclo de envio de resultados e 
     * finalização da extração de notícias
     */
    verifyLastSiteProcessed: () => { 
        self.sitesProcessed++;
        const lastProcessed = self.sitesToProcess === self.sitesProcessed;
        if(lastProcessed) {
            CrawlerHelper.closeBrowser();
        }
    },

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
    initializeAsync: async (search, fullSearch = null) => {

        const start = new Date();
        const scripts = self.getScripts();        
        let browser = await CrawlerHelper.createBrowser({ headless: true });
        
        for (const script of scripts) {
            let { siteName, target } = script;
            let config = await self.setConfig(target, siteName, search, fullSearch);
            let page = await CrawlerHelper.createAndConfigurePage(config, browser);
            let observable = CrawlerHelper.getResults(page, config);
    
            observable.subscribe({
                next: (value) => self.handleResults(value, search, config), 
                error: (error) => self.handleError(error, browser, page),
                complete: () => self.handleCompleted(start, config)
            });
        }
    },

    /**
     * Executa processamento das notícias de forma síncrona (método de teste devido a erro no servidor)
     * 
     * @param {string} search Termo ser buscado
     * @param {boolean} fullSearch Flag para busca completa nos sites
     */    
    initialize: async (search, fullSearch = null) => {

        const start = new Date();
        const scripts = self.getScripts();        
        let browser = await CrawlerHelper.createBrowser({ headless: true });
        
        for (const script of scripts) {
            let { siteName, target } = script;
            let config = await self.setConfig(target, siteName, search, fullSearch);
            let page = await CrawlerHelper
                .createAndConfigurePage(config, browser)
                .catch((error) => { 
                    console.log(error); 
                    LogHelper.logError(error)
                });
                
            await CrawlerHelper.getResults(page, config);
        }

        LogHelper.logElapsedTime(start, config);
        CrawlerHelper.closeBrowser();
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
        
        self.sitesToProcess = scripts.length;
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
        LogHelper.logError(error);
        CrawlerHelper
            .closePage(browser, page)
            .catch(error => LogHelper.logError(error))
            
        self.verifyLastSiteProcessed();
    },

    /**
     * Tratamento de resultados retornados pelo observable
     * 
     * @param {array} results Array de resultados obtidos na extração
     * @param {string} search Termo pesquisado
     * @param {string} config Objeto de configuração do site
     */
    handleResults: (results, search, config) => {
        let { alias, site } = config;
        config.count += results.length;
        console.log(`${site}: ${config.count} registros extraídos`);
                    
        results.forEach(result => {
            result.subject = search;
        });
        
        ApiService.sendResults(results)
            .then(() => LogHelper.createReportFiles(alias, results));
    },

    /**
     * Método para tratamento da finalização do observable
     * 
     * @param {array} results Array de resultados obtidos na extração
     * @param {string} search Termo pesquisado
     * @param {string} config Objeto de configuração do site
     */
    handleCompleted: (start, config) => {
        LogHelper.logElapsedTime(start, config);
        self.verifyLastSiteProcessed();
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
                    LogHelper.logError(error);    
                });
        }

        return config;
    }
};

const Crawler = self;
export default Crawler;