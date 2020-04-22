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
            fileHelper.writeToFile('tmp/logs', 'test.txt', 'Teste');
            const files = fileHelper.readDirectory('tmp/logs');
            const file = `tmp/logs/${files[0]}`;
            const content = fileHelper.readFile(file);
            fileHelper.deleteFile('tmp/logs/test.txt');

            assert.notEqual(content, "");
        });
    });

    describe('getMoreRecentResult', () => {
        it('deve retornar o resultado mais recente dos arquivos', () => {
            const data = [{title:"title1"},{title:"title2"}];
            fileHelper.writeToFile('tmp/results', 'test-results.json', JSON.stringify(data, null, 4));
            const last = fileHelper.getMoreRecentResult('test');
            fileHelper.deleteFile('tmp/results/test-results.json');

            assert.notEqual(last, "");
            assert.notEqual(last, null);
            assert.notEqual(last.title, null);
        });
    });
    
    describe('deleteFile', () => {
        it('deve apagar arquivo', () => {
            const filename = 'tmp/logs/delete.txt';
            fileHelper.writeToFile('tmp/logs', 'delete.txt', 'Teste');
            fileHelper.deleteFile(filename);
            const content = fileHelper.readFile(filename);

            // assert.throws(function() { fileHelper.readFile(filename) }, "");
            assert.equal(content, "");
        });
    });
});