import dateHelper from './dateHelper'; 
import fileHelper from './fileHelper'; 

const LogHelper = {    
    RESULT_DIR: 'tmp/results',
    FAILED_DIR: 'tmp/failed',
    LOG_DIR: 'tmp/logs',

    /**
     * Cria arquivo 'result' com representação em JSON dos resultados obtidos no scrap
     * Verifica inicialmente a existência de diretório principal para gravação dos arquivo
     * e em seguida, formata os dados para criação e escrita dos arquivos
     *  
     * @param {string} filename Nome do arquivo a ser criado (formato json)
     * @param {object} content Conteúdo que deve ser escrito no arquivo
     * @param {boolean} failed Flag para marcar tentativa de envio com falha, armazenando em outra pasta
     */
    createReportFiles: (filename, content, failed = null) => {
        if(filename !== null && content !== null) {
            const fullpath = `${filename.toLowerCase()}-${dateHelper.getTimestamp()}.json`; 
            const data = JSON.stringify(content, null, 4); 
            const dir = failed ? LogHelper.FAILED_DIR : LogHelper.RESULT_DIR;
            fileHelper.writeToFile(dir, fullpath, data);
        }
    },

    /**
     * Cria arquivo de log com os erros de processamento das páginas
     * 
     * @param {string} message Conteúdo que deve ser escrito no arquivo
     * @param {string} type Tipo de arquivo de log a ser criado
     */
    logToFile: (message, type = 'error') => {
        const filename = `${type}-${dateHelper.getDate()}.log`; 
        const data = `${dateHelper.getTimestamp()}: ${message}\n`;
        fileHelper.writeToFile(LogHelper.LOG_DIR, filename, data);
    }, 

    /**
     * Cria entrada de log no arquivo info para tempo de duração de carga da processamento
     * 
     * @param {Date} start Objeto date com o início da operação
     * @param {object} config Objeto de configuração do site capturado
     */
    logElapsedTime(start, config) {
        let { count, site } = config;
        const duration = dateHelper.calculateElapsedTime(start);
        const startString = start.toISOString();
        LogHelper.logToFile(`Site: ${site} - Registros: ${count} - Início: ${startString} - Duração: ${duration}`, 'info');
    },

    /**
     * Escreve arquivo de log de erro obtendo tipo de erro, 
     * nome do arquivo e número da linha onde o erro foi disparado
     * 
     * @param {object} error Exception gerada para criação do log
     */
    logError: (error) => {
        let message = LogHelper.getErrorMessage(error);
        LogHelper.logToFile(message);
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
    }
}

export default LogHelper;