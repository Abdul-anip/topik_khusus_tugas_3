// src/repository/rabbitmqRepo.js
// Layer Repository: bertanggung jawab atas akses langsung ke RabbitMQ
// Padanan dari internal/repository/rabbitmq_repo.go di referensi Go
//
// Di sinilah kita:
//  1. Membuka channel AMQP
//  2. Mendeklarasikan fanout exchange
//  3. Mengubah message ke JSON (marshal)
//  4. Mempublish ke exchange

'use strict';

class RabbitMQRepository {
  /**
   * @param {import('amqplib').Connection} connection - koneksi AMQP aktif
   * @param {string} exchangeName - nama exchange RabbitMQ
   */
  constructor(connection, exchangeName) {
    this.connection = connection;
    this.exchangeName = exchangeName;
  }

  /**
   * Mempublish message ke RabbitMQ fanout exchange
   * @param {Object} message - objek Message yang akan dikirim
   * @returns {Promise<void>}
   */
  async publishMessage(message) {
    // Buka channel baru untuk operasi ini
    // Catatan: untuk high-traffic bisa gunakan channel pool
    const channel = await this.connection.createChannel();

    try {
      // Deklarasi fanout exchange (durable: true = bertahan saat RabbitMQ restart)
      // fanout = broadcast ke semua queue yang terikat (EMAIL, SMS, FCM)
      await channel.assertExchange(this.exchangeName, 'fanout', {
        durable: true,
      });

      // Marshal message ke JSON Buffer
      const messageBuffer = Buffer.from(JSON.stringify(message));

      // Publish ke exchange dengan routing key '' (fanout mengabaikan routing key)
      channel.publish(this.exchangeName, '', messageBuffer, {
        contentType: 'application/json',
        persistent: true, // pesan tetap ada walau RabbitMQ restart
      });

      console.log(`[Publisher] Message sent to exchange '${this.exchangeName}':`, message);
    } finally {
      // Selalu tutup channel setelah selesai
      await channel.close();
    }
  }
}

module.exports = { RabbitMQRepository };
