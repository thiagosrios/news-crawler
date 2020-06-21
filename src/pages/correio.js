import dateHelper from '../helpers/dateHelper';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    config: {
        site: 'Correio24Horas',
        alias: 'correio',
        url: 'https://www.correio24horas.com.br',
        selectors: {
            searchInput: 'input[class="topo-correio__search__form__input"]',
            button: 'div.pagination-responsivo--next > a',
            list: 'ul[class="noticia-resultado-busca-responsivo__news__list"] > li'
        },
        resultsPerPage: 10,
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
                const linkSelector = 'a.noticia-resultado-busca-responsivo__news__item__content';
                const photoSource = `${linkSelector} > picture > img.noticia-resultado-busca-responsivo__news__item__image`;
                let title = await item.$eval(linkSelector, node => node.getAttribute('title'));
                let url = await item.$eval(linkSelector, node => node.getAttribute('href'));
                let publish = await item.$eval('time.noticia-resultado-busca-responsivo__news__item__date', node => node.innerText.trim());
                let photo = await item.$eval(photoSource, node => node.getAttribute('src')).catch(() => console.log);
                
                if(title !== "" && url !== "") {
                    const data = dateHelper.parseData(publish);
                    results.push({ site, alias, url, title, publish, date: data.timestamp, photo });         
                }
            }
        }
        
        return results;
    }
}

module.exports = self;