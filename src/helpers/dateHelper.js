import moment from 'moment';

const dateHelper = {

    ptBrDatetimeFormat: "DD/MM/YYYY HH:mm:ss",

    unitOfTimes: () => {
        return {
            anos: 'years',
            meses: 'months',
            dias: 'days',
            horas: 'hours',
            minutos: 'minutes',
            segundos: 'seconds'
        };
    }, 

    /**
     * Retorna valor de timestamp para uso na criação dos arquivos
     */
    getTimestamp: () => {
        return moment().format("DDMMYYYYHHmmss");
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
     * @returns {number} Número correspondente ao mês informado 
     */
    getMonthByName: (monthName) => {
        moment.locale('pt'); 
        return moment().month(monthName).format("M");
    },

    /**
     * Retona lista de meses no formato longo
     * @returns {object} Lista de meses
     */
    getListOfMonths: () => {
        moment.locale('pt-br'); 
        return moment.months();
    },

    /**
     * Busca string de mês no campo de publição
     * 
     * @param {string} date String de publicação
     * @returns {number} Número do mês encontrado
     */
    searchMonthInText: (month) => {
        let monthLower = month.toLowerCase();
        const months = dateHelper.getListOfMonths(); 
        let find = months.find(e => { 
            let mes = e.toLowerCase();
            return (monthLower.indexOf(mes) > -1) ? e : "";
        });

        return find ? dateHelper.getMonthByName(find) : null;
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
            elapsedTime = Math.floor(duration.asHours()) + moment.utc(difference).format(":mm:ss:SSS");            
        }

        return elapsedTime;
    },

    /**
     * Extrai dados da data a partir de string no formato dd/mm/yyyy hh:mm
     * 
     * @param {string} date String contendo informação da data
     * @returns {object} Objeto contendo dados da data de publicação 
     */
    parseData: (date) => {
        try {
            let datetime = {}; 
            if(date) {
                if (date.match(/\d{2}\/\d{2}\/\d{4}\s*\d{2}.\d{2}/g) || date.match(/\d{2}\sde\s\w*\sde\s\d{4}/g)) {
                    datetime = dateHelper.extractDate(date);
                } else {
                    datetime = dateHelper.extractDateFromText(date);
                }
            }
    
            return datetime;
        } catch(exception) {
            console.log(exception);
            return null;
        }
    }, 

    /**
     * Define um datetime a partir do texto no formato DD/MM/YYYY hh:mm:ss
     *      
     * @param {string} date String contendo informação da data
     * @returns {object} Objeto contendo dados da data de publicação 
     */
    extractDate: (date) => {
        let datetime = {}; 
        const matches = date.match(/\d+/g); 

        if (matches) {
            const parts = matches.map(String);
            const searchMonthByName = dateHelper.searchMonthInText(date);
            if(searchMonthByName) {
                parts.splice(1, 0, searchMonthByName);
            }
            const [ day, month, year, hour, minute ] = parts; 
            datetime = { day, month: month-1, year, hour, minute, second: 0 }; 
            datetime.timestamp = moment(datetime).format(dateHelper.ptBrDatetimeFormat);  
            datetime.date = moment(datetime).toISOString();            
        }

        return datetime;
    },

    /**
     * Define um datetime a partir do texto exibido, se não estiver no formato DD/MM/YYYY hh:mm:ss
     *      
     * @param {string} date String contendo informação da data
     * @returns {object} Objeto contendo dados da data de publicação 
     */
    extractDateFromText: (date) => {
        let datetime = {}; 
        const matches = date.match(/\d+/g);

        if(matches) {
            const parts = matches.map(String);
            const value = parts[0]; 
            const unit = dateHelper.getUnifOfTime(date); 
            const subtract = moment().subtract(value, unit); 
            datetime = { subtract };
            datetime.timestamp = subtract.format(dateHelper.ptBrDatetimeFormat);
            datetime.date = moment(subtract).toISOString();
        }

        return datetime; 
    }, 

    /**
     * Extrai a unidade de tempo a partir do texto enviado
     * 
     * @param {string} text Texto a ser reconhecido
     */
    getUnifOfTime: (text) => {
        const moments = dateHelper.unitOfTimes();
        for (let key in moments) {
            if (moments[key] && text.indexOf(key) > -1) {
                return moments[key];                                 
            }
        }

        return 'hours'; 
    }
}

export default dateHelper; 