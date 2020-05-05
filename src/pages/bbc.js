import dateHelper from '../helpers/dateHelper';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    config: {
        site: 'BBC Brasil',
        alias: 'bbc',
        url: 'https://www.bbc.com/portuguese/search?q=',
        selectors: {
            button: 'div.ws-search-components > div.ws-search-pagination > a.ws-search-pagination__link.next',
            list: 'div.ws-search-components > div.hard-news-unit'
        },
        resultsPerPage: 10,
        type: 'pagination',
        inputSearch: false,
        headless: true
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
                let title = await item.$eval('a', node => node.innerText.trim());
                let url = await item.$eval('a', node => node.getAttribute('href'));
                let dataInfo = await item.$eval('div > ul > li > div.date', node => node.innerText.trim());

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