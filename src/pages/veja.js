import dateHelper from '../helpers/dateHelper';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    config: {
        site: 'Veja',
        alias: 'veja',
        url: 'https://veja.abril.com.br/noticias-sobre/',
        selectors: {
            searchInput: '#search',
            button: '#infinite-handle > span > button',
            list: 'div.card.not-loaded.list-item'
        },
        resultsPerPage: 5,
        type: 'pagination',
        inputSearch: false,
        headless: false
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
                let title = await item.$eval('div > a > h2.title', node => node.innerText.trim());
                let url = await item.$eval('div > a', node => node.getAttribute('href'));
                let publish = await item.$eval('div > div > span', node => node.innerText.trim());

                if(title !== "" && url !== "") {
                    results.push({ title, url, site: self.config.site, date: dateHelper.getTimestamp() });
                    results.push({ title, url, date: dateHelper.getTimestamp(), publish, site, alias });            
                }
            }
        }
        
        return results;
    }
}

module.exports = self;