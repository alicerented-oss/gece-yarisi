# Gece Yarısı

Tarayıcıda, arkadaşlarla oynanan korku oyunu.

**Hikâye:** On dokuz yıl önce altı çocuk meydanda saklambaç oynuyordu, ebe Deniz'di. Deniz otuz üçe kadar saydığı an, saat 03.33'te ışıklar söndü. Herkes evine kaçtı, Deniz bir daha bulunamadı. O çocuklar büyüdü; şimdi her gece aynı düşe uyanıyorlar ve düş her seferinde akıllarından bir parça alıyor. Aklını yitirenler sokaktaki uyurgezerler. Düştekiler Deniz'in eşyalarını toplar, jeneratörlerle ışıkları geri getirir ve açılan alt geçitte onu bulur. Biriniz Karabasan olur ve buna engel olmaya çalışır.

- **2-6 kişi**, oda kodu ya da davet linkiyle. Tek başına da denenebilir; Karabasan'ı bilgisayar oynar.
- **Gece ayarları** odada seçilir: Deniz'in 5, 10 ya da 15 eşyası, Karabasan'ın gücü, ayrıca saklanma, jeneratör, yaralanma ve eşyalar tek tek açılıp kapanır.
- Şehir her gece yeniden üretilir, oyuncu ve parça sayısıyla büyür. Odayı kuran yalnız bir sayı (tohum) yollar, herkes aynı sokakları kendi ekranında kurar.
- Sunucu yoktur: tarayıcılar WebRTC ile odayı kurana bağlanır, tanışmayı PeerJS'in ortak sunucusu sağlar. Odayı kuran ayrılırsa oda kapanır. Oyuncuların IP adresleri teknik olarak birbirine görünür; tanıdıklarınla oyna.

| | Düştekiler | Karabasan |
|---|---|---|
| WASD | yürü | yürü |
| Shift / Space | koş / zıpla, saklanırken nefesini tut | |
| Sol tık | elindekini kullan | vur: dört metreden atılır, beklemeden; her vuruş canın üçte birini alır |
| Sağ tık / C | | lanet: önündeki 18 metredekileri üç buçuk saniye yavaşlatır, koşturmaz |
| F | fener: Karabasan'a 14 metreden yakınken tutarsan hızı yarıya iner, ama pil 3,5 kat hızlı biter (Gece gücünde ve süzülürken işlemez) | dinle: yakındakilerin siluetini duvarların ardından gösterir, kıpırdayanlar daha belirgin |
| 1 2 3 | yuvadaki eşyayı seç | |
| X | elindekini yere bırak (telefonda yuvaya basılı tut) | |
| Q | sıradaki dolu yuvaya geç | süzül: duvarlardan geçer, baktığın yöne uçar; yukarı bakınca yükselir, aşağı bakınca alçalır |
| E | basılı tut: eşya al, yara sar, arkadaşı kafesten kurtar; dokun: elektrik panosuna ya da konteynere saklan, çık; jeneratörü çalıştır, ibre yeşildeyken bas | basılı tut: saklandıkları panoyu ara; jeneratörde kabloları kopar; dokun: tuzağı önüne dokuz metreye kadar fırlat |
| R | | öfke: on iki saniye boyunca koşandan hızlı |
| G | | gece: beş saniye düştekiler için zifiri karanlık; Karabasan herkesin yerini, saklananların bile, siluetinden ve haritadan görür, yakaladığını kavrar |
| Space (kavranınca) | art arda bas, kurtul | |

**Eşyalar:** ekranın altında üç yuva var, her eşya kendi çizimiyle görünür ve aldığın yuvada kalır. 1, 2, 3 ile yuvayı seçersin, Q sıradaki dolu yuvaya geçer; telefonda yuvaya dokunmak yeter. Fişek sersemletir, tuz on saniyelik güvenli çember çizer, sargı yarayı kapatır, pil feneri doldurur, ilaç Karabasan'ın yerini dört saniye gösterir, enerji içeceği altı saniye hız verir, papatya çayı ve düş iksiri aklını toparlar.
**Kavranma:** Karabasan gece gücü sırasında birini kavrarsa ikisi de Space'e (telefonda ekrana) art arda basar: on ikiye önce varan kazanır. Süre dolarsa iki insandan önde olan kazanır; taraflardan biri yapay zekâysa o kaybeder. Yakalanan, kara bir dumanla kafese sürüklenir. Bir arkadaşın fişeği de Karabasan'ı sersemletip kurbanı bırakır.
**Jeneratör:** mahalle büyüdükçe sayısı artar (küçükte 3, ortada 4, büyükte 5) ve çıkışın açılması için **hepsinin aynı anda çalışıyor olması** gerekir. Yanında E'ye basınca gösterge açılır; kamera serbest kalır, etrafına bakabilirsin. İbre yeşil alandayken E, sol tık ya da Space (telefonda dokunuş) ile üç aşama geçilir: yakıt, marş, şebeke. Iskalamak gürültü çıkarır ve bir aşama düşürür. Yürürsen bırakırsın, aşama kalır. Çalışan jeneratör çevredeki lambaları yakar. Karabasan ışıkta yavaşlar ama gürültüyü duyar; yanında E'yi basılı tutarsa jeneratörü bozar, aşamalar sıfırlanır. Karabasan Gece'yi açınca lambalar sekiz saniye söner.
**Can:** Karabasan'ın her vuruşu 34 alır, bitince yakalanırsın. Sargı ya da yanında duran bir arkadaş doldurur.
**Akıl sağlığı:** candan ayrıdır. Ekrana fırlayan her yüz 20, uyurgezere çarpmak 12, yakalanmak 15 götürür. 50'nin altında olmayan şeyler görür ve duyarsın (sahte Karabasan, duvarlarda kanlı yazılar, gülüşler), müzik değişir. 25'in altında ekran dalgalanır, sahte Karabasan üstüne koşar, arada kriz gelir: çığlığını Karabasan duyar. Papatya çayı 35, düş iksiri 80 geri verir; jeneratör ışığı ancak 60'a kadar toparlar. Giden aklın dörtte biri, 50'nin altında yarısı candan da gider (en az 10 kalır). Akıl sıfırlanınca koşamazsın ve canın saniyede 1 erir; can da biterse Karabasan seni alır. Kafesten çıkınca aklın en az 30 olur; içecekler canı da biraz doldurur.
**Ani yüzler:** rastgele değil; köşe dönünce, birden arkana bakınca ya da saklandığın yerden çıkınca gelebilir. Karabasan yakındayken çıkmaz.

