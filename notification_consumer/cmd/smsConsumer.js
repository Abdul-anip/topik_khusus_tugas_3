// cmd/smsConsumer.js — Entry point consumer SMS
// Padanan dari cmd/sms/main.go di referensi Go

'use strict';

const config = require('../src/config/config');
const { createConnection } = require('../src/pkg/rabbitmq/connection');
const { RabbitMQRepository } = require('../src/repository/rabbitmqRepo');
const { MessageUseCase } = require('../src/usecase/messageUseCase');

const SERVICE_NAME = 'SMS';

async function main() {
  console.log(`[${SERVICE_NAME}] Starting consumer...`);

  const connection = await createConnection(config.rabbitmqUrl);

  const repository = new RabbitMQRepository(connection, config.exchangeName);
  const useCase = new MessageUseCase(repository);

  await useCase.consumeSms(SERVICE_NAME);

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
