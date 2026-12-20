# Pivotlings · Bulut Postası

Android test sürümü 0.7.0 • Sürüm kodu 70 • Türkçe ve İngilizce

Tepsiyi alttan tutan yıldızı kaydır. Aynı renkteki iki dost buluşunca birleşir ve denge değişir. Bir uç kızardığında 1,5 saniyen var. Yıldızı okun gösterdiği tarafa götür ve kısa bir an sabit tut.

## Bu sürümde

| Mod | Hedef | Saklanan ilerleme |
| --- | --- | --- |
| Macera | Dört adada mektupları ulaştır ve notaları topla. | 12 teslimat, 12 anı kartı, seçilen nota dizileri, uçuş rekorları ve dört ayrı Altın Pul süresi |
| Sonsuz | Komboyu büyüt, uçtaki dostlarını son anda kurtar. | En yüksek puan ve kombo, yardımlı tur için ayrı rekor |

İlk uçuşta soldaki zarfı al ve sağdaki halkalı dostun altına gel. 36 fizik adımı boyunca dengede durduğunda pulu basarsın. Aynı dostun altında en fazla dokuz adımlık küçük bir sapma halkayı dondurur. Alarm veya dost değişimi dolumu keser. İkinci uçuşta ilk kaçırdığın kurtarışı bir kez ücretsiz tekrarlarsın. Üçüncü uçuşta kurtarışın ardından tepsi kısa bir süre yavaşlar. Düşersen aldığın ilk pul saklanır.

**Arı vızıltısı** etabında ilk sesini seç, sonra yıldızın merkezini yeşil şeride getir. Tepsi düzeldiğinde 42 fizik adımı (0,70 sn) biriktir. Uyarı sırasında dolum bekler. Kurtarıştan sonra şeride dönmek için yaklaşık 0,9 saniye var. Uzun süre dışarıda kalırsan çubuk yavaşça geriler. Sonraki denge notaları biraz daha dar ve 54 adım ister.

**Altın Pul** için her adanın ilk uçuşundan başla ve o adadaki üç teslimatı sırayla, yeniden denemeden bitir. İkinci etapta ek hak veya son etapta kaydedilmiş pul kullanırsan kartı yine alırsın. Altın Pul süresi yalnızca aktif fizik adımlarını sayar. Albümden kendi süreni geçmeyi deneyebilirsin.

Ana ekranda dört dosttan birine dokun. Oyunda uçağa dokunursan pilot takla atar. Karakter tepkileri ve etkileşimli notalar Web Audio ile üretilir. Android MediaPlayer aynı anda tek bir stereo kaydı paketten okur. İkisini ayarlardan ayrı ayrı kapatabilirsin. Albümdeki teslimat animasyonları tekrar izlenebilir.

0.3.0, 0.4.0, 0.5.0 veya 0.6.0 kurulumunun üstüne aynı kimlik ve imza ile güncellendiğinde açık etaplar, önceki kartlar ve rekorlar korunur. 0.3.0 döneminden kalan kartlar arşivlenir. 0.4.0 teslimatları geçerlidir. Yeni maceraya ilk mektuptan başlanabilir.

Her etap ücretsiz tekrarlanır. İlk galibiyette tepsi açısı, yıldız ve dostların konumları bir kart olarak saklanır. Sonraki rekorlar karttaki ilk anıyı değiştirmez. Tek bir yarım tur saklanır. Farklı bir tura geçmeden önce onay istenir. Cihazdan uygulama verilerini silmek ilerlemeyi de siler.

Oyun fizik simülasyonunu 60 Hz sabit adımla ilerletir. Görüntü yenileme hızı cihaza bağlıdır. Oyun dosyaları APK içindedir. Güncel Android System WebView veya Chrome gerekir.

## Uçuşunu paylaş

