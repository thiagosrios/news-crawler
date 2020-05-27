import { Observable } from "rxjs"; 
import puppeteer from 'puppeteer';

const defaultLaunchConfig = { 
    args: [ 
        '--no-sandbox', 
        '--disable-setuid-sandbox', 
        '--disable-dev-shm-usage' 
    ] 
}; 
const IDLE = { waitLoad: true, waitNetworkIdle: true }; 
const AGENTS = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/73.0.3683.75 Safari/537.36";
const TIME_TO_WAIT = 3000;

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
        try {
            const { url, site, search, selectors } = config;
            console.log(`${site}: Configurando página e indo para o site`); 
            
            const page = await self.newPageWithNewContext(browser); 
            await Promise.all([
                page.setViewport({ width: 1360, height: 1080 }),
                page.setUserAgent(AGENTS),
                page.goto(url, IDLE)
            ]);
    
            if(config.inputSearch !== 'undefined' && config.inputSearch) {
                await crawlerHelper.inputSearch(page, search, selectors.searchInput);
            }
    
            return page;
        } catch (error) {
            self.closeBrowser();
            throw new Error(`Erro ao criar página a partir de instância do browser`);
        }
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
        try {
            if (page.browserContextId !== 'undefined' && browser.isConnected()) {
                const context = { browserContextId: page.browserContextId }
                await browser._connection.send('Target.disposeBrowserContext', context);
            } 
            await page.close();
        } catch (error) {
            throw new Error(error);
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
        try {
            console.log("Realizando busca na página");
            await page.waitFor(inputSelector);
            await page.type(inputSelector, search);
            await page.keyboard.press('Enter');
            await self.waitPageRender(page);
        } catch (error) {
            throw new Error(error);
        }
    },

    /**
     * Espera carregamento da página para navegação
     * 
     * @param {Object} page Objeto Page espera da navegação
     */
    waitPageRender: async (page) => {
        console.log("Esperando página ser carregada");
        await page.waitForNavigation(IDLE); 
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
            page.waitFor(TIME_TO_WAIT)
        ]);
    },

    /**
     * Retorna instância de element handle através do seletor informado
     * 
     * @param {Object} page Objeto Page para busca do seletor
     * @param {string} selector Nome do seletor para identificação do elemento
     * @returns {Object} Retorna element handle da biblioteca puppeteer
     */
    getSelector: async (page, selector, site) => {
        try {
            let element = null;
            if(!page._isClosed) {
                console.log(`${site}: Buscando seletor '${selector}'`);
                await page.waitForSelector(selector);
                element = await page.$(selector);
            }

            return element;
        } catch (error) {
            throw new Error(error);
        }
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
        try {
            let newResults = null;
            if(page !== null) {
                await page.waitForSelector(listSelector);
                newResults = await self.parseResults(page, listSelector, extractFunction); 
                newResults = self.compareResults(newResults, previousResults);
            } 

            return newResults;
        } catch (error) {
            throw new Error(error);
        }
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
    getResults: (page, config) => {
        try {
            let results = []; 
            let existContent = true; 

            // Cria variáveis usadas no loop a partir do objeto config
            const { alias, type, extractFunction, site, lastResults } = config;
            const { button, list } = config.selectors;

            return Observable.create(async subject => {
                
                do {
                    let newResults = await self
                        .handleResults(page, list, extractFunction, results)
                        .catch(error => subject.error(error));
                        
                    subject.next({ alias, newResults }); 
                    let existentResults = self.findEqualResults(newResults, lastResults); 
                    
                    if(!existentResults && newResults && newResults.length > 0) {
                        results = [ ...results, ...newResults ];
                        console.log(`${site}: ${newResults.length} registros extraídos`); 
                        console.log(`${site}: Total de ${results.length} resultados`); 
                        await self.loadNextResults(page, type, button, site)
                            .catch(error => subject.error(error));                            
                    } else {
                        existContent = false;
                        subject.complete();
                        break; 
                    }
    
                } while(existContent);

            });

        } catch (error) {
            throw new Error(error); 
        }
    }, 

    /**
     * Método auxiliar para carregamento de novos resultados, seja por paginação ou scroll
     * 
     * @param {Object} page Instância de page para busca e carregamento de resultados
     * @param {string} type Tipo navegação da página para carregamento de resultados
     * @param {string} buttonSelector Nome do seletor do botão para click
     */
    loadNextResults: async (page, type, buttonSelector, site) => {
        if(type === 'pagination') {
            const nextButton = await self.getSelector(page, buttonSelector, site);
            if(nextButton) {
                await page.$eval(buttonSelector, el => el.click());
            }
        } else {
            await self.scrollPage(page);
        }

        await page.waitFor(TIME_TO_WAIT);
    }
}

const crawlerHelper = self; 
export default crawlerHelper;