const puppeteer = require('puppeteer');
const date = require('../helpers/date'); 
const IDLE = { waitUntil: 'networkidle0' }; 
const DELAY_SCROLL = 300;
const AGENTS = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/73.0.3683.75 Safari/537.36";
const URL = 'https://www.metro1.com.br/';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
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
        await self.setNewBroserPage(URL); 
        await self.typeSearch(search);
        self.totalResults = await self.getTotalOfResults();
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
     * Obtém total de resultados pesquisados
     */
    getTotalOfResults: async () => {
        try {
            let total = await self.page.$eval(
                ('div[class="title-section"] > h2 > b'),
                (node => node.innerText.trim())
            );
            
            return total === 'undefined' ? 0 : Number(total);

        } catch (error) {
            throw error;
        }
    },

    /**
     * Realiza busca do termo escrevendo o valor no 
     * input, disparando o evento para tecla ENTER
     */
    typeSearch: async (search) => {
        await self.page.type('div.busca > form > input[name=busca]', search);
        await self.page.keyboard.press('Enter');
        await self.page.waitForNavigation(IDLE); 
    }, 

    /**
     * Obtém resultados extraídos e identificados na página, 
     * retornando um array com os objetos estruturados com as 
     * informações 
     */
    getResults: async () => {
        let results = []; 
        let existContent = false; 
        
        try {
            do {
                let existContent = await self.hasFinishResults();
                
                if(existContent) {
                    await self.scrollPage();
                } else {
                    results = await self.parseResults();
                    break;
                }

            } while(existContent);             
            
            self.browser.close();
            return results; 

        } catch (error) {
            self.browser.close();
            throw error; 
        }
    },

    /**
     * Método usado em conjunto getResults, onde a lista de elementos
     * a serem capturados são identificados e o conteúdo é extraído  
     */
    parseResults: async () => {
        const results = [];
        let elements = await self.page.$$('div#infinitScrollData > article[class="noticia"]'); 

        if(elements.length) {
            for(let item of elements) {
                let title = await item.$eval(('figure > figcaption > h2'),(node => node.innerText.trim()));
                let type = await item.$eval(('figure > figcaption > span > b'),(node => node.innerText.trim()));
                let url = await item.$eval(('figure > figcaption > h2 > a'),(node => node.getAttribute('href')));
                let dataInfo = await item.$eval(('figure > figcaption > span'),(node => node.innerText.trim()));
                
                if(title !== "" && url !== "" && type === 'NOTICIA') {
                    const data = self.parseData(dataInfo);
                    results.push({ title, url, date: data.timestamp });            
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
        let hasNoContent = await self.page.$$('div#infinitScrollData > p[class="alert alert-warning"]');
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
        let previousHeight = await self.page.evaluate('document.body.scrollHeight');
        await self.page.evaluate('window.scrollTo(0, document.body.scrollHeight)');
        await self.page.waitForFunction(`document.body.scrollHeight > ${previousHeight}`);
        await self.page.waitFor(DELAY_SCROLL); 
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