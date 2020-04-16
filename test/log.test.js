/* eslint-disable func-style */
/* eslint-disable no-undef */
const assert = require('assert');
const log = require('../src/helpers/log'); 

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

    describe('readDirectory', () => {
        it('deve ler diretório de resultados', () => {
            const files = log.readDirectory('tmp/results');
            assert.notEqual(files.length, null);
        });

        it('deve ler diretório de logs', () => {
            const files = log.readDirectory('tmp/logs');
            assert.notEqual(files.length, null);
        });
    });

    describe('checkDirectory', () => {
        it('deve verificar existência de diretório', () => {
            log.checkDirectory('tmp');
            const files = log.readDirectory('tmp');
            assert.notEqual(files.length, null);
        });
    });

    describe('logToFile', () => {
        it('deve criar arquivo de log com erro', () => {
            log.logToFile(getErrorException());
            const files = log.readDirectory('tmp/logs');
            assert.notEqual(files.length, null);
        });
    });
});