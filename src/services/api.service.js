import HttpHelper from '../helpers/httpHelper';

const ApiService = {

    /**
     * Testa funcionamento da API para envio de resultados
     */
    testApiWorking: async () => {
        const home = await HttpHelper.getRequest('/');
        console.log(home);
        return home;
    },

    /**
     * Envia resultados obtidos na extração para a API
     * 
     * @param {object} results Lista de resultados obtidas pelos Observables da extração
     * @param {string} path Nome da action usada para inclusão de dados na API 
     */
    sendResults: (results, path = '/news') => {
        for (const result of results) {
            HttpHelper.postRequest(result, path);                                                        
        }
    }
}

export default ApiService;