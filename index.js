const puppeteer = require('puppeteer');
const fs = require('fs'); 

let scrape = async () => {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();
    page.setUserAgent("Chrome/73.0.3683.75 Safari/537.36");
    await page.goto('https://www.extra.com.br/busca?q=cerveja'); 
    
    const result = await page.evaluate(() => {
        const beers = [];
        const nextButton = document.querySelector('li.neemu-pagination-next'); 
        console.log(nextButton); 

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

    browser.close();
    return result;
};

scrape()
    .then((value) => {
        const timestamp = new Date().getTime();
        fs.writeFileSync(`reports/beers-${timestamp}.json`, JSON.stringify(value), err => {
            if (err) throw err;
        });
    })
    .catch(() => { 
        return 'Erro ao consultar informações';
    });