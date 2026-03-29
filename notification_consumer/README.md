# Notification Consumer (Node.js)

Project ini berisi **Worker Consumer** untuk sistem notifikasi berbasis *Publish-Subscribe* (Pub-Sub) menggunakan **RabbitMQ**. Pekerja-pekerja (*workers*) ini bertugas mendengarkan pesan dari antrean dan memproses pengiriman notifikasi via berbagai saluran. Project ini dikembangkan menggunakan Node.js (mengadaptasi referensi awal yang dibangun dengan Go).

## 🚀 Fitur Utama
- **3 Entry Point (Worker) Terpisah:** Tersedia *consumer* unik untuk `Email`, `SMS`, dan `FCM` (Firebase Cloud Messaging) yang berjalan pada antreannya masing-masing.
- **RabbitMQ Fanout Binding:** Mengikat antrean masing-masing worker ke sebuah *fanout exchange* milik *publisher*. Jika sebuah pesan dipublikasikan, *ketiga* worker ini akan menerimanya bersamaan.
- **Generic Repository Pattern:** Ketiga *consumer* menggunakan satu metode pemrosesan generik (`consumeMessages`), sehingga menghindari duplikasi kode (*DRY - Don't Repeat Yourself*).
- **Manual Acknowledgement:** Sistem tidak akan menghapus pesan dari RabbitMQ jika terjadi *error* dalam penguraian data (*failsafe*).
- **Durable Queue:** Antrean dipertahankan di RabbitMQ meskipun server RabbitMQ ter-restart.

## 📂 Struktur Direktori
```text
notification_consumer/
├── .env                           # Variabel konfigurasi RabbitMQ
├── package.json                   # Dependensi Node.js
├── cmd/
│   ├── emailConsumer.js           # Menjalankan worker Email
│   ├── smsConsumer.js             # Menjalankan worker SMS
│   └── fcmConsumer.js             # Menjalankan worker FCM
└── src/
    ├── config/config.js           # Pembaca Environment variables
    ├── entity/message.js          # Definisi object Message (identik dengan Publisher)
    ├── pkg/rabbitmq/connection.js # Fungsi koneksi ke server RabbitMQ
    ├── notification/
    │   ├── email.js               # Logika spesifik pengiriman Email (Stub)
    │   ├── sms.js                 # Logika spesifik pengiriman SMS (Stub)
    │   └── fcm.js                 # Logika spesifik pengiriman FCM (Stub)
    ├── repository/rabbitmqRepo.js # Logika *consume* RabbitMQ (Generic)
    └── usecase/messageUseCase.js  # Business Logic menjembatani queue & fungsi kirim
```

## ⚙️ Persyaratan
- **Node.js** v18 atau lebih baru
- **RabbitMQ** berjalan di background (default port 5672)
- Idealnya, **Notification Publisher** juga harus ada untuk menyuplai pesannya.

## 📦 Instalasi
Install dependensi:
```bash
npm install
```
(Konfigurasi dasar `.env` telah disediakan dengan koneksi aman default RabbitMQ `amqp://guest:guest@localhost:5672`).

## ▶️ Cara Menjalankan
Buka *terminal* yang berbeda untuk menjalankan *setiap* consumer secara paralel:

**Terminal 1 (Email Worker):**
```bash
node cmd/emailConsumer.js
```

**Terminal 2 (SMS Worker):**
```bash
node cmd/smsConsumer.js
```

**Terminal 3 (FCM Worker):**
```bash
node cmd/fcmConsumer.js
```

Saat berjalan, worker akan melog bahwa mereka siap mendengarkan pesan:
```text
[EMAIL] Starting consumer...
Successfully connected to RabbitMQ
[EMAIL] Listening for messages on queue: EMAIL...
```

## ✉️ Apa yang Terjadi Saat Pesan Diterima?
Ketika menerima *broadcast* notifikasi dari Publisher (`{"order_id": "12345", ...}`), *consumer* ini akan mencetak *console log* untuk simulasi notifikasi yang berhasil dikirim:

**Contoh Output Terminal Email:**
```text
[EMAIL] Received message: { order_id: '12345', user_id: '67890', content: 'New order received', timestamp: '2026-03-28T13:00:00Z' }
[Email] sending email ... "New order received"
```

*(Catatan: File di dalam `src/notification/*.js` saat ini berupa fungsi log / STUB. Nantinya, ini merupakan tempat ideal mengimplementasikan library spesifik seperti `Nodemailer`, `Twilio`, dan `Firebase Admin SDK`)*
