const puppeteer = require('puppeteer');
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
     * Retorna nova instância do browser e cria page para
     * acesso da url e inicialização do processo de scrap
     * 
     * @param {string} url Endereço a ser carregado pelo novo browser instanciado
     * @param {object} config Objeto com configuração para criação do objeto browser
     * @returns {object} Retorna objeto com a instância do browser e page através da biblioteca puppeteer
     */
    createBrowserAndSetPage: async (url, config) => {
        // Cria objetos browser e page
        console.log("Criando browser");
        const configuration = config ? config : { headless: true }; 
        self.browser = await puppeteer.launch(configuration);
        self.page = await self.browser.newPage(); 
        self.page.setDefaultNavigationTimeout(0);
        
        console.log("Configurando page e indo para endereço"); 
        await Promise.all([
            self.page.setViewport({ width: 1360, height: 1080 }),
            self.page.setUserAgent(AGENTS),
            self.page.goto(url, IDLE)
        ]);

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
        console.log("Realizando busca na página");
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
        await Promise.all([
            self.page.evaluate('window.scrollTo(0, document.body.scrollHeight)'),
            self.page.waitForFunction(`document.body.scrollHeight > ${previousHeight}`),
            self.page.waitFor(TIME_TO_WAIT)
        ]);
    },

    /**
     * Retorna instância do botão que permite a continuação da navegação 
     * da página, através do seletor informado no parâmetro
     * 
     * @param {string} buttonSelector Nome do seletor para identificação do botão
     * @returns {objeto} Retorna element handle da biblioteca puppeteer
     */
    getButton: async (buttonSelector) => {
        await self.page.waitFor(buttonSelector);
        const button = await self.page.$(buttonSelector);

        return button;
    },

    /**
     * Obtém resultados extraídos e identificados na página, retornando um array
     * com os objetos estruturados com as informações
     * 
     * @param {object} config Objeto contendo a configuração para leitura da página
     * @returns {number} Quantidade de resultados capturados
     */
    getResults: async (config, event) => {
        console.log("Obtendo resultados");
        try {
            // Variáveis de controle para comparação de resultados
            let results = []; 
            let existContent = true; 

            // Cria variáveis usadas no loop a partir do objeto config
            const { button, list } = config.selectors;
            const { alias, type, extractFunction } = config;

            do {
                await self.page.waitFor(list);
                let newResults = await self.parseResults(list, extractFunction); 
                newResults = self.removeDuplicates(newResults, results); 
                results = [ ...results, ...newResults ];
                event.emit('results', alias, newResults); 
                
                const nextButton = await self.getButton(button);
                if(nextButton && newResults.length > 0) {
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
            return results.length; 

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
    getResultsWithInfiniteScroll: async (config, event) => {
        try {
            let results = []; 
            let existContent = true; 

            const { button, list } = config.selectors;
            const { alias, extractFunction } = config;
            
            do {
                let newResults = await self.parseResults(list, extractFunction); 
                results = [ ...results, ...newResults ];
                event.emit('results', alias, newResults); 

                existContent = await self.hasFinishResults(button);
                if(existContent && newResults.length > 0) {
                    await self.scrollPage();
                    await self.page.waitFor(list);
                } else {
                    existContent = false;
                    break;
                }

            } while(existContent);             
            
            self.closeBrowser();
            return results.length; 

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