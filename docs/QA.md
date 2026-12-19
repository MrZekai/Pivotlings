# Android pilotu • 0.3.0 doğrulaması

## Yeniden çalıştırma

JDK 17 ve Android SDK Platform 36 kurulu ortamda Android projesinin kökünden çalıştır.

```powershell
.\gradlew.bat :app:assembleDebug --rerun-tasks
node tests/physics.cjs
```

Arayüz kontrolleri Node.js ve Playwright Core 1.54.2 kullanır. CHROMIUM değişkenini bir Chromium çalıştırılabilir dosyasına ayarla veya Playwright ile uyumlu yerel tarayıcı kurulumunu kullan.

```powershell
npm install --no-save --package-lock=false playwright-core@1.54.2
node tests/realtime.cjs
node tests/mobile.cjs
```

Testlerin ürettiği yerel görüntüler ve tarayıcı çıktıları Git tarafından izlenmez. Yalnızca test belleğindeki kayıtlar ve örnek reklam sonuçları kullanılır.

## Sonuçlar

| Kontrol | Gözlem |
| --- | --- |
| Android derlemesi | Tüm 34 görev çalıştı. Test paketi API 24 ve üzerini hedefler, targetSdk 36. |
| Paket kontrolü | v2 imza, ZIP hizalaması ve CRC doğrulandı. 18 oyun dosyası kaynakla bayt bayt eşleşti. |
| Macera | Üç etap da kontrol betiğiyle geçildi. İlk kartlar, etap kilitleri, skorlar ve yeniden açınca kayıt doğrulandı. |
| Sonsuz | 300 koşu, 50 ayrı başlangıç tohumu ve 6 kontrol biçimi. |
| Dokunma | Gerçek zamanlı Chromium testinde dokunma başlangıcı, sürükleme, bırakma, duraklatma, kare zamanları ve ilk birleşme kaydedildi. |
| TestLab | 50.000 sürükleme olayıyla 40 bölümlük sınır denendi. En eski 5 bölüm elendi. Son olay ve profil korundu. Kaydı durdurma ve temizleme geçti. |
| Reklam mantığı | Yerel simülasyon ve sahte Android geri çağrıları ile atlama, ödül alma, yinelenen yanıt, ikinci hakkın engellenmesi, albüm göster/gizle ve geçiş isteği denendi. |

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
- Cihazda ses, titreşim, gerçek kare süreleri, pano ve dosya seçici.
- Google örnek reklamlarının izin, yükleme, kapatma ve ödül akışları. Ağ yoksa ücretsiz yeniden deneme açık kalmalı.
- Albümden ayrılırken banner kaybolmalı. Macerada, aktif oyunda ve hızlı tekrarda geçiş reklamı görünmemeli.
- İlk turda oyuncunun hangi parçayı hareket ettirdiğini yardımsız anlama süresi, ilk alarm sonrasında dengeye dönmesi ve gönüllü ikinci tur.

Fizik ve mobil arayüz kontrolleri bilgisayarda yürütüldü. Cihaz üzerinde Android çalışma testi ve canlı ağ doğrulaması henüz yapılmadı.

