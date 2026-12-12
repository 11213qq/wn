# Yiyingari sunuculu sürüm

`index.html` ve `server.mjs` aynı dizinde bulunmalı. Node.js 24 veya üzeri gerekir. Harici Node.js paketi kurulmaz.

PowerShell ile yerel deneme için uygulama klasöründe çalıştırın. API anahtarı ekranda görünmeden girilir ve yalnızca bu PowerShell oturumuna aktarılır.

```powershell
$env:OPENAI_API_KEY = Read-Host 'OpenAI API anahtarı' -MaskInput
node server.mjs
```

[Yerel siteyi açın](http://127.0.0.1:3000). Hikâye paylaşımı ve fal sorgusu için OpenAI API erişimi gerekir. Hikâyenin kullanıcı adı ve fotoğrafı yayın öncesi içerik kontrolüne gönderilir. Fal fotoğrafı görsel modele gönderilir ve uygulama veritabanına yazılmaz.

## Müşteriler için yayın

İki uygulama dosyasını Node.js çalıştırabilen bir sunucuya yükleyin. Başlatma komutu `node server.mjs`. Barındırma panelinin gizli değişken alanında `OPENAI_API_KEY` tanımlayın. Uygulamanın dışarıdan gelen bağlantıları kabul etmesi için `HOST=0.0.0.0` ayarlayın. Platformun sağladığı `PORT` kullanılır. Kameranın mobil tarayıcıda açılması için siteyi HTTPS üzerinden yayınlayın.

`DATA_DIR` değerini kalıcı ve herkese kapalı disk dizinine ayarlayın. Uygulamayı bu SQLite veritabanını kullanan tek bir sunucu örneği olarak çalıştırın. Hikâyeler 24 saat sonra listeden düşer ve çalışan sunucu bunları düzenli olarak siler. Fotoğraf ve sahiplik bilgileri ilk tarayıcının yerel depolamasında çalışan eski prototipte kaldı. Eski fotoğraflar kendiliğinden herkese açılmaz.

## Yayın öncesi işletme bilgileri

Barındırma ayarlarında `BUSINESS_LEGAL_NAME`, `BUSINESS_ADDRESS`, `BUSINESS_EMAIL`, `BUSINESS_PHONE` ve `BUSINESS_PRIVACY_CONTACT` alanlarını gerçek bilgilerle doldurun. Bunlar site ziyaretçilerine açık alanlardır. KVKK başvuru kanalı için işletmenin doğruladığı adresi veya başvuru yöntemini yazın.

Sitedeki gizlilik bölümü uygulamanın mevcut veri kullanımını açıklar. Yayın öncesinde işletmenin veri sorumlusu bilgilerini, her işlem için hukuki sebebi, OpenAI ve barındırma sağlayıcısına aktarımın koşullarını ve başvuru kanalını doğrulayıp aydınlatma metnini tamamlayın. Menü ve marka görsellerinin kullanım haklarını kayıtlarla teyit edin.

Sitede çevrimiçi sipariş, ödeme, analitik veya gömülü sosyal medya içeriği bulunmaz. Bunlar sonradan eklenirse ilgili bilgilendirme ve tercih akışını özelliklerle birlikte güncelleyin.
