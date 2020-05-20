import Buffer from 'buffer';
import http from 'http'; 

const host = 'localhost';
const headers = { 'Content-Type': 'application/json' };
const port = 3000;

const HttpHelper = {

    /**
     * Cria objeto de requisição POST com o caminho do serviço informado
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
     * Realiza requisição GET no serviço
     * 
     * @param {string} path Action a ser consumida no serviço alvo
     */
    getRequest: async (path) => {
        try {
            const method = 'GET';
            const config = { method, host, path, port, headers };
            let body = []; 

            await http.get(config, response => {
                response.setEncoding('utf8');
                response.on('data', (data) => {
                    body.push(data);
                }).on('end', () => {
                    body = Buffer.concat(body).toString();
                });
            });
            
            return body;
        } catch(error) {
            throw new Error("Erro ao enviar requisição");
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
    }
};

export default HttpHelper;