- Teslimat fişinde **Paylaş**, düşüşte **Uçuşumu paylaş**, albümde **Kartımı paylaş** düğmesine dokun. Dikey fotoğraf 1080 × 1920 JPG. Albümde ilk başarılı uçuşun kartı bulunur.
- Sonuç ekranında **Video** seçildiğinde, son beş saniyeye kadar hareket verisi beş saniyede oynatılır. Son iki saniye sonuç ve bir meydan okuma gösterir. Çok kısa kayıtlar ve eski albüm kartları yalnızca fotoğraf sunar. MP4 720 × 1280, 20 kare/sn, H.264 ve tercihe bağlı AAC kullanır. Video ekranı veya mikrofonu kaydetmez. Konumlar ve sonuçlar oyunun kendi çizimleriyle canlandırılır.
- **Klip müziği** ilk açılışta ses ayarlarını izler. Özgün yedi saniyelik Encore Postcard önizlemede bir kez çalar. Seçim dışa aktarılan videoyu belirler. [Besteler ve kaynak karşılaştırması](docs/Music.md) ayrı kaydedildi.
- **Paylaş** Android uygulama seçicisini, **Telefona kaydet** dosya seçicisini açar. Gönderi için hedef uygulamadaki işlemi oyuncu tamamlar. Hedef uygulama açıklamayı atlayabilir. Paylaşım karşılığında ödül verilmez. Mağaza sayfası yayına alındığında `game/share.js` içindeki `STORE_URL` doğrulanmış adresle doldurulur.

100 örneklik hareket tamponu bellektedir. Yeni uçuş başlatılınca sıfırlanır. Dosya ancak dışa aktarma istendiğinde üretilir. Android FileProvider yalnızca uygulama önbelleğindeki flights alanını sunar. Seçilen dosya için geçici okuma izni verilir. Gönderim kopyaları sonraki dışa aktarmada 24 saati geçmişse temizlenir. Kullanıcının seçtiği hedefe kaydedilen dosyalar bu temizliğin dışındadır.

Dikey oyunda çizim yoğunluğu ve görsel ayrıntı, yavaş karelerde iki basamak azaltılabilir. Bu yalnızca açık oturumda geçerlidir. TestLab’de **current.speed** ve **current.share** son açılışı gösterir.

## Uçuş rotası

| Ada | Etap | Beceriler |
| --- | --- | --- |
| Papatya İskelesi | 1–3 | Zarf, kurtarma, iki farklı pul |
| Bakır Fener | 4–6 | İlk notayı seç, karşılık ver, yükü takip et ve fırtınada denge kur |
| Yıldız Rasathanesi | 7–9 | Hareketli notalar, üçlü hafıza dizisi ve birleşmeyle açılan zil |
| Bulut Sahnesi | 10–12 | Melodiyi yönlendir, rüzgârda çal, on notalı finali tamamla |

**Radyo** ilk parçada açıktır. Diğer plaklar ilgili teslimatla açılır. Oyun içinde tehlike sırasında kayıtların sesi kısılır. Albümdeki **Melodimi çal** düğmesi müzik etaplarındaki son başarılı uçuşun nota konumlarından kısa bir ezgi çalar. Bu düğme 4. etaptan itibaren görünür. Ana ekrandaki EN / TR düğmesi dil tercihini cihaza kaydeder.

Dört panoramayı birleştiren görsel oyun için üretildi. 12 parçanın beste, sentez ve miks kodu `tools/score.py` içindedir. Hazır OGG Vorbis kayıtları projeye dahildir. Derleme için ses üretmek gerekmez. İsteğe bağlı yeniden üretim için Python 3, NumPy, SciPy ve FFmpeg ile `python tools/score.py` çalıştırılır. Kaynak örneklere veya harici bir ses hizmetine ihtiyaç yoktur.

## Telefonda test

