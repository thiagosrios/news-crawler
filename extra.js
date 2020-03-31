const puppeteer = require('puppeteer');
const fs = require('fs'); 
const URL = 'https://www.extra.com.br/busca?q=cerveja';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
let scrap = async () => {
    let results = []; 
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();
    page.setUserAgent("Chrome/73.0.3683.75 Safari/537.36");
    
    const links = [URL];
    for(link in links) {
        await page.goto(links[link]);
        const beers = await extractResults(page);
        results = results.concat(beers);
    }

    browser.close();
    return results;
};

/**
 * Extrai resultados da página carregada
 * 
 * @param {*} page Objeto page com resultado da página carregada
 */
async function extractResults(page) {
    return page.evaluate(() => {
        const beers = [];
        let items = document.querySelectorAll('div > div.nm-product-info'); 
        items.forEach(beer => { 
            const nameContainer = beer.querySelector('div > div.nm-product-name > a');
            const name = nameContainer.getAttribute('title');
            const url = nameContainer.getAttribute('alt');
            const priceContainer = beer.querySelector('div > div.nm-offer > a > div.nm-price-container > span');
            const price = priceContainer.firstChild.nodeValue.replace('R$', '').replace(',', '.').trim();
            beers.push({ name, url, price });
        });            
        
        return beers;
    });
}

/**
 * Cria arquivo 'report' com representação em json dos resultados obtidos no scrap
 * Verifica inicialmente a existência de diretório principal para gravação dos arquivo
 * e em seguida, formata os dados para criação e escrita dos arquivos
 *  
 * @param {*} directory Nome do diretório onde deve ser gravado o arquivo
 * @param {*} filename Nome do arquivo a ser criado (formato json)
 * @param {*} content Conteúdo que deve ser escrito no arquivo
 */
function createReportFile(directory, filename, content) {
    if (!fs.existsSync(directory)) {
        fs.mkdirSync(directory);
    }

    const timestamp = new Date().getTime();
    const fullpath = `${directory}/${filename}-${timestamp}.json`; 
    const data = JSON.stringify(content); 

    fs.writeFileSync(fullpath, data, err => {
        if (err) throw err;
    });
}

/**
 * Método principal para captura das informações na página
 */
scrap()
    .then((value) => {
        createReportFile('reports', 'beers', value);
    })
    .catch(() => { 
        return 'Erro ao consultar informações';
    });