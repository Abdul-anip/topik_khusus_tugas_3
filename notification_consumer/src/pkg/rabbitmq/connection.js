// src/pkg/rabbitmq/connection.js
// Identik dengan milik publisher — shared utility untuk koneksi AMQP
// Kedua service menggunakan URL dan protokol yang sama

'use strict';

const amqp = require('amqplib');

/**
 * Membuat koneksi ke RabbitMQ dengan retry logic
 * @param {string} url - AMQP URL
 * @param {number} maxRetries - jumlah maksimal percobaan (default: 5)
 * @returns {Promise<amqp.Connection>}
 */
async function createConnection(url, maxRetries = 5) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const connection = await amqp.connect(url);
      console.log('Successfully connected to RabbitMQ');
      return connection;
    } catch (err) {
      console.error(`[Attempt ${attempt}/${maxRetries}] Failed to connect to RabbitMQ: ${err.message}`);
      if (attempt === maxRetries) {
        throw new Error(`Failed to connect to RabbitMQ after ${maxRetries} attempts`);
      }
      const delayMs = attempt * 1000;
      console.log(`Retrying in ${delayMs / 1000}s...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

module.exports = { createConnection };
