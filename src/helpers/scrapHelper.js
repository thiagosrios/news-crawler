import { Observable } from "rxjs"; 
import puppeteer from 'puppeteer';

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
     * Retorna nova instância do browser e cria page para acesso da url e inicialização do processo de scrap
     * 
     * @param {object} config Objeto com configuração para criação do objeto browser, 
     * contendo url, modo e site, além de outras propriedades usadas durante o processo
     * 
     * @returns {object} Retorna objeto com a instância do browser e page através da biblioteca puppeteer
     */
    createBrowser: async (config) => {
        try {
            console.log(`Criando Browser`);
            const { headless } = config;
            const configuration = config ? config : { headless }; 
            self.browser = self.browser === null ? await puppeteer.launch(configuration) : self.browser;

            return self.browser;
        } catch (error) {
            self.closeBrowser();
            throw error;
        }
    },

    createAndConfigurePage: async (config, browser) => {
        const { url, site, search, selectors } = config;
        console.log(`${site}: Configurando página e indo para o site`); 
        
        const page = await self.newPageWithNewContext(browser); 
        await Promise.all([
            page.setViewport({ width: 1360, height: 1080 }),
            page.setUserAgent(AGENTS),
            page.goto(url, IDLE)
        ]);

        if(config.inputSearch !== 'undefined' && config.inputSearch) {
            await scrapHelper.inputSearch(page, search, selectors.searchInput);
        }

        return page;
    },

    /**
     * Retorna instância de page a partir do contexto do browser 
     */
    newPageWithNewContext: async (browser) => {
        const { browserContextId } = await browser._connection.send('Target.createBrowserContext');
        const { targetId } = await browser._connection.send('Target.createTarget', { url: 'about:blank', browserContextId });
        const targetInfo = { targetId }
        const client = await browser._connection.createSession(targetInfo);
        const page = await browser.newPage({ context: 'another-context' }, client, browser._ignoreHTTPSErrors, browser._screenshotTaskQueue);
        page.browserContextId = browserContextId;

        return page;
    }, 

    /**
     * Encerra instância do browser utilizado 
     */
    closeBrowser: async () => {
        console.log("Encerrando Browser");
        if(self.browser !== null) {
            await self.browser.close(); 
        }
    }, 

    /**
     * Encerra instância da página utilizada 
     */
    closePage: async (browser, page) => {
        try {
            if (page.browserContextId !== 'undefined') {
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
     */
    waitPageRender: async (page) => {
        console.log("Esperando página ser carregada");
        await page.waitForNavigation(IDLE); 
    },

    /**
     * Obtém total de resultados pesquisados
     * 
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
     * @param {string} selector Nome do seletor para identificação do elemento
     * @returns {objeto} Retorna element handle da biblioteca puppeteer
     */
    getSelector: async (page, selector, site) => {
        try {
            console.log(`${site}: Buscando seletor '${selector}'`);
            await page.waitFor(selector);
            const element = await page.$$(selector);

            return element;
        } catch (error) {
            throw new Error(error);
        }
    },

    /**
     * Espera seletor ser rendererizado na página e manipula lista para 
     * exclusão de duplicatadas
     * 
     * @param {string} listSelector Nome do seletor para identificação da lista
     * @param {object} extractFunction Nome do callback usado para extração de resultados
     * @param {Array} previousResults Lista de resultados anteriores para exclusão de duplicatas
     * @returns {Array} Nova lista com os resultados processados
     */
    handleResults: async (page, listSelector, extractFunction, previousResults) => {
        try {
            await page.waitFor(listSelector, { visible: true, waitLoad: true });
            let newResults = await self.parseResults(page, listSelector, extractFunction); 
            newResults = self.removeDuplicates(newResults, previousResults);
    
            return newResults;
        } catch (error) {
            throw new Error(error);
        }
    },

    /**
     * Método usado em conjunto getResults, realizando a extração dos elementos da página
     * através do seletor e do método informado como callback através do parâmetro extractFunction 
     * 
     * @param {string} selector Nome do seletor para listagem dos elementos
     * @param {object} extractFunction Callback usado para fazer a extração dos elementos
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
    removeDuplicates: (newResults, lastResults) => {
        let results = []; 
        
        if(newResults !== null && lastResults !== null) {
            results = newResults.filter(item => !lastResults.some(other => item.title === other.title));
        } else {
            results = newResults;
        }

        return results; 
    },

    /**
     * Obtém resultados extraídos e identificados na página, retornando um array
     * com os objetos estruturados com as informações
     * 
     * @param {object} config Objeto contendo a configuração para leitura da página
     * @returns {Observable} Retorna observable para consumo de resultados das extracões
     */
    getResults: (page, config) => {
        try {
            let results = []; 
            let existContent = true; 

            // Cria variáveis usadas no loop a partir do objeto config
            const { button, list } = config.selectors;
            const { alias, type, extractFunction, site } = config;

            return Observable.create(async subject => {
                do {
                    let newResults = await self.handleResults(page, list, extractFunction, results);
                    results = [ ...results, ...newResults ];
                    console.log(`${site}: Total de ${results.length} resultados`); 
                    subject.next({ alias, newResults }); 
                    
                    if(newResults.length > 0 && results.length < 30) {
                        console.log(`${site}: ${newResults.length} registros extraídos`); 
                        await self.loadNextResults(page, type, button, site);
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
     * @param {string} type Tipo navegação da página para carregamento de resultados
     * @param {string} buttonSelector Nome do seletor do botão para click
     */
    loadNextResults: async (page, type, buttonSelector, site) => {
        if(type === 'pagination') {
            const nextButton = await self.getSelector(page, buttonSelector, site)
                .catch(error => { 
                    console.log(error);
                });
            if(nextButton) {
                await page.$eval(buttonSelector, el => el.click());
            }
        } else {
            await self.scrollPage(page);
        }

        await page.waitFor(TIME_TO_WAIT);
    }
}

const scrapHelper = self; 
export default scrapHelper;