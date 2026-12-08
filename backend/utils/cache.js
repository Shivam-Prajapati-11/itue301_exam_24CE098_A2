const NodeCache = require('node-cache');

// Single shared cache instance with 60-second TTL
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
