# TestLab raporunu okuma

Test sürümü 0.7.0, olay biçimi 1

## Saklama ve paylaşım

- Ham olaylar bir bölümü yaklaşık 38.000 karakter olan en fazla 40 bölümde saklanır. Depolama sınırında en eski bölüm çıkarılır. Android arka plana geçişte ve oyun ekranı değiştiğinde tampon yazılır. Ani sistem sonlandırmasında son saniyelerin kaybı mümkündür.
- Kısa rapor başlık, bu açılışın kısa Türkçe özeti, tek satırlık JSON ve en son ham olayları içerir. Ham olay metninin bütçesi 3.450 karakterdir. JSON içindeki post dizisinde son 12 tur özeti bulunur. Bu açılışın sayıları telefonda tutulan eski sürüm verilerinden ayrı gösterilir. Daha ayrıntılı kayıt için dosya dışa aktarımını kullan.
- JSON içinde her bölümün kendi açılış kimliği vardır. Ham satırlar sırasıyla açılıştan beri geçen gerçek milisaniye, 60 Hz simülasyon sayacı, olay adı ve değerleri içerir. Kopyada bunların başına açılış kimliği gelir.
- `observations` alanı mevcut kayıttaki ilk turun sonucunu, ikinci başlangıcı, ilk hareketi, ilk birleşmeyi ve kayıttaki ilk alarmın sonucunu gösterir. İlk turun kaydı silinmişse veya eksikse ilgili değerler boş gelebilir. İlk alarmda yıldız zaten doğru yöndeyse tepki sıfır görünebilir.
- Günlük, arka plandaki uygulama etkinliğini veya reklam penceresindeki tıklamaları izlemez. Android köprüsü yalnızca reklamın durumunu bildirir.

Kopyadaki `current` yalnızca güncel açılışa, `stats` tüm saklanan açılışlara bakar. `current.shown` Google örneği, `current.local` yerel prova sayısıdır. `current.completed` cihazda korunan geçiş sayacıdır. `recentErrors` saklanan son beş hatayı ve `adEvents` bu açılışın son 20 reklam olayını verir. Reklam gösterim olayları reklamın içine yapılan hareketleri içermez.

Denge notası tamamlanmadıysa tur özetinde `balance` alanına bak. `peak` en yüksek doluluk, `need` gereken adım sayısıdır. `paused` alarm, `outside` alan dışı, `tilted` fazla eğim ve `fast` fazla hız nedeniyle duran adımları sayar. Bunlar kayıp tur sayısı değildir.

## Performans ve medya

- `current.speed` bu açılışta kaydedilen oyun karelerini özetler. `fps` kare sayısının toplam ölçüm süresine oranı, `slow` 50 ms üstü kare sayısı, `density` son çizim yoğunluğudur. `recent` en son dört performans satırının ölçümlerini verir. `tiers` yalnızca yoğunluk değiştiğinde büyür. `stats.jank` geçmiş oturumları kapsar.
- `current.share` bu açılıştaki son 12 medya olayını kapsar. Tam akış için dışa aktarılan olayları sırayla oku. `chooser` işletim sisteminin uygulama seçicisine geçişi, `picker` dosya kaydetme seçicisine geçişi gösterir. Bunlar hedef uygulamanın medya aldığını veya bir gönderinin yayımlandığını göstermez. `shareSaved` ile gelen `ok` seçilen dosyanın yazıldığını bildirir.
- Sosyal dosyada ham test verileri bulunmaz. TestLab hedef uygulamayı, hesabı, paylaşım metnini ve dosya yolunu kaydetmez. Önizleme müziği 13 numaralı geçici ses kaynağıdır. Albümde 12 parça vardır.

## Sık kullanılan olaylar

