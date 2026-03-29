// src/pkg/rabbitmq/connection.js
// Fungsi untuk membuat koneksi AMQP ke RabbitMQ
// Padanan dari pkg/rabbitmq/connection.go di referensi Go
//
// PERBAIKAN dari referensi:
// Referensi Go tidak punya retry logic — jika RabbitMQ belum siap, langsung crash.
// Di sini kita tambahkan retry dengan exponential delay agar lebih fault-tolerant.

'use strict';

const amqp = require('amqplib');

/**
 * Membuat koneksi ke RabbitMQ dengan retry logic
 * @param {string} url - AMQP URL, contoh: amqp://guest:guest@localhost:5672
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
      // Tunggu sebelum retry (exponential: 1s, 2s, 3s, dst)
      const delayMs = attempt * 1000;
      console.log(`Retrying in ${delayMs / 1000}s...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

module.exports = { createConnection };
