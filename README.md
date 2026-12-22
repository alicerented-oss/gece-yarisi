# Gece Yarısı

Tarayıcıda, arkadaşlarla oynanan korku oyunu.

**Hikâye:** Yıllar önce bir yaz gecesi mahallenin çocukları saklambaç oynuyordu, ebe Deniz'di. Deniz otuz üçe kadar saydığı an, saat 03.33'te ışıklar söndü. Herkes evine kaçtı, kimse "sobe" demedi ve Deniz bir daha bulunamadı. Şimdi her gece aynı kâbus: o gecenin korkusu Karabasan olmuş. Düştekiler Deniz'in eşyalarını toplar (her biri o geceden bir anı), jeneratörlerle sönen ışıkları geri getirir ve açılan alt geçitte Deniz'i bulup oyunu bitirir. Biriniz Karabasan olur ve buna engel olmaya çalışır. Gece bir açılış sahnesiyle başlar.

- **2-6 kişi**, oda kodu ya da davet linkiyle. Tek başına da denenebilir; Karabasan'ı bilgisayar oynar.
- **Gece ayarları** odada seçilir: Deniz'in 5, 10 ya da 15 eşyası, Karabasan'ın gücü, ayrıca saklanma, jeneratör, yaralanma ve eşyalar tek tek açılıp kapanır.
- Şehir her gece yeniden üretilir, oyuncu ve parça sayısıyla büyür. Odayı kuran yalnız bir sayı (tohum) yollar, herkes aynı sokakları kendi ekranında kurar.
- Sunucu yoktur: tarayıcılar WebRTC ile odayı kurana bağlanır, tanışmayı PeerJS'in ortak sunucusu sağlar. Odayı kuran ayrılırsa oda kapanır. Oyuncuların IP adresleri teknik olarak birbirine görünür; tanıdıklarınla oyna.

| | Düştekiler | Karabasan |
|---|---|---|
| WASD | yürü | yürü |
| Shift / Space | koş / zıpla, saklanırken nefesini tut | |
| Sol tık | elindekini kullan | vur: beş metreden atılır, beklemeden; her vuruş canın üçte birini alır |
| Sağ tık / C | | lanet: önündeki 18 metredekileri üç buçuk saniye yavaşlatır, koşturmaz |
| F | fener | dinle: yakındakilerin siluetini duvarların ardından gösterir, kıpırdayanlar daha belirgin |
| 1 2 3 | yuvadaki eşyayı seç | |
| Q | sıradaki dolu yuvaya geç | süzül: duvarlardan geçer, baktığın yöne uçar; yukarı bakınca yükselir, aşağı bakınca alçalır |
| E | basılı tut: eşya al, yara sar, arkadaşı kafesten kurtar; dokun: elektrik panosuna ya da konteynere saklan, çık; jeneratörün şalterlerine yaklaş | basılı tut: saklandıkları panoyu ara, jeneratörü boz; dokun: tuzağı önüne dokuz metreye kadar fırlat |
| R | | öfke: yedi saniye boyunca koşandan hızlı |
| G | | gece: sekiz saniye düştekiler için zifiri karanlık; Karabasan her şeyi kızıl ve net, insanları siluetinden görür, yakaladığını kavrar |
| Space (kavranınca) | art arda bas, kurtul | |

**Eşyalar:** ekranın altında üç yuva var, her eşya kendi çizimiyle görünür ve aldığın yuvada kalır. 1, 2, 3 ile yuvayı seçersin, Q sıradaki dolu yuvaya geçer; telefonda yuvaya dokunmak yeter. Fişek sersemletir, tuz on saniyelik güvenli çember çizer, sargı yarayı kapatır, pil feneri doldurur, ilaç Karabasan'ın yerini dört saniye gösterir, enerji içeceği altı saniye hız verir.
**Kavranma:** Karabasan gece gücü sırasında birini kavrarsa ikisi de Space'e (telefonda ekrana) art arda basar: on ikiye önce varan kazanır. Süre dolarsa iki insandan önde olan kazanır; taraflardan biri yapay zekâysa o kaybeder. Yakalanan, kara bir dumanla kafese sürüklenir. Bir arkadaşın fişeği de Karabasan'ı sersemletip kurbanı bırakır.
**Jeneratör:** mahalle büyüdükçe sayısı artar (küçükte 3, ortada 4, büyükte 5) ve çıkışın açılması için **hepsinin aynı anda çalışıyor olması** gerekir. Yanında E'ye basınca kamera jeneratörün üstüne yaklaşır: beş şalterin bir kısmı kapalıdır, her açışta karışır. Tıklayarak ya da 1–5 tuşlarıyla hepsini kaldırınca jeneratör çalışır ve çevredeki sokak lambaları yanar. Hareket etmek, E ya da Esc şalterlerden çıkarır. Karabasan ışıkta yavaşlar ama gürültüyü duyar; yanında E'yi basılı tutarsa jeneratörü bozar, şalterler yeniden karışır. Karabasan Gece'yi açınca lambalar sekiz saniye söner, sonra geri yanar.

**Saklanma yerleri:** elektrik panoları ve çöp konteynerleri kaldırımda durur ve karanlıkta çok hafif seçilir.
**Yaralanma:** ilk darbe yaralar, yavaşlatır ve kan izi bıraktırır; ikincisi kafese götürür. Arkadaşın yanında dört saniye durursa iyileşirsin.

## Geliştirme

`src/` içindeki parçaları düzenle, `./dene.sh` ile derle ve söz dizimini denetle. Çıktı `index.html` ve yanındaki `ses/` klasörüdür. Müzik ve gerçek ses kayıtlarının hepsi CC0 ya da kamu malıdır; kaynakları `ses/KAYNAK.md` içinde. `sesler.html` (yerel, depoda yok) tüm sesleri dinlemek için.

`1-parcalar` yapı taşları · `2-uretec` şehir üreteci · `8-ev` kurallar (odayı kuranda çalışır) · `9-ag` bağlantı · `10-oyun` oyuncunun ekranı · `11-dus` yeni mekaniklerin görüntüsü · `12-arayuz` menüler ve girdiler · `13-harita` küçük harita
