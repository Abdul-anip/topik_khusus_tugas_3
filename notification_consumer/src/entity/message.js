// src/entity/message.js
// Sama persis dengan publisher — kontrak data Message harus identik
// antara publisher dan consumer agar JSON bisa di-marshal/unmarshal dengan benar

'use strict';

/**
 * Membuat objek Message
 * @param {string} orderId
 * @param {string} userId
 * @param {string} content
 * @param {string} timestamp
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
