// src/usecase/messageUseCase.js
// Layer UseCase Consumer: mengkoordinasikan antara repository dan notification package
// Padanan dari internal/usecase/message_usecase.go di referensi Go
//
// UseCase menyambungkan:
//   - Repository (cara ambil pesan dari RabbitMQ) 
//   - Notification (cara kirim notifikasi: email/sms/fcm)

'use strict';

const { sendEmail } = require('../notification/email');
const { sendSms } = require('../notification/sms');
const { sendFcm } = require('../notification/fcm');

class MessageUseCase {
  /**
   * @param {import('../repository/rabbitmqRepo').RabbitMQRepository} repository
   */
  constructor(repository) {
    this.repository = repository;
  }

  /**
   * Mulai consume pesan dan kirim via Email
   * @param {string} serviceName - nama queue ("EMAIL")
   */
  async consumeEmail(serviceName) {
    // Memanggil repository dengan callback sendEmail sebagai notifyFn
    return this.repository.consumeMessages(serviceName, sendEmail);
  }

  /**
   * Mulai consume pesan dan kirim via SMS
   * @param {string} serviceName - nama queue ("SMS")
   */
  async consumeSms(serviceName) {
    return this.repository.consumeMessages(serviceName, sendSms);
  }

  /**
   * Mulai consume pesan dan kirim via FCM
   * @param {string} serviceName - nama queue ("FCM")
   */
  async consumeFcm(serviceName) {
    return this.repository.consumeMessages(serviceName, sendFcm);
  }
}

module.exports = { MessageUseCase };
