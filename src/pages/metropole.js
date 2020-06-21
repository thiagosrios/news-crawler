import dateHelper from '../helpers/dateHelper';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    config: {
        site: 'Metrópole',
        alias: 'metro1',
        url: 'https://www.metro1.com.br/',
        selectors: {
            searchInput: 'div.busca > form > input[name=busca]',
            button: 'div#infinitScrollData > p[class="alert alert-warning"]',
            list: 'article.noticia'
        },
        resultsPerPage: 20,
        type: 'scroll',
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
                let title = await item.$eval('figure > figcaption > h2', node => node.innerText.trim());
                let type = await item.$eval('figure > figcaption > span > b', node => node.innerText.trim());
                let url = await item.$eval('figure > figcaption > h2 > a', node => node.getAttribute('href'));
                let publish = await item.$eval('figure > figcaption > span', node => node.innerText.trim().replace("NOTICIA, ", ""));
                
                if(title !== "" && type === 'NOTICIA') {
                    const data = dateHelper.parseData(publish);
                    results.push({ site, alias, url, title, publish, date: data.timestamp });                          
                }
            }
        }
        
        return results;
    }
}

module.exports = self;