const date = require('../helpers/date');
const scrap = require('../helpers/scrap');
const URL = 'https://g1.globo.com';
const INPUT_TYPE_SELECTOR = '#busca-campo';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    site: 'G1',
    scrap: null,
    page: null,

    /**
     * Inicializa captura através da criação de objeto do Puppeter, 
     * direcionando para acesso à URL espeficada. Após o carregamento 
     * página, o termo a ser pesquisado é digitado no input e o evento 
     * de enter é executado. 
     */
    initialize: async (search) => {
        const config = { headless: false };
        self.scrap = await scrap.createBrowserAndSetPage(URL, config);
        await self.scrap.typeSearch(search, INPUT_TYPE_SELECTOR);
    }, 

    /**
     * Obtém resultados extraídos e identificados na página, 
     * retornando um array com os objetos estruturados com as 
     * informações 
     */
    getResults: async () => {
        let results = []; 
        let existContent = true; 
        let count = 0; 

        try {
            do {
                const new_results = await self.parseResults(); 
                results = [ ...results, ...new_results ];
                count++;
                const nextButton = await self.scrap.page.$('div.pagination.widget > a');
                
                if(nextButton && count <=2) {
                    await nextButton.click();
                    await self.scrap.waitPageRender();
                } else {
                    existContent = false;
                    break; 
                }

            } while(existContent);              
            
            self.scrap.closeBrowser();
            return results; 

        } catch (error) {
            self.scrap.closeBrowser();
            throw error; 
        }
    },

    /**
     * Método usado em conjunto getResults, onde a lista de elementos
     * a serem capturados são identificados e o conteúdo é extraído  
     */
    parseResults: async () => {
        const results = [];
        let elements = await self.scrap.page.$$('ul.results__list > li.widget.widget--card.widget--info'); 

        if(elements.length) {
            for(let item of elements) {
                let url = await item.$eval('a', a => a.getAttribute('href').replace("//g1", "g1"));
                let title = await item.$eval('div.widget--info__title.product-color', a => a.innerText.trim());
                let dataInfo = await item.$eval('div.widget--info__meta', a => a.innerText.trim());
                
                if(title !== null && dataInfo !== null) {
                    const data = date.parseData(dataInfo);
                    results.push({ site: self.site, url, title, date: data.timestamp });            
                }
            }
        }
        
        return results;
    },

    /**
     * Verifica elemento indicativo de encerramento de notícias para a página,
     * para determinar a execução da rolagem por mais conteúdo
     */
    hasFinishResults: async () => {
        let hasNoContent = await self.scrap.page.$$('div#infinitScrollData > p[class="alert alert-warning"]');
        if(hasNoContent.length === 0) {
            return true;
        }

        return false;
    },
}

module.exports = self;