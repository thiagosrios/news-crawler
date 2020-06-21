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
        inputSearch: true
    },

    /**
     * Método usado como callback para extração de resultados no método getResults
     * 
     * @param {object} elements Array de elementos para extração dos componentes da página
     * @returns {Array} Retorna array de elementos extraídos da páginas
     */
    extractResults: async (elements) => {
        const results = [];
        const { site, alias } = self.config;
        
        if(elements.length) {
            for(let item of elements) {
                let url = await item.$eval('a', a => a.getAttribute('href').replace("//g1", "g1"));
                let title = await item.$eval('div.widget--info__title.product-color', a => a.innerText.trim());
                let publish = await item.$eval('div.widget--info__meta', a => a.innerText.trim());
                let photo = await item.$eval('a.widget--info__media ', img => img.getAttribute('src')).catch(() => console.log);

                if(title !== null && publish !== null) {
                    const data = dateHelper.parseData(publish);  
                    results.push({ site, alias, url, title, publish, date: data.timestamp, photo });        
                }
            }
        }
        
        return results;
    },
}

module.exports = self;
