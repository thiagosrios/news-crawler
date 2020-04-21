const date = require('../helpers/date');
const scrap = require('../helpers/scrap');

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    scrap: null,
    config: {
        site: 'G1',
        alias: 'g1',
        url: 'https://g1.globo.com',
        selectors: {
            searchInput: '#busca-campo',
            button: 'div.pagination.widget > a',
            list: 'ul.results__list > li.widget.widget--card.widget--info'
        },
        resultsPerPage: 12,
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
        self.scrap = await scrap.createBrowserAndSetPage(self.config.url, { headless: true });
        await self.scrap.typeSearch(search, self.config.selectors.searchInput);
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
                let url = await item.$eval('a', a => a.getAttribute('href').replace("//g1", "g1"));
                let title = await item.$eval('div.widget--info__title.product-color', a => a.innerText.trim());
                let dataInfo = await item.$eval('div.widget--info__meta', a => a.innerText.trim());
                
                if(title !== null && dataInfo !== null) {
                    const data = date.parseData(dataInfo);
                    results.push({ site: self.config.site, url, title, date: data.timestamp });            
                }
            }
        }
        
        return results;
    },
}

module.exports = self;