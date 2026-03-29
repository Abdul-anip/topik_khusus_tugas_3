// src/config/config.js
// Memuat konfigurasi dari file .env menggunakan dotenv
// Consumer tidak butuh PORT karena tidak expose HTTP server

'use strict';

require('dotenv').config();

const config = {
  rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
  exchangeName: process.env.EXCHANGE_NAME || 'notifications',
};

console.log(`Using Exchange: ${config.exchangeName}`);

module.exports = config;
