import dateHelper from '../helpers/dateHelper';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    config: {
        site: 'CNN Brasil',
        alias: 'cnn',
        url: 'https://www.cnnbrasil.com.br/search?q=',
        selectors: {
            searchInput: '',
            button: 'ul > li.pagination__next > a',
            list: 'li.search-item'
        },
        resultsPerPage: 10,
        type: 'pagination',
        inputSearch: false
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
                let title = await item.$eval('a > span.search-item__title', node => node.innerText.trim());
                let url = await item.$eval('a', node => node.getAttribute('href'));
                let publish = await item.$eval('a > span.search-item__created-at', node => node.innerText.trim());
                let photo = await item.$eval('img', node => node.getAttribute('src')).catch(() => console.log);

                if(title !== "" && url !== "") {
                    const data = dateHelper.parseData(publish);
                    url = `https://www.cnnbrasil.com.br/${url}`;
                    results.push({ site, alias, url, title, publish, date: data.timestamp, photo });              
                }
            }
        }
        
        return results;
    }
}

module.exports = self;