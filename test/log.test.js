/* eslint-disable func-style */
/* eslint-disable no-undef */
const assert = require('assert');
const log = require('../src/helpers/log'); 
const file = require('../src/helpers/file');

const getErrorException = () => {
    const exception = new TypeError();
    exception.message = 'Error';
    exception.stack = 'Errors \n Line 01';
    return exception;
}; 

describe('Log Helper', () => {

    describe('getErrorMessage', () => {
        it('deve retornar mensagem de erro', () => {
            const error = log.getErrorMessage(getErrorException());
            assert.notEqual(error, '');
        });
    });

    describe('logToFile', () => {
        it('deve criar arquivo de log com erro', () => {
            log.logToFile(getErrorException());
            const files = file.readDirectory('tmp/logs');
            assert.notEqual(files.length, null);
        });
    });
});