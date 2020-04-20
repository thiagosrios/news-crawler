const puppeteer = require('puppeteer');
const IDLE = { waitLoad: true, waitNetworkIdle: true }; 
const AGENTS = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/73.0.3683.75 Safari/537.36";
const DELAY_SCROLL = 300;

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
     */
    getResultsWithPagination: async (config) => {
        let results = []; 
        let existContent = true; 

        try {
            // Cria variáveis usadas no loop a partir do objeto config
            const { button, elements, extractFunction, lastResult, resultsPerPage } = config;
            do {
                let new_results = await self.parseResults(elements, extractFunction);  
                new_results = self.filterLastResults(lastResult, new_results);
                results = [ ...results, ...new_results ];
                const nextButton = await self.page.$(button);

                if(nextButton && new_results.length >= resultsPerPage) {
                    await nextButton.click();
                    await self.waitPageRender();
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
     * Extrai resultados das páginas que funcionam com infinite scroll, 
     * returnando um array de resultados para processamento posterior
     * 
     * @param {object} config Objeto contendo a configuração para leitura da página
     */
    getResultsWithScroll: async (config) => {
        let results = []; 
        let existContent = true; 

        try {
            const { button, elements, extractFunction, lastResult, resultsPerPage } = config;
            do {
                let new_results = await self.parseResults(elements, extractFunction);  
                new_results = self.filterLastResults(lastResult, new_results);
                results = [ ...results, ...new_results ];
                const nextButton = await self.page.$(button);

                if(nextButton && new_results.length >= resultsPerPage) {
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
     */
    parseResults: async (selector, extractFunction) => {
        let elements = await self.page.$$(selector); 
        let results = extractFunction(elements);

        return results;
    },

    /**
     * Filtra array de resultados removendo resultados já processados
     * 
     * @param {object} last Objeto contendo o útltimo resultado processado pelo crawler
     * @param {object} results Resultados lidos na página para processamento
     * @returns {object} Array de registros filtrados
     */
    filterLastResults: (last, results) => {
        let new_results = results;
        if(last !== null) {
            const existentKey = results.findIndex((result) => result.title === last.title); 
            if(existentKey !== -1) {
                new_results = (existentKey === 0) ? [] : results.slice(0, existentKey);
            }
        }

        return new_results;
    }
}

module.exports = self;