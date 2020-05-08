import assert from 'assert';
import crawlerHelper from '../../src/helpers/crawlerHelper';
import path from 'path'; 

const file = path.resolve(process.cwd(), 'test/files/test.html');
const config = { 
    url: `file://${file}`, 
    headless: true, 
    site: 'test',
    search: 'test' 
};

describe('Scrap Helper', () => {
    let browser = null;
    let page = null; 

    describe('removeDuplicates', async () => {
        it('deve retornar diferença de arrays', async () => {
            const first = [{ title: 'title1' }, { title: 'title2' }, { title: 'title3' }, { title: 'title4' }, { title: 'title5' }];
            const second = [{ title: 'title1' }, { title: 'title2' }, { title: 'title3' }];
            const diff = await crawlerHelper.removeDuplicates(first, second);

            assert.notEqual(diff, null);
            assert.equal(diff.length, 2);
        });
    });

    describe('createBrowser', () => {
        it('deve criar instância de Browser', async () => {
            browser = await crawlerHelper.createBrowser(config);

            assert.notEqual(browser, null);
        });
    });

    describe('createAndConfigurePage', () => {
        it('deve criar instância de Page', async () => {
            browser = await crawlerHelper.createBrowser(config);
            page = await crawlerHelper.createAndConfigurePage(config, browser);

            assert.notEqual(browser, null);
            assert.notEqual(page, null);
            await crawlerHelper.closePage(browser, page);
        });

        it('deve retornar exception ao criar page sem browser', async () => {
            crawlerHelper.createAndConfigurePage(config, null)
                .then(
                    (result) => Promise.reject(new Error(result)),
                    (err) => assert.notEqual(err, null)
                );
        });
    });

    describe('newPageWithNewContext', () => {
        it('deve criar instância de Page', async () => {
            browser = await crawlerHelper.createBrowser(config);
            page = await crawlerHelper.newPageWithNewContext(browser);

            assert.notEqual(browser, null);
            assert.notEqual(page, null);
        });
    });

    describe('closePage', () => {
        it('deve encerrar instância de Page', async () => {
            browser = await crawlerHelper.createBrowser(config);
            page = await crawlerHelper.createAndConfigurePage(config, browser);
            assert.notEqual(browser, null);
            assert.notEqual(page, null);

            await crawlerHelper.closePage(browser, page);
            await crawlerHelper.closeBrowser();
            assert.equal(crawlerHelper.browser, null);
            assert.equal(browser.isConnected(), false);
            assert.equal(page.isClosed(), true);
        });
    });

    describe('closeBrowser', () => {
        it('deve encerrar instância de Browser', async () => {
            browser = await crawlerHelper.createBrowser(config);
            assert.notEqual(browser, null);

            await crawlerHelper.closeBrowser();
            assert.equal(crawlerHelper.browser, null);
            assert.equal(browser.isConnected(), false);
        });
    });

    describe('getSelector', () => {
        it.skip('deve capturar seletor dentro da página', async () => {
            browser = await crawlerHelper.createBrowser(config);
            page = await crawlerHelper.newPageWithNewContext(browser);
            let selector = await crawlerHelper.getSelector(page, "ul.search-list > li.list", "test");

            await crawlerHelper.closeBrowser();
            assert.notEqual(selector.length, 0);
        });
    });

    afterEach(async () => {
        await crawlerHelper.closeBrowser();
        browser = null;
        page = null;
    })
});