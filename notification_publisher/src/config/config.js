// src/config/config.js
// Memuat konfigurasi dari file .env menggunakan dotenv
// Mirip dengan config/config.go di referensi Go yang menggunakan envconfig

'use strict';

require('dotenv').config();

const config = {
  port: process.env.PORT || '3000',
  rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
  exchangeName: process.env.EXCHANGE_NAME || 'notifications',
};

console.log(`Using Exchange: ${config.exchangeName}`);

module.exports = config;
