import fs from 'fs'; 

const fileHelper = {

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
     * Escreve conteúdo informado em data no arquivo especificado por directory 
     * e filename. Se o arquivo não existir, cria um novo e escreve conteúdo 
     * 
     * @param {string} directory Nome do diretório onde o arquivo está localizado
     * @param {string} filename Nome do arquivo a ser criado
     * @param {object} data Conteúdo que deve ser escrito no arquivo
     */
    writeToFile: (directory, filename, data) => {
        fileHelper.checkDirectory(directory);
        const fullpath = `${directory}/${filename}`;

        if (fs.existsSync(fullpath)) {
            fs.appendFileSync(fullpath, data, err => {
                if (err) throw err;
            });
        } else {
            fs.writeFileSync(fullpath, data, err => {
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
     * Retorna registro mais recente da lista, primeiro índice do 
     * primeiro arquivo criado (resultado mais recente no processamento)  
     * 
     * @param {string} filter Termo a ser filtrado para busca de arquivos 
     * @returns {object} Objeto com primeiro resultado do arquivo
     */
    getMoreRecentResult: (filter) => {
        let last = null; 
        const folder = 'tmp/results';
        const files = fileHelper.readDirectory(folder);
        const filteredFiles = files.filter(file => file.includes(filter)); 

        if (filteredFiles.length) {
            const file = `${folder}/${filteredFiles[0]}`;
            const content = fileHelper.readFile(file);
            const json = JSON.parse(content); 
            last = json.length ? json[0] : null;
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

export default fileHelper;