/* eslint-disable func-style */
/* eslint-disable no-undef */
const assert = require('assert');
const fileHelper = require('../src/helpers/file'); 

describe('File Helper', () => {

    describe('readDirectory', () => {
        it('deve ler diretório de resultados', () => {
            const files = fileHelper.readDirectory('tmp/results');
            assert.notEqual(files.length, null);
        });

        it('deve ler diretório de logs', () => {
            const files = fileHelper.readDirectory('tmp/logs');
            assert.notEqual(files.length, null);
        });
    });

    describe('checkDirectory', () => {
        it('deve verificar existência de diretório', () => {
            fileHelper.checkDirectory('tmp');
            const files = fileHelper.readDirectory('tmp');
            assert.notEqual(files.length, null);
        });
    });

    describe('readFile', () => {
        it('deve ler conteúdo do arquivo', () => {
            fileHelper.createFile('tmp/logs', 'logs', 'Teste');
            const files = fileHelper.readDirectory('tmp/logs');
            const file = `tmp/logs/${files[0]}`;
            const content = fileHelper.readFile(file);
            
            assert.notEqual(content, "");
        });
    });
});