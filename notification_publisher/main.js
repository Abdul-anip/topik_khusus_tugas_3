// main.js — Entry point notification_publisher
// Padanan dari main.go di referensi Go
//
// Alur inisialisasi:
//  1. Load konfigurasi dari .env
//  2. Buat koneksi ke RabbitMQ
//  3. Inisialisasi layer Repository → UseCase → Handler (Dependency Injection)
//  4. Setup Express server dan register route
//  5. Jalankan server

'use strict';

const express = require('express');
const config = require('./src/config/config');
const { createConnection } = require('./src/pkg/rabbitmq/connection');
const { RabbitMQRepository } = require('./src/repository/rabbitmqRepo');
const { MessageUseCase } = require('./src/usecase/messageUseCase');
const { MessageHandler } = require('./src/handler/handler');

async function main() {
  // Step 1: Buat koneksi ke RabbitMQ
  const connection = await createConnection(config.rabbitmqUrl);

  // Step 2: Dependency Injection — bangun dari bawah ke atas
  // Repository → UseCase → Handler
  const repository = new RabbitMQRepository(connection, config.exchangeName);
  const useCase = new MessageUseCase(repository);
  const handler = new MessageHandler(useCase);

  // Step 3: Setup Express app
  const app = express();

  // Middleware: parse JSON body dari request
  app.use(express.json());

  // Step 4: Register route
  // POST /publish → handler.publishMessage
  app.post('/publish', handler.publishMessage);

  // Step 5: Jalankan server
  app.listen(config.port, () => {
    console.log(`[Publisher] Server running on http://localhost:${config.port}`);
    console.log(`[Publisher] Ready to publish to exchange: ${config.exchangeName}`);
  });

  // Tangani koneksi yang terputus secara graceful
  connection.on('close', () => {
    console.error('[Publisher] RabbitMQ connection closed. Exiting...');
    process.exit(1);
  });
  connection.on('error', (err) => {
    console.error('[Publisher] RabbitMQ connection error:', err.message);
  });
}

// Jalankan main function dan tangkap error yang tidak ter-handle
main().catch((err) => {
  console.error('[Publisher] Fatal error:', err.message);
  process.exit(1);
});
