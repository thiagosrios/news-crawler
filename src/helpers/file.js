const fs = require('fs');

const self = {

    /**
     * Verifica existência do diretório e se não existir, cria de maneira recursiva
     * 
     * @param {string} dir Nome do diretório a ser criado
     */
    checkDirectory: (dir) => {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    },

    /**
     * Cria arquivo no caminho especificado por filename
     * 
     * @param {string} directory Nome do diretório onde o arquivo será criado
     * @param {string} filename Nome do arquivo a ser criado
     * @param {string} data Conteúdo que deve ser escrito no arquivo
     */
    createFile: (directory, filename, data) => {
        self.checkDirectory(directory);
        const fullpath = `${directory}/${filename}`;

        if (!fs.existsSync(fullpath)) {
            fs.writeFileSync(fullpath, data, err => {
                if (err) throw err;
            });
        }
    },

    /**
     * Cria arquivo no caminho especificado por filename
     * 
     * @param {string} directory Nome do diretório onde o arquivo está localizado
     * @param {string} filename Nome do arquivo a ser criado
     * @param {object} data Conteúdo que deve ser escrito no arquivo
     */
    writeToFile: (directory, filename, data) => {
        self.checkDirectory(directory);
        const fullpath = `${directory}/${filename}`;

        if (fs.existsSync(fullpath)) {
            fs.appendFileSync(fullpath, data, err => {
                if (err) throw err;
            });
        }
    },

    /**
     * Realiza leitura de diretório, retornando array 
     * com lista de aruivos/diretórios internos
     * 
     * @param {string} dir Nome do diretório a ser criado
     * @returns {Array} Lista de arquivos do diretório lido
     */
    readDirectory: (dir) => {
        let files = [];
        if (fs.existsSync(dir)) {
            files = fs.readdirSync(dir);
        }

        return files; 
    },

    /**
     * Realiza a leitura do arquivo informando, retornando string do conteúdo
     * 
     * @param {string} filepath Caminho do arquivo a ser lido
     * @returns {string} Conteúdo do arquivo
     */
    readFile: (filepath) => {
        let content = "";
        if(fs.existsSync(filepath)) {
            content = fs.readFileSync(filepath, { encoding: 'utf8' }, (err) => { 
                if(err) throw err; 
            });
        }

        return content;
    },

    /**
     * Retorna primeiro registro dos arquivos de report, 
     * geralmente o registro mais atual das páginas 
     * 
     * @returns {object} Objeto com primeiro resultado do arquivo
     */
    getMoreRecentResult: () => {
        let last = null; 
        const folder = 'tmp/results';
        const files = self.readDirectory(folder);

        if (files.length) {
            const key = files.length-1;
            const file = `${folder}/${files[key]}`;
            const content = self.readFile(file);
            const json = JSON.parse(content); 
            last = json[0];
        }

        return last;
    },

    /**
     * Remove o arquivo especificado no parâmetro fullpath
     * 
     * @param {string} fullpath Caminho do arquivo a ser excluído
     */
    deleteFile: (fullpath) => {
        fs.unlinkSync(fullpath, err => {
            if (err) throw err;
        });
    }
}

module.exports = self;