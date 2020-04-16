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
     * @param {string} filename Nome do arquivo a ser criado
     * @param {object} data Conteúdo que deve ser escrito no arquivo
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
    }
}

module.exports = self;