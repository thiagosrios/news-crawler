const fs = require('fs')
const date = require('./date'); 

const DIR = 'results';
const LOG_DIR = 'logs';
const EXTENSION = 'json'; 

const self = {

    /**
     * Cria arquivo 'result' com representação em JSON dos resultados obtidos no scrap
     * Verifica inicialmente a existência de diretório principal para gravação dos arquivo
     * e em seguida, formata os dados para criação e escrita dos arquivos
     *  
     * @param {*} directory Nome do diretório onde deve ser gravado o arquivo
     * @param {*} filename Nome do arquivo a ser criado (formato json)
     * @param {*} content Conteúdo que deve ser escrito no arquivo
     */
    createReportFiles: (filename, content) => {
        if (!fs.existsSync(DIR)) {
            fs.mkdirSync(DIR);
        }
    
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
     * @param {*} message Conteúdo que deve ser escrito no arquivo
     */
    logToFile(message) {
        if (!fs.existsSync(LOG_DIR)) {
            fs.mkdirSync(LOG_DIR);
        }
        
        const timestamp = date.getDate();
        const fullpath = `${LOG_DIR}/log-${timestamp}.txt`; 
        const data = `${timestamp}: ${message}\n`;

        fs.appendFileSync(fullpath, data, err => {
            if (err) throw err;
        });
    }
}

module.exports = self;