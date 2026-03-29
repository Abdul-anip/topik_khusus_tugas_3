// src/repository/rabbitmqRepo.js
// Layer Repository Consumer: bertanggung jawab subscribe dan menerima pesan dari RabbitMQ
// Padanan dari internal/repository/rabbitmq_repo.go di referensi Go
//
// PERBAIKAN UTAMA dari referensi Go:
//   Referensi Go memiliki 3 method IDENTIK (ConsumeMessagesFcm, ConsumeMessagesSms, ConsumeMessagesEmail)
//   yang menyebabkan duplikasi ~90% kode.
//   Di sini kita gunakan SATU method generik `consumeMessages` dengan parameter callback `notifyFn`
//   sehingga tidak ada duplikasi sama sekali.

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
   * Method generik untuk consume pesan dari RabbitMQ
   * Menggantikan 3 method duplikat di referensi Go
   *
   * @param {string} serviceName - nama queue (contoh: "EMAIL", "SMS", "FCM")
   * @param {function(Object): void} notifyFn - callback fungsi pengiriman notifikasi
   * @returns {Promise<void>}
   */
  async consumeMessages(serviceName, notifyFn) {
    const channel = await this.connection.createChannel();

    // Deklarasi fanout exchange — consumer juga perlu mendeklarasikan exchange
    // agar siap meski publisher belum berjalan sebelumnya
    await channel.assertExchange(this.exchangeName, 'fanout', {
      durable: true,
    });

    // Deklarasi queue dengan nama = serviceName (contoh: "EMAIL")
    // durable: true → queue bertahan saat RabbitMQ restart
    const queue = await channel.assertQueue(serviceName, {
      durable: true,
    });

    // Bind queue ke exchange dengan routing key '' (fanout mengabaikan routing key)
    // Artinya: semua pesan yang masuk ke exchange 'notifications' akan dikirim ke queue ini
    await channel.bindQueue(queue.queue, this.exchangeName, '');

    console.log(`[${serviceName}] Listening for messages on queue: ${queue.queue}...`);

    // Mulai consume — callback dipanggil setiap ada pesan baru
    channel.consume(queue.queue, (msg) => {
      if (!msg) return; // consumer di-cancel oleh server

      try {
        // Unmarshal JSON → objek Message
        const message = JSON.parse(msg.content.toString());
        console.log(`[${serviceName}] Received message:`, message);

        // Panggil fungsi notifikasi yang sesuai (email / sms / fcm)
        notifyFn(message);

        // Manual ACK: memberi tahu RabbitMQ bahwa pesan sudah diproses
        // false = hanya ACK pesan ini saja (bukan semua pesan pending)
        channel.ack(msg, false);

      } catch (err) {
        // PERBAIKAN: jika parsing gagal, kita NACK (bukan skip seperti di referensi Go)
        // false, false = jangan re-queue (kirim ke dead-letter queue jika ada)
        console.error(`[${serviceName}] Failed to process message:`, err.message);
        channel.nack(msg, false, false);
      }
    }, {
      noAck: false, // wajib false agar manual ACK aktif
    });
  }
}

module.exports = { RabbitMQRepository };
