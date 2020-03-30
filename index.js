const puppeteer = require('puppeteer');
const fs = require('fs'); 
const URL = 'https://www.extra.com.br/busca?q=cerveja';

/**
 * Método principal para carregamento das páginas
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

scrap()
    .then((value) => {
        const timestamp = new Date().getTime();
        const data = JSON.stringify(value);
        const filename = `beers-${timestamp}.json`;
        fs.writeFileSync(filename, data, err => {
            if (err) throw err;
        });
    })
    .catch(() => { 
        return 'Erro ao consultar informações';
    });