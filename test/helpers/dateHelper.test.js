import assert from 'assert';
import dateHelper from '../../src/helpers/dateHelper';

describe('Date Helper', () => {

    describe('getTimestamp', () => {
        it('deve retornar timestamp', () => {
            const now = dateHelper.getTimestamp();
            assert.notEqual(now, null);
        });
    });

    describe('getDate', () => {
        it('deve retornar data atual', () => {
            const now = dateHelper.getDate();
            assert.notEqual(now, null);
        });
    });

    describe('getMonthByName', () => {
        it('deve retornar número do mês', () => {
            const month = dateHelper.getMonthByName('Abril');
            assert.notEqual(month, null);
        });
    });
    
    describe('calculateElapsedTime', () => {
        it('deve calcular tempo de duração a partir de instante informado', () => {
            const now = new Date();
            setTimeout(() => {
                let duration = dateHelper.calculateElapsedTime(now);
                assert.notEqual(duration, null);
                assert.notEqual(duration, "00:00:00:000");
            }, 2000);
        });
    });

    describe('parseData', () => {
        it('deve converter string no formato dd/mm/yyyy hh:mm:ss em objeto', () => {
            const dateHelpertime = dateHelper.parseData('20/10/2020 00h00');
            assert.notEqual(dateHelpertime, null);
            assert.notEqual(dateHelpertime.timestamp, null);
        });

        it('deve converter texto com expressão de data em objeto', () => {
            const dateHelpertime = dateHelper.parseData('há 2 horas');
            assert.notEqual(dateHelpertime, null);
            assert.notEqual(dateHelpertime.timestamp, null);
        })
    });

    describe('extractDate', () => {
        it('deve extrair objeto de data da string no formato dd/mm/yyyy hh:mm:ss', () => {
            const test = dateHelper.extractDate('10/10/2020 10h00');
            assert.notEqual(test, null);
            assert.equal(test.day, 10);
        });
    });

    describe('extractDateFromText', () => {
        it('deve extrair objeto de data da string com expressão de momento', () => {
            const test = dateHelper.extractDateFromText('publicado há 2 dias');
            assert.notEqual(test, null);
            assert.notEqual(test.timestamp, null);
        });
    });

    describe('extractDateFromText', () => {
        it('deve extrair objeto de data da string com expressão de momento', () => {
           const moments = dateHelper.unitOfTimes();
            for (let key in moments) {
                if (moments.hasOwnProperty(key)) {
                    let element = moments[key];
                    let test = dateHelper.getUnifOfTime(key);
                    assert.notEqual(test, null);
                    assert.equal(test, element);                    
                }
            }
        });
    });
});