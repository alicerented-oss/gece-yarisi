# Gece Yarısı

Tarayıcıda, arkadaşlarla oynanan korku oyunu. Biriniz Ağa olur, diğerleri beş malzemeyi bulup ışık tüneline kaçmaya çalışır.

- **2-6 kişi**, oda kodu ya da davet linkiyle. Tek başına da denenebilir; Ağa'yı bilgisayar oynar.
- Şehir her gece yeniden üretilir ve oyuncu sayısıyla büyür. Odayı kuran yalnız bir sayı (tohum) yollar, herkes aynı sokakları kendi ekranında kurar.
- Sunucu yoktur: tarayıcılar WebRTC ile odayı kurana bağlanır, tanışmayı PeerJS'in ortak sunucusu sağlar. Odayı kuran ayrılırsa oda kapanır. Oyuncuların IP adresleri teknik olarak birbirine görünür; tanıdıklarınla oyna.

| | Mahalleli | Ağa |
|---|---|---|
| WASD | yürü | yürü |
| Shift / Space | koş / zıpla | |
| Sol tık | biber at | bıçağı savur |
| F | fener | dinle: kıpırdayanları gösterir |

## Geliştirme

`src/` içindeki parçaları düzenle, `./dene.sh` ile derle ve söz dizimini denetle. Çıktı tek dosyadır: `index.html`.

`1-parcalar` yapı taşları · `2-uretec` şehir üreteci · `8-ev` kurallar (odayı kuranda çalışır) · `9-ag` bağlantı · `10-oyun` oyuncunun ekranı · `11-arayuz` menüler ve girdiler
