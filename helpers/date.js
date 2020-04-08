const moment = require('moment');

const self = {
    
    /**
     * Retorna valor de timestamp para uso na criação dos arquivos
     */
    getTimestamp: () => {
        const now = new Date().toISOString();
        return now.replace(/(Z|T|[^\w\s])/g, '');
    },
    
    /**
     * Retorna a data atual no formato DDMMYYYY
     */
    getDate: () => {
        return moment().format("DDMMYYYY");
    },

    /**
     * Retorno número do mês a partir do nome em Pt-Br
     * 
     * @param {string} monthName Nome do mês em português
     * @returns {number} Número correspondente ao mês buscado 
     */
    getMonthByName: (monthName) => {
        moment.locale('pt'); 
        return moment().month(monthName).format("M");
    },

    /**
     * Calcula o tempo de duração a partir de um datetime inicial
     * 
     * @param {Date} start Objeto Date com valor inicial para cálculo de duração
     * @return {string} Tempo de duração no formato hh:mm:ss
     */
    calculateElapsedTime: (start) => {
        const finish = moment();
        let elapsedTime = "00:00:00"; 

        if (start) {
            const difference = moment(finish).diff(start);
            const duration = moment.duration(difference);
            elapsedTime = Math.floor(duration.asHours()) + moment.utc(difference).format(":mm:ss");            
        }

        return elapsedTime;
    }
}

module.exports = self; 