const dateHelper = require('../helpers/date');
const scrap = require('../helpers/scrap');
const logHelper = require('../helpers/log'); 

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    scrap: null,
    config: {
        site: 'Cnn Brasil',
        alias: 'cnn',
        url: 'https://www.cnnbrasil.com.br/search?q=',
        selectors: {
            searchInput: '',
            button: 'ul > li.pagination__next > a',
            list: 'li.search-item'
        },
        resultsPerPage: 10,
        type: 'pagination'
    },

    /**
     * Inicializa captura através da criação de objeto do Puppeter, 
     * direcionando para acesso à URL espeficada. Em seguida, obtém 
     * informações da página através dos seletores e do método de
     * callback para realizar a extração dos dados em cada página
     */
    getResults: async (search, event) => {
        const url = `${self.config.url}${search}`;
        self.scrap = await scrap.createBrowserAndSetPage(url, { headless: true, site: self.config.site }); 
        self.config.extractFunction = self.extractResults;

        return scrap.getResults(self.config, event)
            .catch(err => logHelper.logError(err));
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
                let title = await item.$eval('a > span.search-item__title', node => node.innerText.trim());
                let url = await item.$eval('a', node => node.getAttribute('href'));
                let dataInfo = await item.$eval('a > span.search-item__created-at', node => node.innerText.trim());

                if(title !== "" && url !== "") {
                    const date = dateHelper.parseData(dataInfo);
                    results.push({ title, url, site: self.config.site, date });            
                }
            }
        }
        
        return results;
    }
}

module.exports = self;