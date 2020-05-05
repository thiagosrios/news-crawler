import dateHelper from '../helpers/dateHelper';

/**
 * Realiza leitura das páginas web e captura elementos da 
 * página através do uso da biblioteca puppeter
 */
const self = {
    config: {
        site: 'Época',
        alias: 'epoca',
        url: 'https://epoca.globo.com/',
        selectors: {
            searchInput: '#search-widget__field',
            button: 'div.pagination > ul.unstyled.unbordered > li > a.proximo.fundo-cor-produto',
            list: 'ul.resultado_da_busca.unstyled > li.species-materia > div.busca-materia-padrao'
        },
        resultsPerPage: 10,
        type: 'pagination',
        inputSearch: true,
        headless: true
    },

    /**
     * Método usado como callback para extração de resultados no método getResults
     * 
     * @param {object} elements Array de elementos para extração dos componentes da página
     * @returns {Array} Retorna array de elementos extraídos da páginas
     */
    extractResults: async (elements) => {
        const results = [];
        
        if(elements.length) {
            for(let item of elements) {
                let title = await item.$eval('a.cor-produto.busca-titulo', node => node.innerText.trim());
                let url = await item.$eval('a.cor-produto.busca-titulo', node => node.getAttribute('href'));
                let dataInfo = await item.$eval('p.busca-editorial > span.busca-tempo-decorrido', node => node.innerText.trim());

                if(title !== "" && url !== "") {
                    const date = dateHelper.parseData(dataInfo);
                    results.push({ title, url, site: self.config.site, date });            
                }
            }
        }
        
        return results;
    }
}

module.exports = self;