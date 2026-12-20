# Android pilotu • 0.7.0 doğrulaması

## Yeniden çalıştırma

JDK 17 ve Android SDK Platform 36 kurulu ortamda Android projesinin kökünden çalıştır.

```powershell
.\gradlew.bat :app:assembleDebug :app:lintDebug
node tests/physics.cjs
node tests/post.cjs
node tests/tour.cjs
node tests/balance.cjs
python tests/package_check.py
```

Arayüz kontrolleri Node.js ve Playwright Core 1.54.2 kullanır. CHROMIUM değişkenini bir Chromium çalıştırılabilir dosyasına ayarla veya Playwright ile uyumlu yerel tarayıcı kurulumunu kullan.

```powershell
npm install --no-save --package-lock=false playwright-core@1.54.2
node tests/realtime.cjs
node tests/mobile.cjs
node tests/journey.cjs
node tests/ads.cjs
node tests/share.cjs
```

Testlerin ürettiği yerel görüntüler ve tarayıcı çıktıları Git tarafından izlenmez. Yalnızca test belleğindeki kayıtlar ve örnek reklam sonuçları kullanılır.

## Sonuçlar

| Kontrol | Gözlem |
| --- | --- |
| Android derlemesi | Çevrimdışı test paketi üretildi. 0.6.0 ile aynı uygulama kimliği ve imza doğrulandı. Test paketi API 24 ve üzerini hedefler, targetSdk 36. |
| Paket kontrolü | v2 imza, ZIP hizalaması ve CRC doğrulandı. 37 oyun dosyası kaynakla bayt bayt eşleşti. |
| Macera | İlk üç etap 96 yönlendirme denemesinde de geçildi. Dokunmayla ilk üç teslimat, otomatik girişlerle dört ada ve 12 uçuş, dört Altın Pul, finali yeniden oynatma, ilk pulu düşüş ve yeniden açılış sonrasında koruma, 0.3.0 örnek profilinden geçiş doğrulandı. |
| Sonsuz | 300 koşu, 50 ayrı başlangıç tohumu ve 6 kontrol biçimi. |
| Dokunma | Gerçek zamanlı Chromium testinde dokunma başlangıcı, sürükleme, bırakma, duraklatma, kare zamanları ve ilk birleşme kaydedildi. |
| TestLab | 50.000 sürükleme olayıyla 40 bölümlük sınır denendi. En eski 5 bölüm elendi. Son olay ve profil korundu. Kaydı durdurma ve temizleme geçti. |
| Reklam mantığı | Yerel simülasyon ve sahte Android geri çağrıları ile atlama, ödül alma, yinelenen yanıt, ikinci hakkın engellenmesi, albüm göster/gizle ve geçiş isteği denendi. |

### 0.7.0 kabul kontrolleri

- Android uygulaması için derleme ve Lint geçti. Altı uyarı mevcut. API 36 hedefi, Android 12 öncesinde yedekleme davranışı, yeni geri hareketi bildirimi, JavaScript gerektiren yerel WebView ve iki WebView sürüm sorgusu uyarısı üretim öncesi gözden geçirilmeli.
- Tarayıcıya 0.6.0 APK’sının oyun dosyalarından örnek bir kayıt aktarıldı. İlk dört teslimat, Altın Pul süresi, melodi, kart ve ilk notası alınmış beşinci etap 0.7.0 arayüzünde korundu. İşletim sisteminde kurulum geçişi ayrıca denenmeli.
- Türkçe ve İngilizce için 392 × 839, 320 × 568 ve 873 × 393 boyutlarında sonuç ve paylaşım akışları kontrol edildi. Denetimli Android yanıtlarıyla 140 JPEG kare, tek fotoğraf, kart, müzik anahtarı, iptal ve geç yanıt, geri tuşu ve puan değişmezliği sınandı. Ayrıntı azaltma simülasyonu sırasında aktif parmak ve fizik korunuyor. Sıfır boyutlu ve henüz hazırlanmadığı için eksik arka planla çizim sınandı.
- Standart masaüstü kodlayıcısıyla kareler ve ses birleştirildi. Örnek video H.264 + AAC, 720 × 1280, 20 kare/sn ve 7 saniye. Bu kontrol Android MediaCodec, Android paylaşım seçicisi veya alıcı uygulamaları çalıştırmaz. Gerçek telefon performansına dair bir iyileşme oranı çıkarılamaz.
- [Müzik testi](Music.md) her ses kaydını koddan tekrar üretir. Kısa paylaşım müziği dahil 13 kayıt karşılaştırıldı.

