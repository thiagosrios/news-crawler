import dateHelper from '../helpers/dateHelper';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    config: {
        site: 'Correio24Horas',
        alias: 'correio',
        url: 'https://www.correio24horas.com.br/',
        selectors: {
            searchInput: 'input[class="topo-correio__search__form__input"]',
            button: 'div.pagination-responsivo--next > a',
            list: 'ul[class="noticia-resultado-busca-responsivo__news__list"] > li'
        },
        resultsPerPage: 10,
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
                const linkSelector = 'a.noticia-resultado-busca-responsivo__news__item__content';
                let title = await item.$eval(linkSelector, node => node.getAttribute('title'));
                let url = await item.$eval(linkSelector, node => node.getAttribute('href'));
                let dataInfo = await item.$eval('time.noticia-resultado-busca-responsivo__news__item__date', node => node.innerText.trim());

                if(title !== "" && url !== "") {
                    const data = dateHelper.parseData(dataInfo);
                    results.push({ title, url, site: self.config.site, date: data.timestamp });            
                }
            }
        }
        
        return results;
    }
}

module.exports = self;