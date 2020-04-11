const scrap = require('../helpers/scrap');
const URL = 'https://g1.globo.com';
const INPUT_TYPE_SELECTOR = '#busca-campo';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    scrap: null,
    page: null,

    /**
     * Inicializa captura através da criação de objeto do Puppeter, 
     * direcionando para acesso à URL espeficada. Após o carregamento 
     * página, o termo a ser pesquisado é digitado no input e o evento 
     * de enter é executado. 
     */
    initialize: async (search) => {
        // const config = { headless: false };
        self.scrap = await scrap.createBrowserAndSetPage(URL);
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
        
        try {
            do {
                const new_results = await self.parseResults(); 
                results = [ ...results, ...new_results ];
                
                // const nextButton = await self.scrap.page.$('div.pagination-responsivo--next > a');
                // if(nextButton) {
                //     await nextButton.click();
                //     await self.scrap.waitPageRender();
                // } else {
                existContent = false;
                break; 
                // }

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
        let elements = await self.scrap.page.$$('div.results__content > ul.results__list > li'); 

        if(elements.length) {
            for(let item of elements) {
                let url = await item.$eval('a', a => a.getAttribute('href'));
                // let title = await item.$eval('a > div.product-color', node => node.innerText.trim());
                // let dataInfo = await item.$eval('a > div.widget--info__meta', node => node.innerText.trim());

                if(url !== "") {
                    // const data = self.parseData(dataInfo);
                    results.push({ url });            
                }
            }
        }
        
        return results;
    }
}

module.exports = self;