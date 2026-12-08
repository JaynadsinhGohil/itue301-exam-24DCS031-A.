const EventEmitter = require("node:events");

class ParcelEventEmitter extends EventEmitter {}

module.exports = new ParcelEventEmitter();
