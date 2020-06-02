import LogHelper from '../helpers/logHelper'; 
import axios from 'axios';
import config from '../configuration/config'; 

/**
 * Importação das variáveis de ambiente
 */
const { 
    API_HOST, 
    API_PORT, 
    API_NEWS_ACTION, 
    API_USERNAME,
    API_PASSWORD
} = config; 

/**
 * Configura URL de base para acesso à API
 */
const API_URL = `http://${API_HOST}:${API_PORT}`;

/**
 * Classe de serviço para integração com a API do Crawler
 */
const ApiService = {
    
    /**
     * Configração de URLs usadas na integração com a API
     */
    API_URL,
    API_URL_NEWS: `${API_URL}/${API_NEWS_ACTION}`,
    API_URL_AUTH: `${API_URL}/auth`,

    /**
     * Token de acesso disponibilizado pelo service
     */
    TOKEN: null,
    
    /**
     * Testa funcionamento da API para envio de resultados
     */
    verifyAPIStatus: () => {
        return axios.get(ApiService.API_URL)
            .then(() => console.log("API funcionando"))
            .catch((error) => {
                console.log("API não está executando");
                LogHelper.logError(error);
            });
    },

    /**
     * Obtém token de acesso para realizar requisições na API
     * 
     * @returns {string} Token de acesso para requisições na API
     */
    getAccessToken: async () => {
        if(!ApiService.token) {
            const authData = { username: API_USERNAME, password: API_PASSWORD };
            await axios.post(ApiService.API_URL_AUTH, authData)
                .then((success) => { 
                    if(success.data) {
                        const data = success.data;
                        ApiService.TOKEN = data.accessToken;    
                    }
                })
                .catch(error => {
                    console.log(`Erro de autenticação na API ${error.message}`);
                    LogHelper.logError(error);
                });
        }

        return ApiService.TOKEN;
    },

    /**
     * Retorna header de autorização para autenticar requisições na API
     * 
     * @param {string} token Token obtido na requisição de autenticação
     * @returns {object} Objeto contendo headers para requisições na API  
     */
    setAuthorizationHeaderConfig: async () => {
        const token = await ApiService.getAccessToken();
        return {
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json;charset=UTF-8',
            }
        }  
    },

    /**
     * Envia resultados obtidos na extração para a API
     * 
     * @param {object} results Lista de resultados obtidas pelos Observables da extração
     * @param {string} path Nome da action usada para inclusão de dados na API 
     */
    sendResults: async (results) => {        
        const config = await ApiService.setAuthorizationHeaderConfig();
        for (const result of results) {
            axios.post(ApiService.API_URL_NEWS, result, config)
                .catch(error => LogHelper.logError(`Erro ao cadastrar notícia: ${error.message}`));                                                        
        }
    },

    /**
     * Encontra últimos resultados cadastrados por um site
     * 
     * @param {string} site Nome/alias do site para busca
     */
    findLatestResults: async (site) => {   
        let data = [];      
        const config = await ApiService.setAuthorizationHeaderConfig();
        const url = `${API_URL}/news/latest/${site}`;
        await axios.get(url, config)
            .then((success) => { 
                data = success.data 
            })
            .catch(error => LogHelper.logError(`Erro ao obter últimos resultados: ${error.message}`));

        return data;
    }
}

export default ApiService;