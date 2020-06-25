import { Observable } from "rxjs"; 
import puppeteer from 'puppeteer';
import ApiService from '../services/api.service';
import LogHelper from './logHelper'; 

const defaultLaunchConfig = { 
    args: [ 
        '--no-sandbox', 
        '--disable-setuid-sandbox', 
        '--disable-dev-shm-usage' 
    ] 
};

const browserAgents = [
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_1)',
    'AppleWebKit/537.36 (KHTML, like Gecko)',
    'Chrome/73.0.3683.75 Safari/537.36'
];

const IDLE = { waitLoad: true, waitNetworkIdle: true, timeout: 0 }; 
const TIMEOUT = { timeout: 0 };
const TIME_TO_WAIT = 3000;
const AGENTS = browserAgents.join(" ");

/**
 * Fornece métodos gerais através da criação de objetos browser e page 
 * através da biblioteca puppeteer para uso geral nas classes de scrap  
 */
const self = {
    browser: null,
    page: null,

    /**
     * Retorna nova instância do Browser para inicialização do processo de scrap
     * 
     * @param {Object} config Objeto com configuração para criação do objeto browser
     * @returns {Object} Retorna objeto com a instância do Browser
     */
    createBrowser: async (config) => {
        try {
            console.log(`Criando Browser`);
            let configuration = defaultLaunchConfig;
            if(config) {
                configuration.headless = config.headless;
            } 
            
            self.browser = self.browser === null 
                ? await puppeteer.launch(configuration) : self.browser;

            return self.browser;
        } catch (error) {
            self.closeBrowser();
            throw error;
        }
    },

    /**
     * Cria página inicializando objeto Page com novo identificador de contexto, 
     * vinculado ao contexto do Browser usado para carregamento das páginas
     * 
     * @param {Object} browser Objeto do Browser instanciado
     * @returns {Object} Retorna objeto Page com novo contexto vinculado ao browser
     */
    newPageWithNewContext: async (browser) => {
        try {
            const { browserContextId } = await browser._connection.send('Target.createBrowserContext');
            const { targetId } = await browser._connection.send('Target.createTarget', { url: 'about:blank', browserContextId });
            const targetInfo = { targetId }
            const client = await browser._connection.createSession(targetInfo);
            const page = await browser.newPage({ context: 'another-context' }, client, browser._ignoreHTTPSErrors, browser._screenshotTaskQueue);
            page.browserContextId = browserContextId;
    
            return page;
        } catch (error) {
            throw new Error('Erro ao criar instância de página em novo contexto');
        }
    }, 

    /**
     * Obtém nova instância e configura objeto Page, 
     * adicionando busca de termo se houver input de busca
     * 
     * @param {Object} config Objeto de configuração do site 
     * @param {Object} browser Instância do browser para vinculação da page
     * @returns {Object} Objeto Page com novo contexto vinculado ao browser
     */
    createAndConfigurePage: async (config, browser) => {
        const { url, site, search, selectors } = config;
        console.log(`${site}: Configurando página e indo para o site`); 
        
        const page = await browser.newPage()
            .catch((error) => {
                LogHelper.logError(error);
                self.closeBrowser();
            });

        await Promise.all([
            page.setViewport({ width: 1360, height: 1080 }),
            page.setUserAgent(AGENTS),
            page.goto(url, IDLE).catch(error => self.handleError(error, page))
        ]);

        if(config.inputSearch !== 'undefined' && config.inputSearch) {
            await CrawlerHelper
                .inputSearch(page, search, selectors.searchInput)
                .catch(error => self.handleError(error, page));
        }

        return page;
    },

    /**
     * Encerra instância do browser 
     */
    closeBrowser: async () => {
        try {
            console.log("Encerrando Browser");
            if(self.browser !== null && self.browser.isConnected()) {
                await self.browser.close(); 
                self.browser = null;
            }
        } catch (error) {
            throw new Error(error.message);
        }
    }, 

    /**
     * Encerra instância de Page 
     * 
     * @param {Object} browser Objeto Browser vinculado à página
     * @param {Object} page Objeto Page para encerramento
     */
    closePage: async (browser, page) => {
        if (page && browser && page.browserContextId !== 'undefined' && browser.isConnected()) {
            const context = { browserContextId: page.browserContextId }
            await browser._connection.send('Target.disposeBrowserContext', context);
            await page.close();
        } 
    },

    /**
     * Realiza busca do termo escrevendo o valor no input declarado pelo seletor, 
     * disparando o evento de busca no site através da ativação da tecla ENTER
     * 
     * @param {Object} page Objeto Page para inclusão da busca
     * @param {string} search Termo a ser pesquisado
     * @param {string} inputSelector Nome do seletor onde o texto será adicionado para pesquisa
     */
    inputSearch: async (page, search, inputSelector) => {
        console.log("Realizando busca na página");
        
        await page.waitFor(inputSelector);
        await page.type(inputSelector, search);
        await page.keyboard.press('Enter');
        await self.waitPageRender(page)
            .catch(error => self.handleError(error, page));
    },

    /**
     * Espera carregamento da página para navegação
     * 
     * @param {Object} page Objeto Page espera da navegação
     */
    waitPageRender: async (page) => {
        console.log("Esperando página ser carregada");
        
        await page.waitForNavigation(IDLE)
            .catch(error => self.handleError(error, page));
    },

    /**
     * Obtém total de resultados pesquisados
     * 
     * @param {Object} page Objeto Page para busca do seletor
     * @param {string} selector String do seletor a ser buscado
     * @returns {Number} Quantidade de registros a ser manipulado no script
     */
    getTotalOfResults: async (page, selector) => {
        let total = 0; 
        await page.waitFor(selector);
        const element = await page.$eval((selector),(node => node.innerText.trim()));
        
        if (element !== "") {
            const matches = element.replace(/\./, '').match(/\d+/g).map(Number); 
            total = matches.length && !isNaN(matches[0]) ? matches[0] : total;                
        }

        return total;
    },

    /**
     * Executa rolagem da página para permitir a captura de mais informações 
     * através da função de scrollHeight 
     * 
     * @param {Object} page Instância de Page para realizar scroll na página 
     */
    scrollPage: async (page) => {
        console.log("Executando scrolldown na página");
        let previousHeight = await page.evaluate('document.body.scrollHeight');

        await Promise.all([
            page.evaluate('window.scrollTo(0, document.body.scrollHeight)'),
            page.waitForFunction(`document.body.scrollHeight > ${previousHeight}`),
            page.waitFor(TIME_TO_WAIT).catch(error => self.handleError(error, page))
        ]);
    },

    /**
     * Retorna instância de element handle através do seletor informado
     * 
     * @param {Object} page Objeto Page para busca do seletor
     * @param {string} selector Nome do seletor para identificação do elemento
     * @returns {Object} Retorna element handle da biblioteca puppeteer
     */
    getSelector: async (page, selector) => {
        let element = null;
        if(!page._isClosed) {
            await page.waitForSelector(selector, TIMEOUT);
            element = await page.$(selector)
                .catch(error => self.handleError(error, page));
        }

        return element;
    },

    /**
     * Espera seletor ser rendererizado na página e manipula lista para 
     * exclusão de duplicatadas
     * 
     * @param {Object} page Objeto Page para busca dos seletores
     * @param {string} listSelector Nome do seletor para identificação da lista
     * @param {Object} extractFunction Nome do callback usado para extração de resultados
     * @param {Array} previousResults Lista de resultados anteriores para exclusão de duplicatas
     * @returns {Array} Nova lista com os resultados processados
     */
    handleResults: async (page, listSelector, extractFunction, previousResults) => {
        let newResults = null;
        if(page !== null) {
            await page.waitForSelector(listSelector, TIMEOUT)
                .then(async () => {
                    newResults = await self.parseResults(page, listSelector, extractFunction); 
                    newResults = self.compareResults(newResults, previousResults);
                })
                .catch(error => self.handleError(error, page));
        } 

        return newResults;
    },

    /**
     * Método usado em conjunto getResults, realizando a extração dos elementos da página
     * através do seletor e do método informado como callback através do parâmetro extractFunction 
     * 
     * @param {Object} page Objeto Page para busca do seletor
     * @param {string} selector Nome do seletor para listagem dos elementos
     * @param {Object} extractFunction Callback usado para fazer a extração dos elementos
     * @returns {Array} Lista de registros extraídos
     */
    parseResults: async (page, selector, extractFunction) => {
        let elements = await page.$$(selector); 
        let results = await extractFunction(elements);

        return results;
    },

    /**
     * Remove duplicatas do array de registros a partir da comparação de listas
     * 
     * @param {object} newResults  Array de resultados recentes para tratamento 
     * @param {object} lastResults Array com últimos registrados processados
     * @returns {object} Array de registros filtrados
     */
    compareResults: (newResults, lastResults) => {
        let results = []; 
        
        if(newResults !== null && lastResults !== null && lastResults !== 'undefined') {
            results = newResults.filter(item => !lastResults.some(other => item.title === other.title));
        } else {
            results = newResults;
        }

        return results; 
    },

    /**
     * Compara listas de resultados para determinar se os resultados foram 
     * previamente processados, interrompendo o ciclo do Observable
     * 
     * @param {object} newResults  Array de resultados recentes para tratamento 
     * @param {object} lastResults Array com últimos registrados enviados para a API
     * @returns {boolen} Valor indicativo para interrupção do processamento e extração 
     */
    findEqualResults: (newResults, lastResults) => {
        let results = []; 
        
        if(!newResults || !lastResults) {
            return false; 
        } else if (newResults.length && lastResults.length) {
            results = newResults.filter(item => lastResults.some(other => item.title === other.title));
        }

        return results.length > 0; 
    },

    /**
     * Obtém resultados extraídos e identificados na página, retornando um array
     * com os objetos estruturados com as informações
     * 
     * @param {Object} page Instância de page para busca e carregamento de resultados
     * @param {Object} config Objeto contendo a configuração para leitura da página
     * @returns {Observable} Retorna observable para consumo de resultados das extracões
     */
    getResultsAsync: (page, config) => {
        let results = []; 
        let existContent = true; 
        let newResultsToProcess = false; 
        let duplicatedResults = false;

        // Cria variáveis usadas no loop a partir do objeto config
        const { type, extractFunction, lastResults, site } = config;
        const { button, list } = config.selectors;

        return Observable.create(async subject => {
            
            do {
                let newResults = await self
                    .handleResults(page, list, extractFunction, results)
                    .catch(error => subject.error(error));
                
                if(newResults) {
                    subject.next(newResults); 
                    duplicatedResults = self.findEqualResults(newResults, lastResults); 
                    newResultsToProcess = newResults && newResults.length > 0;                                                   
                    if(!duplicatedResults && newResultsToProcess) {
                        results = [ ...results, ...newResults ];
                        await self.loadNextResults(page, type, button)
                            .catch(error => subject.error(error)); 
                    } else {
                        console.log(`${site}: Encerrando processamento`);
                        existContent = false;
                        break;
                    }
                } else {
                    console.log(`${site}: Encerrando processamento`);
                    existContent = false;
                    break;
                }
                
            } while(existContent);
            
            subject.complete();
        });
    }, 

    /**
     * Obtém resultados extraídos e identificados na página, retornando um array
     * com os objetos estruturados com as informações
     * 
     * @param {Object} page Instância de page para busca e carregamento de resultados
     * @param {Object} config Objeto contendo a configuração para leitura da página
     */
    getResults: async (page, config) => {
        let results = []; 
        let existContent = true; 
        let newResultsToProcess = false; 
        let duplicatedResults = false;

        // Cria variáveis usadas no loop a partir do objeto config
        const { type, extractFunction, lastResults, site, search } = config;
        const { button, list } = config.selectors;

        do {
            let newResults = await self
                .handleResults(page, list, extractFunction, results)
                .catch(error => self.handleError(error, page));
            
            if(newResults) {
                duplicatedResults = self.findEqualResults(newResults, lastResults); 
                newResultsToProcess = newResults && newResults.length > 0;                                                   
                
                if(!duplicatedResults && newResultsToProcess) {
                    results = [ ...results, ...newResults ];
                    self.sendResults(newResults, search, config);
                    await self.loadNextResults(page, type, button)
                        .catch(error => self.handleError(error, page));

                } else {
                    existContent = false;
                    break;
                }
            } else {
                existContent = false;
                break;
            }
            
        } while(existContent);

        console.log(`${site}: Processamento encerrado`);
        await page.close();
    }, 

    /**
     * Método auxiliar para carregamento de novos resultados, seja por paginação ou scroll
     * 
     * @param {Object} page Instância de page para busca e carregamento de resultados
     * @param {string} type Tipo navegação da página para carregamento de resultados
     * @param {string} buttonSelector Nome do seletor do botão para click
     */
    loadNextResults: async (page, type, buttonSelector) => {
        if(type === 'pagination') {
            const nextButton = await self.getSelector(page, buttonSelector);
            if(nextButton) {
                await page.$eval(buttonSelector, el => el.click());
            }
        } else {
            await self.scrollPage(page);
        }

        await page.waitFor(TIME_TO_WAIT);
    },

    /**
     * Tratamento de erros
     * 
     * @param {object} error Objeto retornado pelo observable
     * @param {objeto} page Objeto da página/tab usada para carregamento do site 
     */
    handleError: async (error, page) => {
        LogHelper.logError(error);
        if(page !== 'undefined') {
            await page.close()
                .catch(error => LogHelper.logError(error));
        }
    },

    /**
     * Tratamento de resultados retornados pelo observable
     * 
     * @param {array} results Array de resultados obtidos na extração
     * @param {string} search Termo pesquisado
     * @param {string} config Objeto de configuração do site
     */
    sendResults: (results, search, config) => {
        let { alias, site } = config;
        config.count += results.length;
        console.log(`${site}: ${config.count} registros extraídos`);
                    
        results.forEach(result => {
            result.subject = search;
        });
        
        ApiService.sendResults(results)
            .then(() => LogHelper.createReportFiles(alias, results));
    }
}

const CrawlerHelper = self; 
export default CrawlerHelper;