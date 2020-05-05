import dateHelper from '../helpers/dateHelper';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    config: {
        site: 'G1',
        alias: 'g1',
        url: 'https://g1.globo.com',
        selectors: {
            searchInput: '#busca-campo',
            button: 'div.pagination.widget > a',
            list: 'ul.results__list > li.widget.widget--card.widget--info'
        },
        resultsPerPage: 8,
        type: 'pagination',
        inputSearch: true,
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
                let url = await item.$eval('a', a => a.getAttribute('href').replace("//g1", "g1"));
                let title = await item.$eval('div.widget--info__title.product-color', a => a.innerText.trim());
                let dataInfo = await item.$eval('div.widget--info__meta', a => a.innerText.trim());
                
                if(title !== null && dataInfo !== null) {
                    const data = dateHelper.parseData(dataInfo);
                    results.push({ title, url, site: self.config.site, date: data.timestamp });            
                }
            }
        }
        
        return results;
    },
}

module.exports = self;