### 0.6.0 ile gelen kontroller

- Beşinci etabın denge notasında ±0,90 birimlik şerit ile geçerli hedef aynı veriyi kullanıyor. 392 CSS piksel genişliğinde alan yaklaşık 51 piksel. ±0,89 içeride ve ±0,91 dışarıda. 42 geçerli adım, aşırı açı, hızlı hareket, uyarı sırasında dolumun korunması ve kademeli düşüş otomatik olarak kontrol edildi.
- 0.5.0 APK içeriğiyle üretilen örnek kayıttan ilk dört teslimat, Altın Pul süresi, melodi, anı kartı ve ilk notası alınmış yarım beşinci etap 0.6.0 arayüzünde açıldı. Bu bir tarayıcı kayıt geçişi testidir.
- Otomatik mobil arayüz kontrolünde ilk iki galibiyet, üçüncü galibiyetten sonra tek gösterim, 90 saniye engeli, gösterimin arka plana geçmesi, geç gelen reklam, bağlantı ya da izin hatasında açıkça işaretlenmiş yerel prova ve Kapalı mod denendi. Reklam ekranından çıkmak sonraki uçuşu parmak hareketini bekleyen durumda açtı.
- Erken kapatma, başarısız açılış, yanlış gösterim kimliği ve tekrarlanan ödül yanıtı fazladan hak vermedi. Kurtarmada bölüm, nota ve hareket seçimi korundu. Yardımlı turun tekrar açılması sınandı. Bu denemelerde Google ağı yerine Android köprüsüne test yanıtları gönderildi.
- İmzalı test APK’sında Google örnek uygulama kimliği doğrulandı. Reklam kimliği, konular ve ilişkilendirme izinleri son manifestte bulunmuyor. UMP, Google tarafından doldurulan örnek reklamlar ve kapanma süresi fiziksel cihaz testi bekliyor. Bu sürüm mağaza uyumluluğu kanıtı değildir.

### Macera ve yönlendirme

Sanal işaretçiyi 12, 18, 24, 30, 36, 45, 54 ve 60 adımda bir örnekleyen betik dört farklı sapmayla çalışır. Sapma genlikleri sırasıyla 0, 0,16, 0,28 ve 0,40 fizik birimidir. Her uçuş kendi sabit başlangıç düzenini kullanır. Betik ekrana çizilen hedefin sayısal konumunu okuyabilir. Bu nedenle sonuçlar insan başarısını veya oyunun anlaşılabilirliğini ölçmez.

| Uçuş | Tamamlanan | Aktif simülasyon süresi |
| --- | --- | --- |
| İlk mektup | 32/32 | 1,95–2,32 sn |
| Kaçak kargo | 32/32 | 2,87–6,18 sn |
| İki pul | 32/32 | 3,38–22,13 sn |

Sabit dokunuşun zarfı kazara tamamlamaması, en sola yapılan hızlı kaydırmanın zarfı alması, dokuz fizik adımlık tolerans, alarmda yarım halkanın sıfırlanması ve tek seferlik rüzgâr provası ayrı test edildi. Mobil görünüm 393 × 873, 873 × 393 ve 320 × 568 CSS pikselinde kontrol edildi.

### Müzik adaları ve paket

4–12. uçuşlarda her sabit başlangıç için 12, 18, 24, 30, 36 ve 45 adımlık altı tepki aralığı iki yön ayarıyla çalıştırıldı. 108 koşu da tamamlandı. Yön seçilmeyen etaplarda iki koşu aynı olabilir. Hiçbir etap hareketsizken geçilmedi. Betik işaretçileri ve hafıza etabının doğru sırasını doğrudan okuyabilir. İnsanların notaları hatırlayabildiği henüz ölçülmedi.

