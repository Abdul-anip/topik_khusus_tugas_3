// src/notification/email.js
// Fungsi pengiriman Email
// Padanan dari pkg/notification/email.go di referensi Go
//
// Saat ini masih berupa STUB yang hanya mencetak ke console
// Untuk implementasi nyata, bisa diganti dengan Nodemailer:
//   const nodemailer = require('nodemailer');
//   const transporter = nodemailer.createTransport({ ... });
//   await transporter.sendMail({ to: ..., subject: ..., text: message.content });

'use strict';

/**
 * Mengirim notifikasi via Email
 * @param {Object} message - objek Message {order_id, user_id, content, timestamp}
 */
function sendEmail(message) {
  console.log(`[Email] sending email ... "${message.content}"`);
  // TODO: Implementasi nyata menggunakan Nodemailer
  // Contoh:
  // await transporter.sendMail({
  //   to: `user_${message.user_id}@example.com`,
  //   subject: `Notifikasi Order #${message.order_id}`,
  //   text: message.content,
  // });
}

module.exports = { sendEmail };
