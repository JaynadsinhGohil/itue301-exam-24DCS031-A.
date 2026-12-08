const EventEmitter = require("node:events");

const authEvents = new EventEmitter();

authEvents.on("user:registered", (userId) => {
  console.info(`User registered: ${userId}`);
});

authEvents.on("user:logged-in", (userId) => {
  console.info(`User logged in: ${userId}`);
});

module.exports = authEvents;
