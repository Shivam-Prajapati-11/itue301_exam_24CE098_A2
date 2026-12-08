const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

// Export a single shared instance
module.exports = new ParcelEventEmitter();
