import http from 'http'; 

const host = 'localhost';
const headers = { 'Content-Type': 'application/json' };
const port = 3000;

const HttpHelper = {

    /**
     * Criar objeto de requisição através do método e caminho do serviço
     * 
     * @param {string} method Tipo de requisição a ser realizada (POST | GET, etc)
     * @param {string} path Action a ser consumida no serviço alvo, especificado por host
     */
    createRequest: (method, path) => {
        try {
            const config = { method, host, path, port, headers };
    
            return http.request(config, (res) => { 
                res.setEncoding('utf8');
            });
            
        } catch (error) {
            throw new Error('Erro ao criar requisição');
        }
    },

    /**
     * Envia requisição POST para criação de resource no serviço alvo
     * 
     * @param {object} data Objeto para envio e criação de resource no serviço 
     * @param {string} path Action a ser consumida no serviço alvo, especificado por host
     */
    postRequest: (data, path) => {
        try {
            const request = HttpHelper.createRequest('POST', path); 
            request.write(JSON.stringify(data));
            request.end();
        } catch (error) {
            throw new Error('Erro ao enviar requisição');
        }
    },

    sendResults: (results, path = '/news') => {
        for (const result of results) {
            HttpHelper.postRequest(result, path);                                                        
        }
    }
};

export default HttpHelper;