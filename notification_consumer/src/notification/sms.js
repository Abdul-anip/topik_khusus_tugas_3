// src/notification/sms.js
// Fungsi pengiriman SMS
// Padanan dari pkg/notification/sms.go di referensi Go
//
// Untuk implementasi nyata, gunakan Twilio SDK:
//   const twilio = require('twilio');
//   const client = twilio(accountSid, authToken);
//   await client.messages.create({ to: '+62...', from: '...', body: message.content });

'use strict';

/**
 * Mengirim notifikasi via SMS
 * @param {Object} message - objek Message {order_id, user_id, content, timestamp}
 */
function sendSms(message) {
  console.log(`[SMS] sending sms ... "${message.content}"`);
  // TODO: Implementasi nyata menggunakan Twilio
}

module.exports = { sendSms };
