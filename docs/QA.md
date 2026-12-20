# Android pilotu • 0.5.0 doğrulaması

## Yeniden çalıştırma

JDK 17 ve Android SDK Platform 36 kurulu ortamda Android projesinin kökünden çalıştır.

```powershell
.\gradlew.bat :app:assembleDebug --rerun-tasks
node tests/physics.cjs
node tests/post.cjs
node tests/tour.cjs
python tests/package_check.py
```

Arayüz kontrolleri Node.js ve Playwright Core 1.54.2 kullanır. CHROMIUM değişkenini bir Chromium çalıştırılabilir dosyasına ayarla veya Playwright ile uyumlu yerel tarayıcı kurulumunu kullan.

```powershell
npm install --no-save --package-lock=false playwright-core@1.54.2
node tests/realtime.cjs
node tests/mobile.cjs
node tests/journey.cjs
```

Testlerin ürettiği yerel görüntüler ve tarayıcı çıktıları Git tarafından izlenmez. Yalnızca test belleğindeki kayıtlar ve örnek reklam sonuçları kullanılır.

## Sonuçlar

| Kontrol | Gözlem |
| --- | --- |
| Android derlemesi | 34 görevle çevrimdışı test paketi üretildi. 0.3.0 ile aynı uygulama kimliği ve imza doğrulandı. Test paketi API 24 ve üzerini hedefler, targetSdk 36. |
| Paket kontrolü | v2 imza, ZIP hizalaması ve CRC doğrulandı. 34 oyun dosyası kaynakla bayt bayt eşleşti. |
| Macera | Üç etap da kontrol betiğiyle geçildi. Dokunmayla ilk üç teslimat, otomatik girişlerle dört ada ve 12 uçuş, dört Altın Pul, finali yeniden oynatma, ilk pulu düşüş ve yeniden açılış sonrasında koruma, 0.3.0 örnek profilinden geçiş doğrulandı. |
| Sonsuz | 300 koşu, 50 ayrı başlangıç tohumu ve 6 kontrol biçimi. |
| Dokunma | Gerçek zamanlı Chromium testinde dokunma başlangıcı, sürükleme, bırakma, duraklatma, kare zamanları ve ilk birleşme kaydedildi. |
| TestLab | 50.000 sürükleme olayıyla 40 bölümlük sınır denendi. En eski 5 bölüm elendi. Son olay ve profil korundu. Kaydı durdurma ve temizleme geçti. |
| Reklam mantığı | Yerel simülasyon ve sahte Android geri çağrıları ile atlama, ödül alma, yinelenen yanıt, ikinci hakkın engellenmesi, albüm göster/gizle ve geçiş isteği denendi. |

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

İncelenen Android test paketinin boyutu 31.388.695 bayt. Dört resim 694.488 bayt, stereo müzik kayıtları 22.457.385 bayt. Toplam müzik süresi 1.024,47 saniye. Her OGG dosyası Vorbis ile sıkıştırılmıştır ve Android'in dosya tanıtıcısıyla erişebilmesi için ZIP katmanında doğrudan saklanır. Test paketi üretim paketi boyutu veya Google Play aktarım boyutu değildir.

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

- Dikey ve yatay düzende yıldızın parmağa tepkisi, sistem hareket alanı ve ekran kesikleri.
- Geri tuşu, uygulama değişimi, ekran kilidi, sistemin süreci sonlandırması ve tekrar açılış.
- Cihazda MediaPlayer, ses odağı, müzik sesinin alarmda azalması, titreşim, gerçek kare süreleri, pano ve dosya seçici.
- Google örnek reklamlarının izin, yükleme, kapatma ve ödül akışları. Ağ yoksa ücretsiz yeniden deneme açık kalmalı.
- Albümden ayrılırken banner kaybolmalı. Macerada, aktif oyunda ve hızlı tekrarda geçiş reklamı görünmemeli.
- İlk turda oyuncunun hangi parçayı hareket ettirdiğini yardımsız anlama süresi, ilk alarm sonrasında dengeye dönmesi ve gönüllü ikinci tur.

Fizik ve mobil arayüz kontrolleri bilgisayarda yürütüldü. Cihaz üzerinde Android çalışma testi ve canlı ağ doğrulaması henüz yapılmadı.