1. **Macera → İlk mektup** ile başla. Zarfı al, pulu bas ve pilotun tepkisini izle. Sonraki uçuşta rüzgâra dikkat et.
2. **Sonsuz** turunda alarmı bekle. Bir seferinde hareketsiz kal, bir seferinde uyarı okunu izle.
3. Tur sırasında **Mola → Kaydet ve çık** yolunu izle. Uygulamayı kapatıp aç ve **Devam et** düğmesini dene.
4. Beklenmedik bir şey olursa **TestLab → İşaretle** ile ilgili ana işaret koy. **Raporu kopyala** kısa özeti ve son olayları verir. **Tüm kaydı dosyaya al** saklanan ayrıntıları JSON olarak dışa aktarır. Raporları yalnızca güvendiğin kişiye özel olarak gönder.

TestLab oyun içindeki düğmeleri, sürüklemeleri, fizik adımlarını, birleşmeleri, tehlikeleri, kurtarmaları, kayıt ve geri yükleme işlemlerini, takılmaları ve hata sinyallerini cihazda tutar. Android sürümü, cihaz modeli, WebView sürümü ve ekran ölçüleri rapora eklenebilir. Ekran videosu, diğer uygulamalar, mikrofon, yazılan serbest metin veya sistem panosu okunmaz. Dışa aktarım kullanıcı tarafından başlatılır. Oyun kaydı durdurulabilir ve ilerleme korunarak silinebilir.

## Reklam denemeleri

0.7.0 Android Lab, Google’ın örnek reklam kimlikleriyle başlar. TestLab'de Google, Yerel veya Kapalı seçeneklerinden birini seçebilirsin. Son seçim cihazda saklanır. Bağımsız tarayıcı testleri kapalı başlar.

- Google denemesi internet kullanır. UMP izin denetimi olumlu sonuçlanırsa yalnızca örnek birimler yüklenir. Test profili çocuklara yönelik kısıtlı işleme, G içerik sınırı ve kişiselleştirme kapalı olarak ayarlandı. Android reklam kimliği ve reklam hizmetlerinin kimlik, konu ve ilişkilendirme izinleri çıkarıldı.
- Google örneği hazır olmadığında ekranda **Yerel prova** yazar. Bu işlem ağ reklamı sayılmaz. Yerel mod da aynı deneme ekranlarını kullanır. Kapalı mod yeni istek göndermez. Oyun içi hareket kayıtları telefonda kalır.
- Macera ve Sonsuz'da düşüş sonrası bir kez geri dönüş sunulur. Ücretsiz tekrar her zaman açıktır. Google dönüşü yalnızca aynı gösterim için ödül kazanılıp reklam kapatıldığında geçerlidir. Yerel modda seçim elle yapılır. Yardımlı teslimat, kartı ve sonraki etabı açar. Altın Pul ve yardımsız rekor vermez.
- Üç yardımsız Macera galibiyetinden sonra sonuç ekranındaki ana devam düğmesi bir geçişe izin verir. Bu sayı güncellemeyle sıfırdan başlar. Başarılı tekrarlar sayılır. Ödül, geçiş veya yerel provadan sonraki 90 saniye içinde otomatik geçiş gösterilmez. Süre dolarsa ilk uygun galibiyet beklenir. Oyun, düşüş, ana sayfaya dönüş, geri düğmesi ve albümden animasyon tekrarı geçiş açmaz.
- Test banner'ı yalnızca yeterli alanı olan kart albümünde, oyun alanından ayrı bir alanda ve bekleme süresi dışında çalışır.
- Bu test profili mağazadaki yaş grubu beyanını belirlemez. Gerçek reklamlar öncesinde [Google Play Aileler politikaları](https://support.google.com/googleplay/android-developer/answer/9893335), [Android test kimlikleri](https://developers.google.com/admob/android/test-ads) ve [yaş kısıtlı reklam ayarları](https://developers.google.com/admob/android/targeting) yeniden kontrol edilmeli. Özellikle oyunu kesen reklamların beş saniye içinde kapatılabilmesi, SDK uygunluğu ve hedef kitle ayarları cihazda doğrulanmalı.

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

