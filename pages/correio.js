const date = require('../helpers/date'); 
const scrap = require('../helpers/scrap');
const reports = require('../helpers/reports');
const URL = 'https://www.correio24horas.com.br/';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    scrap: null,
    browser: null,
    page: null,
    totalResults: 0,

    /**
     * Inicializa captura através da criação de objeto do Puppeter, 
     * direcionando para acesso à URL espeficada. Após o carregamento 
     * página, o termo a ser pesquisado é digitado no input e o evento 
     * de enter é executado. 
     */
    initialize: async (search) => {
        const scrapObject = await scrap.createBrowserAndSetPage(URL, { headless: false });
        self.scrap = scrapObject;  
        await scrapObject.typeSearch(search, 'input[class="topo-correio__search__form__input"]');
        self.totalResults = await self.getTotalOfResults();
    }, 

    /**
     * Obtém total de resultados pesquisados
     */
    getTotalOfResults: async () => {
        try {
            let total = await self.scrap.page.$eval(
                ('div.noticia-resultado-busca-responsivo__header__count > span'),
                (node => node.innerText.trim())
            );
            
            total = total.split(" ")[0];
            return total === 'undefined' ? 0 : Number(total);

        } catch (error) {
            throw error;
        }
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
                
                const nextButton = await self.scrap.page.$('div.pagination-responsivo--next > a');
                if(nextButton) {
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
            reports.logToFile(error.message);
            throw error; 
        }
    },

    /**
     * Método usado em conjunto getResults, onde a lista de elementos
     * a serem capturados são identificados e o conteúdo é extraído  
     */
    parseResults: async () => {
        const results = [];
        let elements = await self.scrap.page.$$('ul[class="noticia-resultado-busca-responsivo__news__list"] > li'); 

        if(elements.length) {
            for(let item of elements) {
                const linkSelector = 'a.noticia-resultado-busca-responsivo__news__item__content';
                let title = await item.$eval((linkSelector),(node => node.getAttribute('title')));
                let url = await item.$eval((linkSelector),(node => node.getAttribute('href')));
                //let dataInfo = await item.$eval(('time.noticia-resultado-busca-responsivo__news__item__date'),(node => node.innerText.trim()));

                if(title !== "" && url !== "") {
                    // const data = self.parseData(dataInfo);
                    results.push({ title, url });            
                }
            }
        }
        
        return results;
    }, 

    parseData: (dataInfo) => {
        let datetime = {}; 
        if(dataInfo) {
            const parts = dataInfo.split(',')[1];
            const dataSection = parts.split('⋅');
            const data = dataSection[0].split('de');
            const hour = dataSection[1].trim();
            const day = data[0].trim();
            const month = date.getMonthByName(data[1].trim());
            const year = data[2].trim();
            datetime = { 
                timestamp: `${year}${month}${day}${hour.replace(":", "")}00`,
                day,
                month, 
                year, 
                hour 
            };
        }

        return datetime;
    },
}

module.exports = self;