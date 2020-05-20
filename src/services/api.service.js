import axios from 'axios';

const ApiService = {

    /**
     * Testa funcionamento da API para envio de resultados
     */
    testApiWorking: async () => {
        let working = false;
        await axios.get('http://localhost:3000/')
            .then(response => { 
                if(response && response.data) {
                    working = true;
                } 
            })
            .catch(error => console.log(error));

        return working;
    },

    /**
     * Envia resultados obtidos na extração para a API
     * 
     * @param {object} results Lista de resultados obtidas pelos Observables da extração
     * @param {string} path Nome da action usada para inclusão de dados na API 
     */
    sendResults: (results) => {
        const url = `http://localhost:3000/news`;
        for (const result of results) {
            axios.post(url, result);                                                        
        }
    }
}

export default ApiService;