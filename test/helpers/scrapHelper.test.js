import assert from 'assert';
import scrapHelper from '../../src/helpers/scrapHelper';

describe('Scrap Helper', () => {
    
    describe('removeDuplicates', () => {
        it('deve retornar diferença de arrays', async () => {
            const first = [{ title: 'title1' }, { title: 'title2' }, { title: 'title3' }, { title: 'title4' }, { title: 'title5' }];
            const second = [{ title: 'title1' }, { title: 'title2' }, { title: 'title3' }];
            const diff = await scrapHelper.removeDuplicates(first, second);

            assert.notEqual(diff, null);
            assert.equal(diff.length, 2);
        });
    });
});