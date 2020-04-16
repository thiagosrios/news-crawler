const fs = require('fs')
const date = require('./date'); 

const DIR = 'tmp/results';
const LOG_DIR = 'tmp/logs';
const EXTENSION = 'json'; 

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
     * Cria arquivo 'result' com representação em JSON dos resultados obtidos no scrap
     * Verifica inicialmente a existência de diretório principal para gravação dos arquivo
     * e em seguida, formata os dados para criação e escrita dos arquivos
     *  
     * @param {string} filename Nome do arquivo a ser criado (formato json)
     * @param {object} content Conteúdo que deve ser escrito no arquivo
     */
    createReportFiles: (filename, content) => {
        self.checkDirectory(DIR);
        const timestamp = date.getTimestamp();
        const fullpath = `${DIR}/${filename}-${timestamp}.${EXTENSION}`; 
        const data = JSON.stringify(content, null, 4); 
    
        fs.writeFileSync(fullpath, data, err => {
            if (err) throw err;
        });
    },

    /**
     * Cria arquivo de log com os erros de processamento das páginas
     * 
     * @param {string} message Conteúdo que deve ser escrito no arquivo
     * @param {string} type Tipo de arquivo de log a ser criado
     */
    logToFile: (message, type = 'error') => {
        self.checkDirectory(LOG_DIR);
        const fullpath = `${LOG_DIR}/${type}-${date.getDate()}.log`; 
        const data = `${date.getTimestamp()}: ${message}\n`;

        fs.appendFileSync(fullpath, data, err => {
            if (err) throw err;
        });
    }, 

    /**
     * Escreve arquivo de log de erro obtendo tipo de erro, 
     * nome do arquivo e número da linha onde o erro foi disparado
     * 
     * @param {object} error Exception gerada para criação do log
     */
    logError: (error) => {
        let message = self.getErrorMessage(error);
        self.logToFile(message);
    },

    /**
     * Retorna tipo de erro, nome do arquivo e número da linha
     * a partir de uma exception disparada 
     * 
     * @param {object} error Exception gerada para criação do log
     * @returns {string} Mensagem de erro a partir da stack
     */
    getErrorMessage: (error) => {
        let errorMessage = "";

        if (error && error.stack) {
            const stack = error.stack;
            const lines = stack.split('\n');
            if (lines) {
                const message = lines[0];
                const line = lines[1].trim(); 
                errorMessage = `${message} | Line: ${line}`;
            }
        }

        return errorMessage;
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