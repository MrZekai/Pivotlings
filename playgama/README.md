# Pivotlings · Playgama 0.8.0

21 Aralık 2026 · [Oyna](https://playgama.ai/play/z5tpwxc4jupgzw) · Kaynak tabanı [Android 0.7.0](https://github.com/MrZekai/Pivotlings/tree/72481c2bf753ef82e35f69f8838c6b3754801549)

## 0.8.0 nasıl tanınır?

İlk uçuşun hazır ekranında turuncu kedi sol ucun üzerinde havada bekler. Önceki sürümde doğrudan tepside başlıyordu. Üçüncü teslimatın sonuç ekranında “Düeti başlat” veya “Start the duet” görünür. Ana menüde sayısal sürüm etiketi yoktur. Bridge, kayıt ve performans olaylarında sürüm 0.8.0-web olarak işaretlenir.

İlk uçuştaki örnek kaydırma yalnızca çizimi etkiler. İlk harekette kontrol oyuncuya geçer. İlk alarmı kaçıran yeni oyuncuya ek bir alıştırma hakkı verilir. İkinci uçuştan itibaren yön değiştiren belirgin eğimler kısa müzik notaları çalar. Üçüncü uçuştaki pilot yanlış nota çalarak düeti oyuncuya bırakır.

## Oyun

Yıldızı tepsinin ağır ucuna doğru kaydır. İlk zarfa solda dokun, sonra yıldızı halkalı dostun altına getir ve kısa süre bekle. Yanıp sönen ucu kurtarmak için oku izle. Dört adada 12 uçuş, Altın Pul, albüm, radyo ve Sonsuz mod var. Fareyle sürükleyebilir, A ve D ya da sağ ve sol ok tuşlarını kullanabilirsin. Telefonda tepsinin altındaki şeridi sürükle.

## Dosyalar ve üretim

- Ana kaynak ağacında Android dosyaları yerinde durur. Bu klasörü yukarıdaki taban sürümde deponun köküne koy. Derleme aynı Planck simülasyonunu, hedefleri, ekranları ve çizimi kullanır. Ortak dosyalardaki beklenen kısımlar değişirse derlemeyi ve tarayıcı testini yeniden denetle.
- Node.js 22 ve MP3 kodlayıcılı FFmpeg ile depo kökünde `node playgama/build.mjs` çalıştırılır. Portal arşivinde yalnızca `build/playgama` klasörünün içeriği yer alır. 12 müzik parçası ihtiyaç anında yüklenir. 21 kısa ses aynı müziklerden FFmpeg ile kesilir.
- Bağımsız inceleme kopyası için `node playgama/preview.mjs` çalıştırılır. Bu kopya Türkçe açılır, kaydını tarayıcı izin verirse ayrı bir yerel alanda tutar ve reklam çağırmaz. Platforma yüklenecek arşiv ayrı üretilir. Android ve web kayıtları arasında otomatik taşıma yoktur.
- Test için Playwright Core modülü ve Chrome kullanılır. CHROMIUM değişkeni tarayıcı yoluna ayarlanarak `node playgama/test.cjs` çalıştırılır. PREVIEW ortam değişkenine HTML dosyasının tam yolu verilirse çevrimdışı test, COVERS değişkeni etkinse oyundan görsel alma çalışır. İkisi de ayarlanmadığında yerel Bridge simülasyonu ile oynanış sınanır.
- Web sürümü test cihazı günlüklerini, ham dokunmaları, Android video aktarımını, AdMob'u ve test reklamlarını içermez. Platform desteği varsa paylaşma düğmesi Bridge ile çalışır. Ödüllü kurtarma deneme başına en fazla bir kez sunulur. Reklamın tamamlanması gerekir. Ücretsiz tekrar açıktır. Geçiş reklamı için doğal aralarda istek yapılır. Sıklığı platform belirler.

## Yerel kontroller

- Chrome üzerinde 12 uçuşun tamamı deterministik otomatik girdilerle tamamlandı. Dört adanın Altın Pul kaydı ve yeniden yükleme sınandı. Otomatik oyuncu gerçek oyuncu davranışını ölçmez.
- 392×839, 320×568, 740×360, 480×830, 600×600, 1024×768 ve 1280×720 görünüm boyutları. Dokunma, klavye, döndürme, duraklatma, sürdürme, ses kapatma ve dil yedeği sınandı.
- 12 parçanın oynatılması ve 21 kısa sesin çözümlenmesi doğrulandı. Geçiş reklamı hatası, ödüllü reklamın erken kapanması ve tek seferlik ödül akışları taklit edilmiş SDK olaylarıyla sınandı.
- Çevrimdışı HTML testi ağ olmadan açılışı, sesleri, bir uçuşun başlamasını ve yenileme sonrası geri yüklemeyi kapsar.
- REDTEAM=1 ile aynı test programı Türkçe ve İngilizcede sekiz görünüm boyutunu dener. Kayıp ekranı ve düet seçenekleri 480×320, 568×320, 740×360, 667×375, 600×600, 320×568, 392×839 ve 1024×768 çözünürlüklerinde denendi. OLD_BUILD değişkeni 0.7.1 paketinin açıldığı dizini gösterirse eski pakette askıya alınan fizik durumu yeni pakette açılıp devam ettirilir.
- Arka arkaya beş kayıpta teklif dizisi 1, 0, 1, 0, 1 oldu. Yenileme, doğrudan ücretsiz tekrar, reklamın kapanması, hata, çift tıklama, geç gelen ve tekrarlayan ödül sinyalleri sınandı. Uygun sonuca bir hak verildi.
- Dosya ön denetiminde 1.2.5 kapsamında görülen iki alan adı lisans metinlerindedir. Bunlara istek gönderildiği gözlenmedi. Portal arşivinde kökte index.html dahil 45 dosya bulunur. Bu sürüm 15.340.784 bayt boyutundadır.
- Yayımlanan ZIP dosyasının yerel SHA-256 değeri `9ddf6f4d15c84580179f1b5b86e146487839c41e1be8cf0259c3c0e827f08aa0`. Sistem arşivi açtı ve Bridge 2.5.3 tespitiyle teknik kontrolü geçti. Yayın kimliği `cmxxhn2pg04lnin0h0tuhx0si`, arşiv kimliği `cmxxhlumz04itin0htlupmikc`. Canlı ana menü açıldı.

## Denetim sınırları

1. Canlı Bridge ve cihazda 1.1.1–1.1.3, 1.2.6, 1.3.3, 2.1.2–2.1.7, 2.2.1–2.2.5, 3.2.1–3.2.3 ve 3.3.4–3.3.5. Gerçek SDK sürümü, platform açılış kontrolü, bellek, paylaşma izinleri, reklam kapanışı, ödül, gerçek saklama ve arka plana geçiş ölçülecek.
2. Gerçek telefon ve diğer tarayıcılarda 1.4, 1.5, 1.6, 1.7, 3.3 ve 3.4. İki dilde bütün ekranların okunabilirliği, uzun basma, tam ekran, sekme geçişi, ısı ve ses dengesi ayrıca incelenecek. Android TestLab sonuçları web için ölçüm sayılmaz.
3. Başvuru adı, kategori ve içerik beyanları için 3.5.1 ve 4. bölüm. Görseller, ses hakları, özgünlük ve platforma giden veriler yayın öncesi gözden geçirilecek. Yerel deneme katalog kabulü veya gelir taahhüdü içermez.
4. [Playgama arşiv testi](https://developer.playgama.com/qa-tool/cmxxhlumz04itin0htlupmikc) ile cihaz üzerinde tekrar kontrol edilebilir. QA yönergesi bu ortamda açılamadı. Tam cihaz sertifikasyonu yapılmadı. 3.3.2 açısından çevrimdışı üretilen müziklerin uygunluğuna ilişkin ayrı bir platform kararı yok. Önceki tek RangeError kaydının kaynağı henüz doğrulanmadı.

## Ölçüm

Bridge üzerinden duet_step olayındaki first_win, continue, ready, start ve complete adımları ilk üçüncü uçuş zaferinden sonraki 10 dakika içinde birer defa sayılır. Aynı oturumda start sayısının first_win sayısına oranı dördüncü uçuşa geçişi ölçer. Reklam açılınca interrupted alanı sonraki adımlarda işaretlenir. Sonuçta görülen düğme ile başlayan uçuş ayrı sayılır. İlk üç uçuştaki kayıplardan sonra 15 saniye içinde yeniden başlama oranı next_flight, previous_result ve within_15s ile izlenebilir. Dönmeyen oyuncunun oyundan çıkış nedeni bu ölçümden anlaşılamaz.

## İlk oyuncularla karar

İlk 100 ayrı yeni oyuncu bir ön inceleme grubudur. İlk uçuşu gerçekten başlatanların kaçı aynı ziyarette ikinci uçuşu başlatıyor, ilk mektupta nerede takılıyor, ilk ada bitiyor mu ve ertesi gün kim tekrar geliyor sorularına bakılacak. Cihaz ve trafik kaynağı ayrı incelenmeli. Platform, kendi kategori ölçütleri için geçerli oynanışları, ortalama oynama süresini ve oynanış başına reklam gösterimini değerlendirir. Bu ön inceleme hedefi resmî bir eşik değildir.
