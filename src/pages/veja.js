const date = require('../helpers/date');
const scrap = require('../helpers/scrap');

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    scrap: null,
    config: {
        site: 'Veja',
        alias: 'veja',
        url: 'https://veja.abril.com.br/noticias-sobre/coronavirus/',
        selectors: {
            searchInput: '#search',
            button: '#infinite-handle > span > button',
            list: 'div.card.not-loaded.list-item'
        },
        resultsPerPage: 5,
        type: 'pagination'
    },

    /**
     * Inicializa captura através da criação de objeto do Puppeter, 
     * direcionando para acesso à URL espeficada. Após o carregamento 
     * página, o termo a ser pesquisado é digitado no input e o evento 
     * de enter é executado. Em seguida, obtém informações da página 
     * através dos seletores e do método de callback para realizar a
     * extração dos dados em cada página
     * 
     * @param {string} search Termo a ser buscado no site
     * @param {object} last Objeto com último registro extraído das páginas
     */
    getResults: async (search, last = null) => {
        self.scrap = await scrap.createBrowserAndSetPage(self.config.url, { headless: false });
        self.config.lastResult = last; 
        self.config.extractFunction = self.extractResults;
        
        return scrap.getResults(self.config);
    },

    /**
     * Método usado como callback para extração de resultados no método getResults
     * 
     * @param {object} elements Array de elementos para extração dos componentes da página
     * @returns {Array} Retorna array de elementos extraídos da páginas
     */
    extractResults: async (elements) => {
        const results = [];
        
        if(elements.length) {
            for(let item of elements) {
                let title = await item.$eval('div > a > h2.title', node => node.innerText.trim());
                let url = await item.$eval('div > a', node => node.getAttribute('href'));
                // let dataInfo = await item.$eval('div > div > span', node => node.innerText.trim());

                if(title !== "" && url !== "") {
                    // const data = date.parseData(dataInfo);
                    results.push({ title, url, site: self.config.site, date: date.getTimestamp() });            
                }
            }
        }
        
        return results;
    }
}

module.exports = self;