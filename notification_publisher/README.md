# Notification Publisher (Node.js)

Project ini adalah **REST API Publisher** untuk sistem notifikasi berbasis *Publish-Subscribe* (Pub-Sub) menggunakan **RabbitMQ** dan **Express.js**. Project ini merupakan bagian dari tugas yang telah dikembangkan ulang dari referensi Go menjadi stack Node.js.

## 🚀 Fitur Utama
- **Express.js API:** Menyediakan endpoint `POST /publish` untuk menerima request notifikasi.
- **RabbitMQ Fanout Exchange:** Menggunakan pola *fanout exchange* untuk mem-broadcast (menyebar) satu pesan ke semua antrean consumer sekaligus (Email, SMS, FCM).
- **Clean Architecture:** Membagi kode menjadi layer Router/Handler, UseCase, dan Repository (Akses RabbitMQ) untuk kemudahan *maintenance*.
- **Auto-Retry Connection:** Terhubung otomatis ke RabbitMQ dengan *exponential backoff* jika koneksi awal gagal.
- **Validasi Data:** Pesan yang masuk divalidasi keutuhannya (order_id, user_id, content, timestamp).

## 📂 Struktur Direktori
```text
notification_publisher/
├── .env                          # Variabel konfigurasi
├── main.js                       # Entry point aplikasi
├── package.json                  # Dependensi Node.js
└── src/
    ├── config/config.js          # Pembaca environment variables
    ├── entity/message.js         # Definisi & validasi struktur Message
    ├── handler/handler.js        # Controller Express (menerima HTTP Request)
    ├── pkg/rabbitmq/connection.js# Koneksi ke server RabbitMQ
    ├── repository/rabbitmqRepo.js# Interaksi dengan RabbitMQ (Publish)
    └── usecase/messageUseCase.js # Business Logic layer
```

## ⚙️ Persyaratan
- **Node.js** v18 atau lebih baru
- **RabbitMQ** berjalan di background (default port 5672)

## 📦 Instalasi & Konfigurasi
1. Install dependensi:
   ```bash
   npm install
   ```
2. Pastikan file `.env` sudah sesuai (secara default sudah ada jika menggunakan setup yang telah disertakan):
   ```env
   PORT=3000
   RABBITMQ_URL=amqp://guest:guest@localhost:5672
   EXCHANGE_NAME=notifications
   ```

## ▶️ Cara Menjalankan
Jalankan file `main.js`:
```bash
node main.js
```
Jika berhasil, akan ada output:
```text
Using Exchange: notifications
Successfully connected to RabbitMQ
[Publisher] Server running on http://localhost:3000
```

## 🌐 Endpoint API
### `POST /publish`
Mengirim pesan notifikasi untuk di-broadcast ke semua consumer.

**Header:**
`Content-Type: application/json`

**Body (JSON):**
```json
{
  "order_id": "12345",
  "user_id": "67890",
  "content": "New order received",
  "timestamp": "2026-03-28T13:00:00Z"
}
```

**Testing via Curl/PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/publish" -Method POST -ContentType "application/json" -Body '{"order_id":"12345","user_id":"67890","content":"New order received","timestamp":"2026-03-28T13:00:00Z"}'
```

**Response Sukses (200 OK):**
```json
{
  "code": 200,
  "message": "Message published successfully"
}
```
