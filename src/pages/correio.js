const date = require('../helpers/date');
const scrap = require('../helpers/scrap');
const URL = 'https://www.correio24horas.com.br/';
const INPUT_TYPE_SELECTOR = 'input[class="topo-correio__search__form__input"]'; 
// const TOTAL_RESULT_SELECTOR = 'div.noticia-resultado-busca-responsivo__header__count > span'; 

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    site: 'Correio24Horas',
    scrap: null,

    /**
     * Inicializa captura através da criação de objeto do Puppeter, 
     * direcionando para acesso à URL espeficada. Após o carregamento 
     * página, o termo a ser pesquisado é digitado no input e o evento 
     * de enter é executado. 
     */
    initialize: async (search) => {
        self.scrap = await scrap.createBrowserAndSetPage(URL, { headless: true });
        await self.scrap.typeSearch(search, INPUT_TYPE_SELECTOR);
    }, 

    /**
     * Obtém informações da página através dos seletores e do método de callback 
     * para realizar a extração dos dados em cada página
     * 
     * @param {object} last Objeto com último registro extraído das páginas
     */
    getResults: (last = null) => {
        const config = {
            button: 'div.pagination-responsivo--next > a',
            elements: 'ul[class="noticia-resultado-busca-responsivo__news__list"] > li',
            lastResult: last, 
            extractFunction: self.extractResults,
            resultsPerPage: 12
        }

        return scrap.getResultsWithPagination(config);
    },

    /**
     * Método usado como callback para extração de resultados no método getResults
     * 
     * @param {object} elements Array de elementos para extração dos componentes da página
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
                    const data = date.parseData(dataInfo);
                    results.push({ site: self.site, title, url, date: data.timestamp });            
                }
            }
        }
        
        return results;
    }
}

module.exports = self;