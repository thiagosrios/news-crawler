const puppeteer = require('puppeteer');
const logHelper = require('./log');
const IDLE = { waitLoad: true, waitNetworkIdle: true }; 
const AGENTS = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/73.0.3683.75 Safari/537.36";
const DELAY_SCROLL = 300;
const TIME_TO_WAIT = 2000;

/**
 * Fornece métodos gerais através da criação de objetos browser e page 
 * através da biblioteca puppeteer para uso geral nas classes de scrap  
 */
const self = {
    browser: null,
    page: null,

    /**
     * Retorna nova instância do browser e cria page para
     * acesso da url e inicialização do processo de scrap
     * 
     * @param {string} url Endereço a ser carregado pelo novo browser instanciado
     * @param {object} config Objeto com configuração para criação do objeto browser
     * @returns {object} Retorna objeto com a instância do browser e page através da biblioteca puppeteer
     */
    createBrowserAndSetPage: async (url, config) => {
        // Cria objetos browser e page
        const configuration = config ? config : { headless: true }; 
        self.browser = await puppeteer.launch(configuration);
        self.page = await self.browser.newPage(); 
        self.page.setViewport({ width: 1360, height: 1080 });
        self.page.setUserAgent(AGENTS);
        self.page.setDefaultNavigationTimeout(0);

        // Configura página a ser acessada
        await self.page.goto(url, IDLE);

        return self;
    },

    /**
     * Realiza busca do termo escrevendo o valor no input declarado pelo seletor, 
     * disparando o evento de busca no site através da ativação da tecla ENTER
     * 
     * @param {string} search Termo a ser pesquisado
     * @param {string} inputSelector Nome do seletor onde o texto será adicionado para pesquisa
     */
    typeSearch: async (search, inputSelector) => {
        await self.page.type(inputSelector, search);
        await self.page.keyboard.press('Enter');
        await self.waitPageRender(); 
    }, 

    /**
     * Encerra instância do browser utilizado 
     */
    closeBrowser: async () => {
        await self.page.close();
        await self.browser.close(); 
    }, 

    /**
     * Adiciona espera para página ser totalmente carregada
     */
    waitPageRender: async () => {
        await self.page.waitForNavigation(IDLE); 
    },

    /**
     * Obtém total de resultados pesquisados
     * 
     * @param {string} selector String do seletor a ser buscado
     * @returns {Number} Quantidade de registros a ser manipulado no script
     */
    getTotalOfResults: async (selector) => {
        let total = 0; 
        const element = await self.page.$eval((selector),(node => node.innerText.trim()));
        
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
    scrollPage: async () => {
        let previousHeight = await self.page.evaluate('document.body.scrollHeight');
        await self.page.evaluate('window.scrollTo(0, document.body.scrollHeight)');
        await self.page.waitForFunction(`document.body.scrollHeight > ${previousHeight}`);
        await self.page.waitFor(DELAY_SCROLL); 
    },

    /**
     * Obtém resultados extraídos e identificados na página, retornando um array
     * com os objetos estruturados com as informações
     * 
     * @param {object} config Objeto contendo a configuração para leitura da página
     * @returns {number} Quantidade de resultados capturados
     */
    getResults: async (config) => {
        
        try {
            let count = 0; 
            let existContent = true; 
            
            // Cria variáveis usadas no loop a partir do objeto config
            const { button, list } = config.selectors;
            const { alias, type, extractFunction, resultsPerPage, lastResult } = config;

            // Variável para controle do último registro da lista
            let lastOnTheList = null; 

            do {
                let results = await self.parseResults(list, extractFunction); 
                results = self.filterResults(lastResult, lastOnTheList, results); 
                lastOnTheList = results.length === 0 ? null : results[results.length-1];
                logHelper.createReportFiles(alias, results);
                count += results.length; 
                
                const nextButton = await self.page.$(button);
                if(nextButton && results.length >= resultsPerPage) {
                    if(type === 'pagination') {
                        await nextButton.click();
                        await self.page.waitFor(TIME_TO_WAIT);
                    } else {
                        await self.scrollPage();
                    }
                } else {
                    existContent = false;
                    break; 
                }

            } while(existContent);             
            
            self.closeBrowser();
            return count; 

        } catch (error) {
            self.closeBrowser();
            throw error; 
        }
    },

    /**
     * Obtém resultados extraídos e identificados na página, retornando 
     * um array com os objetos estruturados com as informações 
     * 
     * @param {object} config Objeto contendo a configuração para leitura da página
     * @returns {Array} Lista de resultados obtidos do site
     */
    getResultsWithInfiniteScroll: async (config) => {
        let results = 0; 
        let existContent = false; 
        
        try {
            const { button, list } = config.selectors;
            const { alias, extractFunction, lastResult, resultsPerPage } = config;
            do {
                let new_results = await self.parseResults(list, lastResult, extractFunction);
                results += new_results.length;
                logHelper.createReportFiles(alias, new_results);
                
                existContent = await self.hasFinishResults(button);
                if(existContent && results.length >= resultsPerPage) {
                    await self.scrollPage();
                } else {
                    existContent = false;
                    break;
                }

            } while(existContent);             
            
            self.closeBrowser();
            return results; 

        } catch (error) {
            self.closeBrowser();
            throw error; 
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
    parseResults: async (selector, extractFunction) => {
        let elements = await self.page.$$(selector); 
        let results = await extractFunction(elements);

        return results;
    },

    /**
     * Filtra array de resultados removendo resultados já processados
     * 
     * @param {object} lastResult Objeto contendo o útltimo resultado processado pelo crawler
     * @param {object} lastOnTheList Objeto contendo o útltimo resultado processado pelo crawler
     * @param {object} results Resultados lidos na página para processamento
     * @returns {object} Array de registros filtrados
     */
    filterResults: (lastResult, lastOnTheList, results) => {
        let new_results = results;
        if(lastResult === null) {
            const existentKey = results.findIndex((result) => result.title === lastOnTheList.title); 
            if(existentKey !== -1) {
                new_results = (existentKey === 0) ? [] : results.slice(existentKey+1, new_results.length);
            }
        } else {
            const existentKey = results.findIndex((result) => result.title === lastResult.title); 
            if(existentKey !== -1) {
                new_results = (existentKey === 0) ? [] : results.slice(0, existentKey);
            }
        }

        return new_results;
    },

    /**
     * Verifica elemento indicativo de encerramento de registros para 
     * uma página, para determinar a execução da rolagem por mais conteúdo
     * 
     * @param {string} selector Nome do seletor para identificar se há indícios de resultados
     * @returns {boolean} Indicação de existência de elementos
     */
    hasFinishResults: async (selector) => {
        let hasNoContent = await self.page.$$(selector);
        if(hasNoContent.length === 0) {
            return true;
        }

        return false;
    }
}

module.exports = self;