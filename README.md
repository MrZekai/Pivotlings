# Pivotlings · Bulut Postası

Android test sürümü 0.3.0 • Sürüm kodu 30 • Türkçe

Tepsiyi alttan tutan yıldızı kaydır. Aynı renkteki iki dost buluşunca birleşir ve denge değişir. Bir uç kızardığında 1,5 saniyen var. Yıldızı okun gösterdiği tarafa götür ve kısa bir an sabit tut.

## Bu sürümde

| Mod | Hedef | Saklanan ilerleme |
| --- | --- | --- |
| Macera | Bir dostun altında hizalan, iki birleşme yapıp dışa çık, son etapta iki farklı rengi sırayla dengele. | 3 etap, ilk galibiyetin anı kartı, en iyi süre ve puan, deneme sayıları |
| Sonsuz | Komboyu büyüt, uçtaki dostlarını son anda kurtar. | En yüksek puan ve kombo, yardımlı tur için ayrı rekor |

Her etap ücretsiz tekrarlanır. İlk galibiyette tepsi açısı, yıldız ve dostların konumları bir kart olarak saklanır. Sonraki rekorlar karttaki ilk anıyı değiştirmez. Tek bir yarım tur saklanır. Farklı bir tura geçmeden önce onay istenir. Cihazdan uygulama verilerini silmek ilerlemeyi de siler.

Oyun fizik simülasyonunu 60 Hz sabit adımla ilerletir. Görüntü yenileme hızı cihaza bağlıdır. Oyun dosyaları APK içindedir. Güncel Android System WebView veya Chrome gerekir.

## Telefonda test

1. **Macera** ile başla. Alttaki sürgüyü hareket ettir, işaretli dostun altında halkayı doldur. Kartı aç ve sonraki etaba geç.
2. **Sonsuz** turunda alarmı bekle. Bir seferinde hareketsiz kal, bir seferinde uyarı okunu izle.
3. Tur sırasında **Mola → Kaydet ve çık** yolunu izle. Uygulamayı kapatıp aç ve **Devam et** düğmesini dene.
4. Beklenmedik bir şey olursa **TestLab → İşaretle** ile ilgili ana işaret koy. **Raporu kopyala** kısa özeti ve son olayları verir. **Tüm kaydı dosyaya al** saklanan ayrıntıları JSON olarak dışa aktarır. Raporları yalnızca güvendiğin kişiye özel olarak gönder.

TestLab oyun içindeki düğmeleri, sürüklemeleri, fizik adımlarını, birleşmeleri, tehlikeleri, kurtarmaları, kayıt ve geri yükleme işlemlerini, takılmaları ve hata sinyallerini cihazda tutar. Android sürümü, cihaz modeli, WebView sürümü ve ekran ölçüleri rapora eklenebilir. Ekran videosu, diğer uygulamalar, mikrofon, yazılan serbest metin veya sistem panosu okunmaz. Dışa aktarım kullanıcı tarafından başlatılır. Oyun kaydı durdurulabilir ve ilerleme korunarak silinebilir.

## Reklam denemeleri

Her yeni açılışta test reklamları kapalıdır. **TestLab → Test reklamı** satırındaki düğme Kapalı → Yerel → Google → Kapalı sırasıyla çalışır.

- **Yerel** mod, Sonsuz turunun sonucunda ödül almayı veya vazgeçmeyi internetsiz sınar.
- **Google** modunda uygulama örnek reklam kimlikleri kullanır. İzin durumu uygun olduğunda reklamlar istenir. Ağ, izin veya dolum sorunu oyunu engellemez.
- Ödüllü kurtarma Sonsuz turunda bir defa son güvenli duruma döner. Yardımlı sonuç ayrı tutulur.
- Geçiş reklamı yalnızca uygun bir Sonsuz sonucundan ana sayfaya dönüşte denenir. En az üç normal tur ve en az 180 saniye bekleme koşulu vardır.
- Alt banner yalnızca kart albümünde, yeterli boyutta ve oyun görünümünün dışındaki ayrı bir alanda gösterilir.

Bu bir test paketidir. Gerçek gelir kimlikleri, imza anahtarı, Play dağıtımı, çevrimiçi günlük yarış, bulut kaydı ve uzak telemetri içermez. Üretim öncesinde hedef kitle, veri beyanları, reklam ayarları, kayıt geçişi ve cihaz testleri tekrar ele alınmalıdır.

## Derleme

JDK 17, Android SDK Platform 36 ve Gradle Wrapper 8.13 ile çalışır. Android SDK yolunu yerel ortamda tanımla. İlk kurulumda bağımlılıkların indirilmesi için ağ erişimi gerekir.

```powershell
.\gradlew.bat :app:assembleDebug
```

Linux ve macOS için `./gradlew :app:assembleDebug` çalıştırılır. Test paketi `com.bangiapps.pivotlings.test` kimliğini kullanır. APK, `app/build/outputs/apk/debug/app-debug.apk` yolunda üretilir. Yerel imza anahtarı farklıysa mevcut yüklemenin üstüne güncelleme yapılamayabilir.

## Proje düzeni

- `app/src/main/assets/game/` içinde Planck.js simülasyonu, Canvas 2D çizimleri, prosedürel ses, oyun ekranları, kayıt ve TestLab yer alır.
- `app/src/main/java/com/bangiapps/pivotlings/` Android yaşam döngüsü, yerel içerik, titreşim, dışa aktarım ve örnek reklamları yönetir.
- `gradle/lab-versions.txt` test sürümünde kullanılan bağımlılık sürümlerini sabitler.
- [Test adımları ve kapsam](docs/QA.md) ile [TestLab olayları](docs/TestLab.md) proje içindedir.

## Üçüncü taraf bileşenler

Planck.js 1.6.0 MIT lisanslıdır. Lilita ve Fredoka SIL Open Font License ile gelir. Fredoka tabanlı Türkçe yazı tipinin iç adı PivotCloudTR olarak değiştirildi. İlgili lisanslar `app/src/main/assets/vendor/` dizininde ve oyun içindeki lisans ekranındadır. Gradle Wrapper kendi lisans bildirimlerini taşır.

