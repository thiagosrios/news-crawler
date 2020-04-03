const fs = require('fs')

const DIR = 'reports';
const EXTENSION = 'json'; 

const self = {

    /**
     * Retorna valor de timestamp para uso na criação dos arquivos
     */
    getTimestamp: () => {
        const now = new Date().toISOString();
        return now.replace(/(Z|T|[^\w\s])/g, '');
    }, 

    /**
     * Cria arquivo 'report' com representação em json dos resultados obtidos no scrap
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
    
        const timestamp = self.getTimestamp();
        const fullpath = `${DIR}/${filename}-${timestamp}.${EXTENSION}`; 
        const data = JSON.stringify(content, null, 4); 
    
        fs.writeFileSync(fullpath, data, err => {
            if (err) throw err;
        });
    }
}

module.exports = self;