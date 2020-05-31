import ApiService from './src/services/api.service';
import Crawler from './src/crawler'; 
import logHelper from './src/helpers/logHelper'; 

/**
 * Inicializa captura de informações dos sites através do termo 
 * de pesquisa, inicializando script de Crawler
 */
(async () => {
    await ApiService.verifyAPIStatus()
        .catch(error => {
            logHelper.logError(error);
            console.log(error);
            // eslint-disable-next-line no-undef
            process.exit();
        });
        
    const search = 'covid';
    Crawler.initialize(search, false); 
})();