| Olay | Anlam |
| --- | --- |
| open, viewport, foreground, background | Açılış, görünüm ve yaşam döngüsü |
| action, page, note | Düğme komutu, sayfa değişimi ve kullanıcının inceleme işareti |
| down, drag, up, cancel | Tuval boyutunun binde biri cinsinden parmak konumu ve araç türü |
| p | Değişen hedef dayanak konumu × 1000 |
| start | Tur sırası, etap numarası (0 Sonsuz), başlangıç tohumu ve deneme sayısı |
| state | Puan, dayanak, yük merkezi, açı, karakter sayısı, birleşme, kurtarma, en iyi kombo, alarm, hizalama süresi ve nedeni |
| drop, merge, align, goal | Düşüş, birleşme, tamamlanan hizalama ve etap hedefi |
| warn, balance, save, fall | Tehlike başlangıcı, başarılı dengeleme, puanlı kurtarma ve düşüş |
| perf | Kare sayısı, ortalama FPS, p95 kare süresi, en uzun kare ve 50 ms üstü kare sayısı |
| quality | Yeni çizim kademesi, 36 karede FPS ve 35 ms üstü kare sayısı |
| shareOpen | Etap (0 Sonsuz) ve ilk medya seçimi |
| shareStart | Medya türü, kaydetme veya gönderme, klip müziği tercihi |
| shareResult | Medya türü, chooser / picker / cancel / failed ve geçen milisaniye |
| shareSaved | Dosya yazma sonucu, ok / cancel / failed |
| pause, resume, restore, abandon | Duraklatma, devam, anlık kayıttan yükleme ve turu bırakma |
| adCheck, adStart, adShown | Kazanma sayısı ve kalan süre, seçilen kaynak, ardından doğrulanmış Google test ekranı |
| adLocal, adResult, rescue | Yerel prova, işlem sonucu ve uygulanan tek kurtarma |
| adError, adSkip, interReady, rewardReady | Hata kodu, atlama, iki reklamın yükleme durumu |
| balanceNote | Etap, nota, gereken adım sayısı, fizik adımı ve dolum kesintileri |
| finish | Sonuç, puan, birleşme, kurtarma, en iyi kombo, yardım bayrağı ve simülasyon süresi |
| pickup, practice | Zarfı alma ve ilk kaçırılan rüzgâr alarmını tekrarlama |
| ringLost | Halkanın bozulma nedeni, önceki dolu adımlar, karakter ve dayanak konumu |
| zone | Alarm tarafı, hedef bölgesine giriş veya çıkış, alarm adımı ve dayanağın gerçek konumu |
| runReport | Tur, rota, sonuç, aktif süre, puan, tamamlanan ve taşınan pullar, alarm ve halka özeti |
| gag, gold | Teslimat sahnesinin son sesine ulaşılması ve üçlü uçuşun toplam adımları |
| tone, melody | Geçilen nota, yön, görev türü ve kazanılan dizinin konumları |
| listen, myTune | Radyodaki parça seçimi veya durdurma ve anı kartındaki melodinin tekrar çalınması |
| musicReady, musicError, musicFallback | Yerel oynatıcının hazırlık sonucu ve yedek müziğe geçiş |
| error | Tarayıcı hatası ya da yakalanabilen yerel hata |

## Yorumlama

4–12. uçuşlarda stamps tamamlanan nota sayısını gösterir. songs son 15 seçim, melodi ve müzik hata kaydını özetler. Bir parçanın seçilmiş olması sonuna kadar dinlendiği anlamına gelmez.

Bir hedefin yanında tutulan en yüksek adım sayısı peak içinde yer alır. İlk pul tamamlandığında firstAt yazılır ve peak sonraki pul için sıfırlanır. breaks altında near hedefe uzaklığı, flat fazla eğimi, stop hareketi, side merkez sınırını, switch karakter değişimini, alarm tehlike kesintisini gösterir. entries ve exits sürgü hedefinin uyarı yönünde 2,59 birim sınırını geçişlerini gösterir. Dayanak daha erken denge sağlayabilir. Bu sayılar kayıt açıkken gözlenen süreyi kapsar. paused durumundan kaydedilip tekrar açılan turda ayrıntılı sayaçlar baştan başlar.

Aynı turda yeniden canlanma ikinci bir tur başlangıcı sayılmaz. Yardımlı oyun, önceki kayıp sonucu ve sonrasında yeni bir sonuç üretir. Tekil tur sayısı için start olaylarını kullan. Bir gün sonra geri dönme oranı için birden çok oyuncunun ertesi gün gözlemi gerekir. Yalnızca bu cihazdaki ikinci tura geçiş bilgisi böyle bir oran üretmez.

