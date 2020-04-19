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
     * Obtém resultados extraídos e identificados na página, 
     * retornando um array com os objetos estruturados com as 
     * informações 
     */
    getResults: async (last = null) => {
        let results = []; 
        let existContent = true; 

        try {
            do {
                let new_results = await self.parseResults();  
                new_results = self.filterLastResults(last, new_results);
                results = [ ...results, ...new_results ];
                
                const nextButton = await self.scrap.page.$('div.pagination-responsivo--next > a');
                if(nextButton && new_results.length > 0 && results.length <= 9) {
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
        let elements = await self.scrap.page.$$('ul[class="noticia-resultado-busca-responsivo__news__list"] > li'); 

        if(elements.length) {
            for(let item of elements) {
                const linkSelector = 'a.noticia-resultado-busca-responsivo__news__item__content';
                let title = await item.$eval((linkSelector),(node => node.getAttribute('title')));
                let url = await item.$eval((linkSelector),(node => node.getAttribute('href')));
                let dataInfo = await item.$eval(('time.noticia-resultado-busca-responsivo__news__item__date'),(node => node.innerText.trim()));

                if(title !== "" && url !== "") {
                    const data = date.parseData(dataInfo);
                    results.push({ site: self.site, title, url, date: data.timestamp });            
                }
            }
        }
        
        return results;
    },

    /**
     * Filtra array de resultados removendo resultados já processados
     * 
     * @param {object} last Objeto contendo o útltimo resultado processado pelo crawler
     * @param {object} results Resultados lidos na página para processamento
     * @returns {object} Array de registros filtrados
     */
    filterLastResults: (last, results) => {
        let new_results = results;
        if(last !== null) {
            const existentKey = results.findIndex((result) => result.title === last.title); 
            new_results = (existentKey === 0) ? [] : results.slice(0, existentKey);
        }

        return new_results;
    }
}

module.exports = self;