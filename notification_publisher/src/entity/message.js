// src/entity/message.js
// Mendefinisikan struktur data Message yang menjadi kontrak antar service
// Sama dengan struct Message di entity/entity.go pada referensi Go:
//   type Message struct {
//     OrderID   string `json:"order_id"`
//     UserID    string `json:"user_id"`
//     Content   string `json:"content"`
//     Timestamp string `json:"timestamp"`
//   }
//
// Di JavaScript kita tidak punya struct, tapi kita definisikan sebagai
// class / factory function agar strukturnya jelas dan bisa divalidasi.

'use strict';

/**
 * Membuat objek Message
 * @param {string} orderId
 * @param {string} userId
 * @param {string} content
 * @param {string} timestamp - ISO 8601 string, contoh: "2026-03-28T12:00:00Z"
 * @returns {Object}
 */
function createMessage(orderId, userId, content, timestamp) {
  return {
    order_id: orderId,
    user_id: userId,
    content: content,
    timestamp: timestamp,
  };
}

/**
 * Validasi apakah objek adalah Message yang valid
 * @param {Object} obj
 * @returns {boolean}
 */
function isValidMessage(obj) {
  return (
    obj &&
    typeof obj.order_id === 'string' &&
    typeof obj.user_id === 'string' &&
    typeof obj.content === 'string' &&
    typeof obj.timestamp === 'string'
  );
}

module.exports = { createMessage, isValidMessage };
