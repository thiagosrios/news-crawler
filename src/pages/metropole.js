const date = require('../helpers/date');
const scrap = require('../helpers/scrap'); 

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    scrap: null,
    config: {
        site: 'Metrópole',
        alias: 'metro1',
        url: 'https://www.metro1.com.br/',
        selectors: {
            searchInput: 'div.busca > form > input[name=busca]',
            button: 'div#infinitScrollData > p[class="alert alert-warning"]',
            list: 'div#infinitScrollData > article[class="noticia"]'
        },
        resultsPerPage: 20,
        type: 'scroll'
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

        return scrap.getResultsWithInfiniteScroll(self.config);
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
                let title = await item.$eval(('figure > figcaption > h2'),(node => node.innerText.trim()));
                let type = await item.$eval(('figure > figcaption > span > b'),(node => node.innerText.trim()));
                let url = await item.$eval(('figure > figcaption > h2 > a'),(node => node.getAttribute('href')));
                let dataInfo = await item.$eval(('figure > figcaption > span'),(node => node.innerText.trim()));
                
                if(title !== "" && url !== "" && type === 'NOTICIA') {
                    const data = date.parseData(dataInfo);
                    results.push({ site: self.config.site, title, url, date: data.timestamp });            
                }
            }
        }
        
        return results;
    }
}

module.exports = self;