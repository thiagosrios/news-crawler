/* eslint-disable func-style */
/* eslint-disable no-undef */
const assert = require('assert');
const log = require('../src/helpers/file'); 

describe('File Helper', () => {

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
});