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

    describe('getResultFile', () => {
        it('deve ler conteúdo do arquivo', () => {
            const files = fileHelper.readDirectory('tmp/results');
            const file = `tmp/results/${files[0]}`;
            const content = fileHelper.readFile(file);
            const json = JSON.parse(content); 
            const last = json[0];
            assert.notEqual(content, "");
            assert.notEqual(last, null);
            assert.notEqual(last.title, null);
        });
    });
});