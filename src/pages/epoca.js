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
        site: 'Época',
        alias: 'epoca',
        url: 'https://epoca.globo.com/',
        selectors: {
            searchInput: '#search-widget__field',
            button: 'div.pagination > ul.unstyled.unbordered > li > a.proximo.fundo-cor-produto',
            list: 'ul.resultado_da_busca.unstyled > li.species-materia > div.busca-materia-padrao'
        },
        resultsPerPage: 10,
        type: 'pagination',
        headless: false
    },

    /**
     * Inicializa captura através da criação de objeto do Puppeter, 
     * direcionando para acesso à URL espeficada. Em seguida, obtém 
     * informações da página através dos seletores e do método de
     * callback para realizar a extração dos dados em cada página
     */
    getResults: async (search) => {
        self.scrap = await scrapHelper.createBrowserAndSetPage(self.config); 
        await self.scrap.typeSearch(search, self.config.selectors.searchInput); 
        self.config.extractFunction = self.extractResults;
        const start = new Date();
        let count = 0; 
        
        scrapHelper.getResults(self.config)
            .subscribe(
                (next) => {
                    if(next) {
                        count += next.newResults.length;
                        logHelper.createReportFiles(self.config.alias, next);
                        // const results = next.newResults;
                        // for (const result of results) {
                        //     httpHelper.postRequest(result, '/news');                                                        
                        // }
                    }
                }, 
                (error) => { 
                    scrapHelper.closeBrowser();
                    logHelper.logError(error)
                },
                () => { 
                    scrapHelper.closeBrowser();
                    logHelper.logElapsedTime(start, count, self.config.site) 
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
                let title = await item.$eval('a.cor-produto.busca-titulo', node => node.innerText.trim());
                let url = await item.$eval('a.cor-produto.busca-titulo', node => node.getAttribute('href'));
                let dataInfo = await item.$eval('p.busca-editorial > span.busca-tempo-decorrido', node => node.innerText.trim());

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