| Karakter | Özelliği |
|---|---|
| Elektrikçi Selim | jeneratörde yeşil alanı geniş, ıskalaması sessiz |
| Bekçi Rıza | feneri iki kat dayanır, iki fişekle başlar |
| Çilingir Yakup | kafesi iki kat hızlı açar, kafeste daha uzun dayanır |
| Postacı Kemal | koşarken daha az yorulur |
| Hemşire Nermin | iki kat hızlı sarar, sargıyla başlar |
| Falcı Suna | Karabasan 38 metreye girince yönünü haritada görür, uyurgezerler aklını almaz |

**Saklanma yerleri:** elektrik panoları ve çöp konteynerleri kaldırımda durur ve karanlıkta çok hafif seçilir.
**Yaralanma:** ilk darbe yaralar, yavaşlatır ve kan izi bıraktırır; ikincisi kafese götürür. Arkadaşın yanında dört saniye durursa iyileşirsin.

**Mahalle:** terk edilmiş bir yer: kırık ve tahta çakılmış pencereler, örtülü arabalar, bırakılmış bavullar, kuru ağaçlar. Her gecede bir **çocuk parkı** vardır (salıncağın biri kendi kendine sallanır), çoğunda **çökmüş bina** ve **mezarlık** da çıkar.

## Geliştirme

`src/` içindeki parçaları düzenle, `./dene.sh` ile derle ve söz dizimini denetle. Çıktı `index.html` ve yanındaki `ses/` klasörüdür. Müzik ve gerçek ses kayıtlarının hepsi CC0 ya da kamu malıdır; kaynakları `ses/KAYNAK.md` içinde. `sesler.html` (yerel, depoda yok) tüm sesleri dinlemek için.

`varlik/` gerçekçi gövdeleri, fotoğraf yüzeyleri ve eşyaları tutar (yaklaşık 8 MB). Oyun açıldıktan sonra arkadan iner; inmezse kodla çizilen gövdeler ve dokular kalır, çarpışmalar iki durumda da aynıdır. Kaynaklar ve lisanslar: `varlik/KAYNAK.md`. `arac/` ham modelleri bu dosyalara çevirir. `varlik/` değişince `3-durum.js` içindeki `VARLIK_S` bir artırılır.

`1-parcalar` yapı taşları · `2-uretec` şehir üreteci · `8-ev` kurallar (odayı kuranda çalışır) · `9-ag` bağlantı · `9-insan` gerçekçi gövdeler ve hareketleri · `9-esya` hazır eşyalar · `10-oyun` oyuncunun ekranı · `11-dus` yeni mekaniklerin görüntüsü · `12-arayuz` menüler ve girdiler · `13-harita` küçük harita

**Karabasan'ın güçleri:** Gecenin başında 3 saniye bekler. **Tuzak** zift dolu bir çukurdur; düştekiler kenarındaki parmaklardan ve çatlaklardan fark eder, Karabasan kızıl görür. Basanı eller 3 saniye tutar. Süzül 7 (Q'ya yeniden basınca erken iner), Öfke 12, Gece 5 saniye sürer. **Jeneratörü bozmak:** yanında E panoyu açar; üç kablonun her birini basılı tutup gerer, gösterge yeşildeyken bırakır. Fazla çekerse çarpılır. İlk kablo kopunca düştekiler uyarılır. **Kanama:** yara sarılana kadar iki saniyede bir can gider; bitince Karabasan alır.

## Canlandırma ve sahneler

- **Ani yüzler** (`src/9-yuz.js`): Hazır resim değil, oyundaki Karabasan ve uyurgezer modelleri ayrı bir yakın çekim sahnesinde canlanır. Model yüklenemezse eski resimler kullanılır.
- **Duruma göre hareketler** (`src/9-hareket.js`): Karabasan fenerde bir eliyle gözünü örter, fişekte iki eliyle yüzünü tutar. Mahalleli eşya alırken çömelir, jeneratörle uğraşır, tuzakta çırpınır, darbede kollarını siper eder, lanetlenince başını tutar.
- **Işık uyarısı:** Karabasan'ı oynayan fenere yakalanınca ekranda uyarı çıkar ve ışığın geldiği yan parlar.
- **Açılış filmi** (`src/11-hikaye.js`): Oyunun akışını anlatan altı plan, toplam 25 saniye. Space ya da dokunuşla geçilir.
- **Çıkış** (`src/6-tunel.js`): Taş kemerli alt geçit. Koridorun derinliği ve sisteki ışık gölgelendiriciyle çizilir.
