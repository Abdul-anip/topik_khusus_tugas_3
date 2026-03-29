// src/handler/handler.js
// Layer Handler: menangani HTTP request dari client
// Padanan dari internal/handler/handler.go di referensi Go yang menggunakan Echo
// Di sini kita menggunakan Express.js sebagai pengganti Echo
//
// Tanggung jawab handler:
//  1. Menerima HTTP request
//  2. Parse/bind request body ke objek Message
//  3. Memanggil UseCase
//  4. Mengembalikan HTTP response

'use strict';

class MessageHandler {
  /**
   * @param {import('../usecase/messageUseCase').MessageUseCase} useCase
   */
  constructor(useCase) {
    this.useCase = useCase;
    // Bind agar `this` tetap merujuk ke instance saat digunakan sebagai callback Express
    this.publishMessage = this.publishMessage.bind(this);
  }

  /**
   * Handler untuk POST /publish
   * @param {import('express').Request} req
   * @param {import('express').Response} res
   */
  async publishMessage(req, res) {
    // Ambil body dari request (Express otomatis parse JSON jika pakai express.json())
    const message = req.body;

    try {
      await this.useCase.publishMessage(message);

      // Sukses → 200 OK
      return res.status(200).json({
        code: 200,
        message: 'Message published successfully',
      });
    } catch (err) {
      // Pesan tidak valid → 400 Bad Request
      if (err.message.startsWith('Invalid message')) {
        return res.status(400).json({
          code: 400,
          message: err.message,
        });
      }

      // Error lainnya (RabbitMQ, dll) → 500 Internal Server Error
      console.error('[Handler] Error publishing message:', err.message);
      return res.status(500).json({
        code: 500,
        message: 'Failed to publish message',
      });
    }
  }
}

module.exports = { MessageHandler };
