import dateHelper from '../helpers/dateHelper';
// import httpHelper from '../helpers/httpHelper'; 
import logHelper from '../helpers/logHelper'; 
import scrapHelper from '../helpers/scrapHelper';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    scrap: null,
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
     * Inicializa captura através da criação de objeto do Puppeter, 
     * direcionando para acesso à URL espeficada. Após o carregamento 
     * página, o termo a ser pesquisado é digitado no input e o evento 
     * de enter é executado. Em seguida, obtém informações da página 
     * através dos seletores e do método de callback para realizar a
     * extração dos dados em cada página
     * 
     * @param {string} search Termo a ser buscado no site
     */
    getResults: async (search) => {
        const browser = await scrapHelper.createBrowser(self.config);
        const page = await scrapHelper.createAndConfigurePage(self.config, browser);
        await scrapHelper.inputSearch(page, search, self.config.selectors.searchInput);
        self.config.extractFunction = self.extractResults;
        const start = new Date();
        let count = 0;

        return scrapHelper.getResults(page, self.config)
            .subscribe(
                (next) => {
                    if(next) {
                        count += next.newResults.length;
                        logHelper.createReportFiles(self.config.alias, next);
                    }
                }, 
                (error) => { 
                    scrapHelper.closePage(browser, page);
                    logHelper.logError(error)
                },
                () => { 
                    scrapHelper.closePage(browser, page);
                    logHelper.logElapsedTime(start, count, self.config.site);
                    return false;
                }
            );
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