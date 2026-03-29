# Pub-Sub Notification System (Node.js)

Project ini adalah implementasi sistem notifikasi berbasis **Publish-Subscribe (Pub-Sub)** menggunakan **RabbitMQ**. Project ini merupakan bagian dari tugas ("Topik Khusus - Tugas 3") yang telah dikembangkan ulang dari bahasa **Go** ke ekosistem **Node.js**.

Sistem ini dirancang untuk mensimulasikan skenario di mana sebuah event (misal: "Pesanan Baru") dapat disebarluaskan (di-broadcast) secara instan ke berbagai layanan notifikasi yang berbeda seperti **Email, SMS, dan Push Notification (FCM)** tanpa perlu memanggil layanan-layanan tersebut satu per satu secara berurutan.

---

## 🏗️ Arsitektur Sistem

Sistem ini terdiri dari dua komponen utama. Keduanya tidak saling berkomunikasi secara langsung, melainkan melalui **pesan di RabbitMQ**.

```mermaid
graph LR
    Client((Client / Curl)) -->|1. POST /publish| Pub[Publisher APINode.js + Express]
    Pub -->|2. Publish JSON| Fanout(RabbitMQ<br>Fanout Exchange:<br>notifications)
    
    Fanout -->|3. Broadcast| Q_Email[(Queue: EMAIL)]
    Fanout -->|3. Broadcast| Q_SMS[(Queue: SMS)]
    Fanout -->|3. Broadcast| Q_FCM[(Queue: FCM)]
    
    Q_Email -->|4. Push/Consume| W_Email[Email Worker<br>cmd/emailConsumer.js]
    Q_SMS -->|4. Push/Consume| W_SMS[SMS Worker<br>cmd/smsConsumer.js]
    Q_FCM -->|4. Push/Consume| W_FCM[FCM Worker<br>cmd/fcmConsumer.js]
    
    W_Email -.->|5. Send Email| Ext_Email((User Inbox))
    W_SMS -.->|5. Send SMS| Ext_SMS((User Phone))
    W_FCM -.->|5. Send Push| Ext_Fcm((User App))
```

1. **Notification Publisher:** Bertindak sebagai produser. Berupa REST API (dibangun dengan Express.js) yang bertugas menerima payload JSON via HTTP POST dan meneruskannya (Publish) ke *exchange* di RabbitMQ.
2. **Notification Consumer:** Bertindak sebagai pelanggan/pekerja (*worker*). Terdapat 3 *worker* terpisah (Email, SMS, FCM) yang selalu "mendengarkan" antreannya masing-masing. Ketika pesan tiba, *worker* tersebut akan memprosesnya.

---

## 📂 Struktur Folder Keseluruhan

```text
tugas_3/
├── notification_publisher/     # 1️⃣ Service API (HTTP Server)
│   ├── .env                    # Konfigurasi RabbitMQ Publisher
│   ├── package.json
│   ├── main.js                 # File utama untuk menjalankan server (+ port 3000)
│   └── src/                    # Logika Controller, UseCase, RabbitMQ, validasi
│
├── notification_consumer/      # 2️⃣ Service Worker (Background Process)
│   ├── .env                    # Konfigurasi RabbitMQ Consumer
│   ├── package.json
│   ├── cmd/                    # Entry point terpisah untuk masing-masing worker
│   │   ├── emailConsumer.js    # Jalankan ini untuk Email
│   │   ├── smsConsumer.js      # Jalankan ini untuk SMS
│   │   └── fcmConsumer.js      # Jalankan ini untuk FCM
│   └── src/                    # Logika UseCase, Consumer RabbitMQ, fungsi pengiriman (stub)
│
├── referensi/                  # 3️⃣ Kode sumber referensi asli dalam bahasa Golang (Go)
└── README.md                   # File penjelasan keseluruhan project (Anda di sini)
```

---

## ✨ Perbaikan Arsitektur (Node.js vs Referensi Go)

Berdasarkan analisa pada kode sumber referensi Golang, project Node.js ini membawa sejumlah perbaikan kritis:

| Masalah di Referensi Go | Solusi di Implementasi Node.js |
|-----------------------------------------------|----------------------------------------------------|
| **Duplikasi Kode Consumer:** Terdapat 3 method *consume* di repository yang isinya identik hampir 95%. | **Generic Consumer Method:** Menggunakan 1 method generik (`consumeMessages(serviceName, callbackMap)`) dengan abstraksi pemanggilan *callback* *notification*. Kode jauh lebih bersih (DRY). |
| **Tidak ada logika rekoneksi (Fail Fast):** Jika RabbitMQ belum nyala saat aplikasi di-start, aplikasi di Go langsung crash (`log.Fatalf`). | **Exponential Backoff Retry:** Sistem akan mencoba menghubungi RabbitMQ hingga 5 kali dengan jeda (1 detik, 2 detik, 3 detik...) sebelum menyerah secara *graceful*. |
| **Potongan Pesan Hilang (Failsafe-Leak):** Jika Consumer Go gagal mem-*parsing* Data JSON pesan dari antrean, ia akan men-*skip* nya sambil memanggil metode Ack. Pesan pun hilang permanen. | **NACK on Error:** Jika terjadi kegagalan sistem internal di sistem parsing Node.js (atau *error stack* lainnya), sistem akan **menolak (nack) namun mempertahankan** pesan, dan RabbitMQ bisa membawanya ke DLX (Dead Letter Exchange). |

---

## ⚙️ Persyaratan (Prerequisites)

- **Node.js** v18+ 
- **RabbitMQ Server** berjalan di port default (`localhost:5672`).
*Catatan: RabbitMQ bisa dipasang secara *native* via installer Windows, atau via Docker `docker run -d -p 5672:5672 -p 15672:15672 rabbitmq:3-management`*

---

## 🚀 Cara Menjalankan Project

Jalankan perintah berikut di terminal/PowerShell yang berbeda (*paralel*).

### 1. Install Dependensi (Jalankan sekali saja)
```bash
cd notification_publisher && npm install
cd ../notification_consumer && npm install
cd ..
```

### 2. Nyalakan Publisher (Terminal 1)
```bash
cd notification_publisher
node main.js
```

### 3. Nyalakan ke-3 Consumer (Terminal 2, 3, 4)
*Buka tab terminal baru untuk masing-masing perintah dibawah ini agar berjalan konkuren secara *background**
```bash
cd notification_consumer

node cmd/emailConsumer.js  # (Di Terminal 2)
node cmd/smsConsumer.js    # (Di Terminal 3) 
node cmd/fcmConsumer.js    # (Di Terminal 4)
```

### 4. Kirim Test Payload (Terminal 5)
Kirim data JSON dengan melakukan *POST request* menggunakan curl atau PowerShell `Invoke-RestMethod` kepada HTTP Service si Publisher.

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/publish" -Method POST -ContentType "application/json" -Body '{"order_id":"12345","user_id":"67890","content":"New order received","timestamp":"2026-03-28T13:00:00Z"}'
```

Jika berhasil, Anda akan melihat log di Terminal 2, 3, dan 4 (masing-masing) bereaksi dan memproses payload notifikasi secara serentak sesaat setelah *curl* tersebut dieksekusi!
