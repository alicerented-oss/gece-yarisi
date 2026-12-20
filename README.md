# Gece Yarısı

Tarayıcıda, arkadaşlarla oynanan korku oyunu. Hepiniz aynı kâbustasınız ve biriniz Karabasan. Diğerleri dağılmış düş parçalarını bulup ışık tüneline ulaşarak uyanmaya çalışır.

- **2-6 kişi**, oda kodu ya da davet linkiyle. Tek başına da denenebilir; Karabasan'ı bilgisayar oynar.
- **Gece ayarları** odada seçilir: 5, 10 ya da 15 düş parçası, Karabasan'ın gücü, ayrıca saklanma, jeneratör, yaralanma ve eşyalar tek tek açılıp kapanır.
- Şehir her gece yeniden üretilir, oyuncu ve parça sayısıyla büyür. Odayı kuran yalnız bir sayı (tohum) yollar, herkes aynı sokakları kendi ekranında kurar.
- Sunucu yoktur: tarayıcılar WebRTC ile odayı kurana bağlanır, tanışmayı PeerJS'in ortak sunucusu sağlar. Odayı kuran ayrılırsa oda kapanır. Oyuncuların IP adresleri teknik olarak birbirine görünür; tanıdıklarınla oyna.

| | Düştekiler | Karabasan |
|---|---|---|
| WASD | yürü | yürü |
| Shift / Space | koş / zıpla, saklanırken nefesini tut | |
| Sol tık | elindekini kullan | vur |
| F | fener | dinle: kıpırdayanları gösterir |
| Q | iki eşya arasında geç | duvarlardan süzül |
| E | dolaba ya da konteynere saklan, çık | tuzak kur |
| R | | öfke: yedi saniye hız |

**Eşyalar:** fişek sersemletir, tuz on saniyelik güvenli çember çizer, sargı yarayı kapatır, pil feneri doldurur.
**Jeneratör:** yanında üç saniye durunca çevredeki sokak lambaları yanar. Karabasan ışıkta yavaşlar ama sesi duyar ve yanına gelince susturur.
**Yaralanma:** ilk darbe yaralar, yavaşlatır ve kan izi bıraktırır; ikincisi kafese götürür. Arkadaşın yanında dört saniye durursa iyileşirsin.

## Geliştirme

`src/` içindeki parçaları düzenle, `./dene.sh` ile derle ve söz dizimini denetle. Çıktı tek dosyadır: `index.html`.

`1-parcalar` yapı taşları · `2-uretec` şehir üreteci · `8-ev` kurallar (odayı kuranda çalışır) · `9-ag` bağlantı · `10-oyun` oyuncunun ekranı · `11-dus` yeni mekaniklerin görüntüsü · `12-arayuz` menüler ve girdiler · `13-harita` küçük harita
