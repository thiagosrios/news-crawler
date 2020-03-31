const puppeteer = require('puppeteer');
const reports = require('./reports'); 
const URL = 'https://www.metro1.com.br/';

const self = {
    browser: null,
    page: null,
    
    /**
     * Realiza leitura das páginas web e captura elementos da 
     * página através do uso da biblioteca puppeter
     */
    initialize: async () => {
        self.browser = await puppeteer.launch({ headless: true });
        self.page = await self.browser.newPage(); 
        self.page.setUserAgent("Chrome/73.0.3683.75 Safari/537.36");

        await self.page.goto(URL, { waitUntil: 'networkidle0' }); 
    }, 

    getResults: async (search) => {
        const results = [];
        await self.page.type('div.busca > form > input[name=busca]', search);
        await self.page.keyboard.press('Enter');
        await self.page.waitForNavigation();

        let elements = await self.page.$$('#infinitScrollData > article[class="noticia"]');
        console.log(elements); 

        for(let item of elements) {
            let title = await item.$eval(('figure > figcaption > h2'),(node => node.innerText.trim()));
            let url = await item.$eval(('figure > figcaption > h2 > a'),(node => node.getAttribute('href')));
            if(title !== "") {
                results.push({ title, url });            
            }
        }

        self.browser.close();
        reports.createReportFiles('result', results);
        
        debugger; 
        return results;
    }
}

module.exports = self;