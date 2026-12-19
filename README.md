# TASKFLOW — Saha, İş Emri ve Vardiya Takip API

**TASKFLOW**, saha operasyonları, üretim hatları ve vardiya değişimleri sırasında iş emirlerinin oluşturulmasını, takip edilmesini, filtrelenmesini ve vardiya kapanış/devir özetlerinin alınmasını sağlayan **Node.js** ve **Express.js** tabanlı bir REST API projesidir.

---

## Dokümantasyon ve Postman Kanıtları

* Proje tanıtım dokümanı ve API testlerine ait Postman ekran görüntüleri `postman/documents/` klasörü altında toplanmıştır (teslim formundaki düzenleme bağlantısı üzerinden de paylaşılmaktadır).

---

## Özellikler

* **İş Emri CRUD Yönetimi:** İş emri listeleme, tekil detay görüntüleme, yeni iş emri oluşturma, güncelleme ve silme işlemleri.
* **Saha ve Vardiya Doğrulama:** `shift` (`morning`, `evening`, `night`), `priority` (`low`, `medium`, `high`, `urgent`) ve `status` (`pending`, `in_progress`, `completed`, `cancelled`) alanları için sunucu tarafı doğrulama.
* **Sorgu Parametreleriyle Filtreleme:** Vardiya, durum, saha/bölge (`zone`) ve önceliğe göre iş emirlerini filtreleme (`GET /tasks?...`).
* **Operasyonel Özet Endpoint'i:** Toplam iş emri, durum ve vardiya dağılımları ile açık acil (`urgent`) iş emirlerini raporlayan `GET /tasks/summary`.
* **Vardiya Devir / Kapanış Özeti:** Belirli bir vardiyada tamamlanan işleri, devreden açık iş emirlerini ve tamamlanma oranını sunan `GET /tasks/handover`.
* **Otomatik `completedAt` Zaman Damgası:** İş emri `completed` durumuna geçtiğinde tamamlanma zamanını otomatik kaydeder; tamamlanmamış duruma alındığında sıfırlar (`null`).
* **İstek Loglama Middleware'i:** Gelen her HTTP isteğini tarih-saat bilgisi, metot ve URL ile terminale yazar.
* **JSON Dosya Tabanlı Kalıcılık:** Harici bir veritabanı kurulumuna gerek kalmadan verileri `src/data/tasks.json` dosyasında saklar.

---

## Proje Klasör Yapısı

```text
TASKFLOW/
├── app.js
├── package.json
├── README.md
├── postman/
│   └── documents/
└── src/
    ├── controllers/
    │   └── taskController.js
    ├── data/
    │   └── tasks.json
    ├── middleware/
    │   └── logger.js
    └── routes/
        └── taskRoutes.js
        