İngilizce arayüzle ilk mektuptan son konsere kadar tarayıcı senaryosu tamamlandı. Radyo ekranında 12 parçanın tamamında oynatma konumunun ilerlediği doğrulandı. Arka plana geçişte duraklama, geri gelince devam, albümdeki son melodinin açılması ve dil tercihinin yeniden açılışta korunması kontrol edildi.

İncelenen Android test paketinin boyutu 31.878.805 bayt. Dört resim 694.488 bayt, 12 stereo OGG kaydı 22.457.385 bayt. Bu kayıtların toplam süresi 1.024,47 saniye. Her OGG dosyası Vorbis ile sıkıştırılmıştır ve Android'in dosya tanıtıcısıyla erişebilmesi için ZIP katmanında doğrudan saklanır. Test paketi üretim paketi boyutu veya Google Play aktarım boyutu değildir.

### Kontrollü Sonsuz denemeleri

Her satırda aynı 50 başlangıç tohumu kullanıldı. Ölçüm 60 simülasyon saniyesinde kesildi. Doğru yön betiği belirtilen gecikmeden sonra alarm tarafındaki uç konumu hedefler ve bekler. Bu deneme insan tepkisini taklit etme iddiası taşımaz.

| Yöntem | 60 saniyeye ulaşan |
| --- | --- |
| Hiç hareket yok | 0/50 |
| Alarmın ters yönü | 0/50 |
| Sürekli sağa sola süpürme | 0/50 |
| Doğru yön, 300 ms gecikme | 50/50 |
| Doğru yön, 500 ms gecikme | 50/50 |
| Doğru yön, 700 ms gecikme | 50/50 |

Bu sonuç basit ve doğru hareketin işe yaradığını gösterir. İlk dakikanın tecrübeli oyuncu için fazla kolay olma ihtimalini de açık bırakır. Bu denemelerden oyuncu tutma oranı, indirme sayısı veya gelir tahmini çıkarılmaz.

## Telefonda tamamlanacak kontroller

- 0.6.0 üzerine kurulumdan sonra aynı etabı önce ve sonra oyna. Son performans satırlarını ve çizim yoğunluğu değişimlerini karşılaştır. Örnek reklamlar açık ve kapalı ayrı dene.
- Teslimat fişinde videoyu müzikli ve sessiz olarak dosyaya al. Görüntünün yönü, ilk ve son kare, müzik bitişi ve dosya süresini kontrol et. JPG ile MP4 dosyasını Android seçicisinden destekleyen alıcıların taslağında kontrol et. Yayımlamadan geri dön.
- Video üretilirken iptal, ekran kilidi ve arka plana geçiş dene. Albüm kartını kaydet. Aynı skora ve aynı ilerlemeye dönüldüğünü denetle.

- Dikey ve yatay düzende yıldızın parmağa tepkisi, sistem hareket alanı ve ekran kesikleri.
- Geri tuşu, uygulama değişimi, ekran kilidi, sistemin süreci sonlandırması ve tekrar açılış.
- Cihazda MediaPlayer, ses odağı, müzik sesinin alarmda azalması, titreşim, gerçek kare süreleri, pano ve dosya seçici.
- Google örnek reklamlarının izin, yükleme, kapatma ve ödül akışları. Ağ yoksa ücretsiz yeniden deneme açık kalmalı.
- Albümden ayrılırken banner kaybolmalı. Oyun sırasında, düşüşte ve hızlı tekrarda geçiş reklamı görünmemeli. Uygun üçüncü galibiyette ana devam düğmesi geçiş açmalı.
- İlk turda oyuncunun hangi parçayı hareket ettirdiğini yardımsız anlama süresi, ilk alarm sonrasında dengeye dönmesi ve gönüllü ikinci tur.

Fizik ve mobil arayüz kontrolleri bilgisayarda yürütüldü. Cihaz üzerinde Android çalışma testi ve canlı ağ doğrulaması henüz yapılmadı.

