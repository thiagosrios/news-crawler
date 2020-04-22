const assert = require('assert');
const scrap = require('../src/helpers/scrap'); 

describe('Scrap Helper', () => {
    
    describe('removeDuplicates', () => {
        it('deve retornar diferença de arrays', async () => {
            const first = [{ title: 'title1' }, { title: 'title2' }, { title: 'title3' }, { title: 'title4' }, { title: 'title5' }];
            const second = [{ title: 'title1' }, { title: 'title2' }, { title: 'title3' }];
            const diff = await scrap.removeDuplicates(first, second);

            assert.notEqual(diff, null);
            assert.equal(diff.length, 2);
        });
    });

    // describe('createBrowserAndSetPage', () => {
    //     it('deve retornar instância de browser', async () => {
    //         const obj = await scrap.createBrowserAndSetPage('https://www.google.com');
    //         scrap.closeBrowser();
    //         assert.notEqual(obj, null);
    //     });
    // });
});