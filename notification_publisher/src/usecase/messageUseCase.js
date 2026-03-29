// src/usecase/messageUseCase.js
// Layer UseCase: berisi business logic untuk publish message
// Padanan dari internal/usecase/message_usecase.go di referensi Go
//
// UseCase menjadi perantara antara Handler (HTTP layer) dan Repository (data layer)
// Prinsip: Handler tidak boleh tahu cara kerja RabbitMQ,
//          Repository tidak boleh tahu cara kerja HTTP

'use strict';

const { isValidMessage } = require('../entity/message');

class MessageUseCase {
  /**
   * @param {import('../repository/rabbitmqRepo').RabbitMQRepository} repository
   */
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * Memvalidasi dan mempublish message ke RabbitMQ
   * @param {Object} message - objek Message
   * @returns {Promise<void>}
   * @throws {Error} jika message tidak valid
   */
  async publishMessage(message) {
    // Validasi data — ini adalah tanggung jawab business logic, bukan handler
    if (!isValidMessage(message)) {
      throw new Error('Invalid message: order_id, user_id, content, and timestamp are required');
    }

    await this.repository.publishMessage(message);
  }
}

module.exports = { MessageUseCase };
