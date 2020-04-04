const puppeteer = require('puppeteer');
const IDLE = { waitUntil: 'networkidle0' }; 
const URL = 'https://www.extra.com.br/busca?q=cerveja';
const AGENTS = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/73.0.3683.75 Safari/537.36";
const ITEMS_PER_PAGE = 24; 

const self = {
    browser: null,
    page: null,
    totalResults: 0,
    numberOfPages: 0, 

    /**
     * Inicializa captura através da criação de objeto do Puppeter, 
     * direcionando para acesso à URL espeficada. Após o carregamento 
     * página, o termo a ser pesquisado é digitado no input e o evento 
     * de enter é executado. 
     */
    initialize: async () => {
        await self.setNewBroserPage(URL); 
        self.totalResults = await self.getTotalOfResults();
        self.numberOfPages = self.totalResults/ITEMS_PER_PAGE;
    }, 

    /**
     * Retorna nova instância do browser para permitir navegação
     * de resultados, por conta de erro no script da página
     */
    setNewBroserPage: async (url) => {
        // Cria objetos browser e page
        self.browser = await puppeteer.launch({ headless: true });
        self.page = await self.browser.newPage(); 
        self.page.setUserAgent(AGENTS);

        // Configura página a ser acessada
        await self.page.goto(url, IDLE);
    },

    /**
     * Obtém total de resultados para o termo pesquisado
     */
    getTotalOfResults: async () => {
        try {
            let total = await self.page.$eval(
                ('div.nm-totalproducts-mobile > span'),
                (node => node.innerText.trim())
            );
            total = total === 'undefined' ? 0 : Number(total);
    
            return total; 

        } catch (error) {
            throw error;
        }
    },

    /**
     * Realiza busca do termo escrevendo o valor no 
     * input, disparando o evento para tecla ENTER
     */
    searchResults: async (search) => {
        await self.page.type('#strBusca', search);
        await self.page.keyboard.press('Enter');
        await self.page.waitForNavigation(IDLE); 
    }, 

    /**
     * Obtém resultados extraídos e identificados na página, 
     * retornando um array com as informações dos elementos
     */
    getResults: async () => {
        let results = []; 
        let page = 1; 

        try {
            do {
                let new_results = await self.parseResults(); 
                results = [ ...results, ...new_results];
                let nextButton = await self.page.$('li.neemu-pagination-next > a');

                if (nextButton) {
                    page++;
                    self.browser.close();
                    await self.setNewBroserPage(`${URL}&page=${page}`);
                } else {
                    break; 
                }

            } while(page <= 2);             
            
            self.browser.close();
            return results; 

        } catch (error) {
            self.browser.close();
            throw error; 
        }
    },

    /**
     * Extrai resultados da página carregada
     */
    parseResults: async () => {
        const results = [];
        let elements = await self.page.$$('li.nm-product-item.price-api-success'); 

        if (elements.length) {
            for (const element of elements) {
                let name = await element.$eval(('div.nm-product-name > a'),(a => a.getAttribute('title')));
                let url = await element.$eval(('div.nm-product-name > a'),(a => a.getAttribute('href')));
                let price = await element.$eval(('div.nm-price-container > span'),(a => a.innerText));
                price = price.replace('R$', '').replace(',', '.').trim();
                results.push({ name, url, price }); 
            }
        }

        return results;
    }
}; 

module.exports = self;