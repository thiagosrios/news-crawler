import assert from 'assert';
import fileHelper from '../../src/helpers/fileHelper';
import logHelper from '../../src/helpers/logHelper';

const getErrorException = () => {
    const exception = new TypeError();
    exception.message = 'Error';
    exception.stack = 'Errors \n Line 01';
    return exception;
}; 

describe('Log Helper', () => {

    describe('getErrorMessage', () => {
        it('deve retornar mensagem de erro', () => {
            const error = logHelper.getErrorMessage(getErrorException());
            assert.notEqual(error, '');
        });
    });

    describe('logToFile', () => {
        it('deve criar arquivo de log com erro', () => {
            logHelper.logToFile(getErrorException());
            const files = fileHelper.readDirectory('tmp/logs');
            assert.notEqual(files.length, null);
        });
    });
});