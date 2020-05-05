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
                let title = await item.$eval('figure > figcaption > h2', node => node.innerText.trim());
                let type = await item.$eval('figure > figcaption > span > b', node => node.innerText.trim());
                let url = await item.$eval('figure > figcaption > h2 > a', node => node.getAttribute('href'));
                let dataInfo = await item.$eval('figure > figcaption > span', node => node.innerText.trim());
                
                if(title !== "" && type === 'NOTICIA') {
                    const data = dateHelper.parseData(dataInfo);
                    results.push({ title, url, site: self.config.site, date: data.timestamp });            
                }
            }
        }
        
        return results;
    }
}

module.exports = self;