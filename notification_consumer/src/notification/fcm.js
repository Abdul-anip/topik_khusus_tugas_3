// src/notification/fcm.js
// Fungsi pengiriman FCM (Firebase Cloud Messaging / Push Notification)
// Padanan dari pkg/notification/fcm.go di referensi Go
//
// Untuk implementasi nyata, gunakan Firebase Admin SDK:
//   const admin = require('firebase-admin');
//   admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
//   await admin.messaging().send({ token: deviceToken, notification: { title: '...', body: message.content } });

'use strict';

/**
 * Mengirim notifikasi via FCM (Firebase Cloud Messaging)
 * @param {Object} message - objek Message {order_id, user_id, content, timestamp}
 */
function sendFcm(message) {
  console.log(`[FCM] sending fcm ... "${message.content}"`);
  // TODO: Implementasi nyata menggunakan Firebase Admin SDK
}

module.exports = { sendFcm };
