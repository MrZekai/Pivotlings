# Pivotlings Lab 0.7.0 • Müzik kaynağı

Oyundaki on iki radyo kaydının melodileri, akorları, ritimleri, sentetik enstrümanları, mekân etkileri ve miks işlemleri [score.py](../tools/score.py) içindedir. Nota verileri programda yer alır. Kayıtlar dış ses örneği, çevrimiçi üretim servisi veya hazır fon müziği gerektirmez. Oyuncunun dokunuşlarına göre duyulan tepkiler ve kısa efektler [audio.js](../app/src/main/assets/game/audio.js) ile çalışır.

Paylaşım videosundaki yedi saniyelik **Encore Postcard** için [encore.py](../tools/encore.py) aynı enstrümanlardan yararlanır. Beşinci saniyede sonuç kartına geçilir. Ses AAC olarak MP4 içine eklenebilir. Oyuncu sessiz video da alabilir.

## Yeniden üretim

Python 3, NumPy, SciPy ve FFmpeg gerekir. APK derlendikten sonra proje kökünde `python tests/score_check.py` çalıştır. Başka bir APK için dosya yolunu parametre olarak ver. Betik dosyaları geçici dizinde yeniden üretir. Paket içeriğiyle karşılaştırırken iki kaydı da 16 bit işaretli, küçük uçlu stereo PCM olarak çözer. SHA-256 değerleri bu çözülen ses baytlarına aittir. Kütüphane ve kodlayıcı sürümlerinin değişmesi sonuçları etkileyebilir.

20 Aralık 2026 tarihinde 0.6.0 paketindeki 12 radyo kaydı ve 0.7.0 paketindeki 13 ses kaydı bu ortamda yeniden üretilen karşılıklarıyla eşleşti. Karşılaştırma üretim kaynağını belgeler. Benzer beste araştırması ve hak sahipliği incelemesi ayrıca yapılır.

| Dosya | Parça | BPM | PCM SHA-256 |
| --- | --- | ---: | --- |
| radio/01.ogg | Stampede in Slippers | 112 | `966452f8d3eec216a6b57527a3e2cbda6d30980b70294ae2a3710899e6578bc1` |
| radio/02.ogg | Whisker Gust | 130 | `b7338c60e72f0f2a811952fc81a3ae5449ec109bfa52e36dce947b69839f9b0b` |
| radio/03.ogg | Paper Moon | 96 | `2ccf0c8eba76cb3d8e47cd8661197bfa498072d9a423225f3c6bfc7ad79ddddd` |
| radio/04.ogg | Left Sock Waltz | 122 | `6d970b65777562764cc0939a99e12eb7587c3f9997ff8f3b55ea39f62035086c` |
| radio/05.ogg | Clockwork Bees | 108 | `e86534a20f1b903cadcf590190a9a11ffadc1ddec4e314cd041e2b5978c98b41` |
| radio/06.ogg | Brass Breakfast | 138 | `b0289fd4b9bb3b1bfe44c25c8c5c024f5da7e224d623bf0bcf9fdf4430a75df3` |
| radio/07.ogg | Comet Tail | 94 | `b6f1e6bbd475ac62d9d61697f6edd28a3dbd2161fd93c10dcee7f57f6c68672f` |
| radio/08.ogg | The Lost Echo | 118 | `d29565603a1b9d328b91864caca2e36cade66166ffde030eb6cdfad232e957f0` |
| radio/09.ogg | Night Train to Vega | 126 | `0062e27b4c7c4aa87f45e61dbe5c271c990cd9d8fb03794eb2bdff9d43a19c7a` |
| radio/10.ogg | Cloud Carnival | 128 | `4d02f01e50d2f3e7cfde343fefa1c704ca7a94747f7ebe68f4d0b47a3b17bd16` |
| radio/11.ogg | Wrong Way March | 116 | `aeaa398b61ea579ed8a63caa89d61c00ed787d80316927fd5cae4cdd34a59f46` |
| radio/12.ogg | Twelve Letters Home | 124 | `7c36dc607388f60692882bb4db4823c4473f2a550fa2cfcf1a685d497d97def5` |
| encore.m4a | Encore Postcard | 120 | `112d3f6b8133e79e58a9c025282a1abc6f8c838559f7b9cb30e1dc8241137ab3` |
