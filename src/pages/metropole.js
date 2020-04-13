const date = require('../helpers/date');
const scrap = require('../helpers/scrap');
const URL = 'https://www.metro1.com.br/';
const INPUT_TYPE_SELECTOR = 'div.busca > form > input[name=busca]';
const DELAY_SCROLL = 300;
const site = 'Metrópole'; 

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    scrap: null,
    page: null,
    totalResults: 0,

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
        // self.totalResults = await self.scrap.getTotalOfResults('div[class="title-section"] > h2 > b');
    }, 

    /**
     * Obtém resultados extraídos e identificados na página, 
     * retornando um array com os objetos estruturados com as 
     * informações 
     */
    getResults: async () => {
        let results = []; 
        // let existContent = false; 
        
        try {
            // do {
            //     let existContent = await self.hasFinishResults();
                
            //     if(existContent) {
            //         await self.scrollPage();
            //     } else {
            results = await self.parseResults();
            //         break;
            //     }

            // } while(existContent);             
            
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
        let elements = await self.scrap.page.$$('div#infinitScrollData > article[class="noticia"]'); 

        if(elements.length) {
            for(let item of elements) {
                let title = await item.$eval(('figure > figcaption > h2'),(node => node.innerText.trim()));
                let type = await item.$eval(('figure > figcaption > span > b'),(node => node.innerText.trim()));
                let url = await item.$eval(('figure > figcaption > h2 > a'),(node => node.getAttribute('href')));
                let dataInfo = await item.$eval(('figure > figcaption > span'),(node => node.innerText.trim()));
                
                if(title !== "" && url !== "" && type === 'NOTICIA') {
                    const data = date.parseData(dataInfo);
                    results.push({ site, title, url, date: data.timestamp });            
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

    /**
     * Executa rolagem da página para permitir a captura de mais informações 
     * através da função de scrollHeight 
     */
    scrollPage: async () => {
        let previousHeight = await self.scrap.page.evaluate('document.body.scrollHeight');
        await self.scrap.page.evaluate('window.scrollTo(0, document.body.scrollHeight)');
        await self.scrap.page.waitForFunction(`document.body.scrollHeight > ${previousHeight}`);
        await self.scrap.page.waitFor(DELAY_SCROLL); 
    }, 
}

module.exports = self;