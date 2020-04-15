const self = {
    
    /**
     * Ordena os objetos do array por data, em ordem crescente
     * 
     * @param {object} a Objeto para comparação
     * @param {object} b Objeto para comparação
     */
    sortByDate(a, b) {
        if (a && b && a.date && b.date) {
            if (a.date > b.date) {
                return true;
            }             
        }
        
        return false;
    },

    /**
     * Ordena os objetos do array por data, em ordem crescente
     * 
     * @param {object} a Objeto para comparação
     * @param {object} b Objeto para comparação
     */
    sortByDateDesc(a, b) {
        if (a && b && a.date && b.date) {
            if (b.date > a.date) {
                return true;
            }             
        }
        
        return false;
    }
}

module.exports = self;