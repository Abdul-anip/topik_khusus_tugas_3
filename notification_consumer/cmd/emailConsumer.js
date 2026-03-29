// cmd/emailConsumer.js — Entry point consumer Email
// Padanan dari cmd/email/main.go di referensi Go
//
// Alur: Load config → Koneksi RabbitMQ → DI → consume Email

'use strict';

const config = require('../src/config/config');
const { createConnection } = require('../src/pkg/rabbitmq/connection');
const { RabbitMQRepository } = require('../src/repository/rabbitmqRepo');
const { MessageUseCase } = require('../src/usecase/messageUseCase');

const SERVICE_NAME = 'EMAIL';

async function main() {
  console.log(`[${SERVICE_NAME}] Starting consumer...`);

  // Buat koneksi ke RabbitMQ
  const connection = await createConnection(config.rabbitmqUrl);

  // Dependency Injection
  const repository = new RabbitMQRepository(connection, config.exchangeName);
  const useCase = new MessageUseCase(repository);

  // Mulai consume — proses akan tetap berjalan (tidak exit)
  await useCase.consumeEmail(SERVICE_NAME);

  // Tangani koneksi yang terputus
  connection.on('close', () => {
    console.error(`[${SERVICE_NAME}] RabbitMQ connection closed. Exiting...`);
    process.exit(1);
  });
  connection.on('error', (err) => {
    console.error(`[${SERVICE_NAME}] RabbitMQ error:`, err.message);
  });
}

main().catch((err) => {
  console.error(`[${SERVICE_NAME}] Fatal error:`, err.message);
  process.exit(1);
});
