const assert = require('assert');
const ResultsEvent = require('../src/events/results-events'); 

describe('ResultsEvent', () => {
    it('teste retorno de evento', () => {
        const ev = new ResultsEvent(); 
        let result = null; 

        ev.on('event', (event) => {
            result = event;
        });

        ev.emit('event', { title: 'title'});

        assert.notEqual(result, null);
        assert.equal(result.title, 'title');
    });
});