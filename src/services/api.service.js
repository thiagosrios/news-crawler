import LogHelper from '../helpers/logHelper';
import axios from 'axios';
import config from '../configuration/config'; 

const { API_HOST, API_PORT, API_NEWS_ACTION } = config; 

const ApiService = {

    /**
     * Retorna url de base para consumo da API
     * 
     * @param {string} path Action de alvo na API
     * @returns {string} Url de destino
     */
    getUrlBase: (path = null) => {
        let url = `http://${API_HOST}:${API_PORT}/`;
        if(path !== null) {
            url += path;
        } 

        return url;
    },
    
    /**
     * Testa funcionamento da API para envio de resultados
     */
    verifyAPIStatus: async () => {
        let working = false;
        await axios.get(ApiService.getUrlBase())
            .then(response => { 
                if(response && response.data) {
                    working = true;
                } 
            })
            .catch((error) => {
                LogHelper.logError(error);
                throw new Error("API não está executando");
            });

        return working;
    },

    /**
     * Envia resultados obtidos na extração para a API
     * 
     * @param {object} results Lista de resultados obtidas pelos Observables da extração
     * @param {string} path Nome da action usada para inclusão de dados na API 
     */
    sendResults: (results) => {
        const url = ApiService.getUrlBase(API_NEWS_ACTION);
        for (const result of results) {
            axios.post(url, result);                                                        
        }
    }
}

export default ApiService;