const puppeteer = require('puppeteer');
const IDLE = { waitUntil: 'networkidle0' }; 
const AGENTS = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/73.0.3683.75 Safari/537.36";

const scrap = {
    browser: null,
    page: null,

    /**
     * Retorna nova instância do browser e cria page para
     *  acesso da url e inicialização do processo de scrap
     */
    createBrowserAndSetPage: async (url) => {
        // Cria objetos browser e page
        scrap.browser = await puppeteer.launch({ headless: true });
        scrap.page = await scrap.browser.newPage(); 
        scrap.page.setUserAgent(AGENTS);

        // Configura página a ser acessada
        await scrap.page.goto(url, IDLE);

        return scrap;
    },

    /**
     * Realiza busca do termo escrevendo o valor no input declarado pelo seletor, 
     * disparando o evento de busca no site através da ativação da tecla ENTER
     * 
     * @param {string} search Termo a ser pesquisado
     * @param {string} inputSelector Nome do seletor onde o texto será adicionado para pesquisa
     */
    typeSearch: async (search, inputSelector) => {
        await scrap.page.type(inputSelector, search);
        await scrap.page.keyboard.press('Enter');
        await scrap.page.waitForNavigation(IDLE); 
    }, 

    /**
     * Encerra instância do browser utilizado 
     */
    closeBrowser: async () => {
        scrap.page.close();
        scrap.browser.close(); 
    }
}

module.exports = scrap;