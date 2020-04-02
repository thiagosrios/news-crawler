const puppeteer = require('puppeteer');
const URL = 'https://www.metro1.com.br/';
const IDLE = { waitUntil: 'networkidle0' }; 
const DELAY_SCROLL = 300;

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    browser: null,
    page: null,
    
    /**
     * Inicializa captura através da criação de objeto do Puppeter, 
     * direcionando para acesso à URL espeficada. Após o carregamento 
     * página, o termo a ser pesquisado é digitado no input e o evento 
     * de enter é executado. 
     */
    initialize: async (search) => {
        // Cria objetos browser e page
        self.browser = await puppeteer.launch({ headless: false });
        self.page = await self.browser.newPage(); 
        self.page.setViewport({ width: 1280, height: 926 });
        self.page.setUserAgent("Chrome/73.0.3683.75 Safari/537.36");

        // Configura página a ser acessada e insere termo a ser pesquisado no input
        await self.page.goto(URL, IDLE);
        await self.page.type('div.busca > form > input[name=busca]', search);
        await self.page.keyboard.press('Enter');
        await self.page.waitForNavigation(IDLE); 
    }, 

    getResults: async () => {

        let results = []; 
        let existContent = true; 

        try {
            do {
                let new_results = await self.parseResults(); 
                results = [ ...results, ...new_results ];

                existContent = self.existContent();
                if(existContent) {
                    await self.scrollPage();
                } 

            } while(existContent);             
            
            self.browser.close();
            return results; 

        } catch (error) {
            self.browser.close();
            throw error; 
        }
    },

    parseResults: async () => {
        const results = [];
        let elements = await self.page.$$('div#infinitScrollData > article[class="noticia"]'); 

        if(elements.length) {
            for(let item of elements) {
                let title = await item.$eval(('figure > figcaption > h2'),(node => node.innerText.trim()));
                let url = await item.$eval(('figure > figcaption > h2 > a'),(node => node.getAttribute('href')));
                if(title !== "") {
                    results.push({ title, url });            
                }
            }
        }
        
        return results;
    }, 

    /**
     * Verifica elemento indicativo de encerramento de notícias para a página,
     * para determinar a execução da rolagem por mais conteúdo
     */
    existContent: async () => {
        let hasNoContent = await self.page.$$('div#infinitScrollData > p[class="alert alert-warning"]');
        if(hasNoContent.length === 0) {
            return true;
        }

        return false;
    },

    scrollPage: async () => {
        let previousHeight = await self.page.evaluate('document.body.scrollHeight');
        await self.page.evaluate('window.scrollTo(0, document.body.scrollHeight)');
        await self.page.waitForFunction(`document.body.scrollHeight > ${previousHeight}`);
        await self.page.waitFor(DELAY_SCROLL); 
    }
}

module.exports = self;