/* TR | ENG language switch.
   The site is written in Turkish. In English mode every visible text node and
   the aria-label / placeholder / alt / title attributes are looked up in the
   dictionary below; a MutationObserver also translates content that the other
   scripts insert later (dialogs, toasts, games). Switching back restores the
   original Turkish text. */
(() => {
  const EN = {
    // Shared / home
    "Ana içeriğe geç": "Skip to main content",
    "Gezinme menüsünü aç": "Open navigation menu",
    "Hızlı menü": "Quick menu",
    "Hikâye Ekle": "Add Story",
    "Menüyü İncele": "View Menu",
    "Menüyü İncele!": "View Menu!",
    "Beklerken Oyna": "Play While You Wait",
    "BALIK RESTORAN": "FISH RESTAURANT",
    "Misafir hikâyeleri": "Guest stories",
    "SAHİLDEN HİKÂYELER": "STORIES FROM THE SHORE",
    "24 saatlik anlar": "24-hour moments",
    "KUŞADASI’NIN": "KUŞADASI’S",
    "Denizden Gelen": "Fresh From",
    "Lezzetleri": "the Sea",
    "GÜNLÜK TAZE. TEZGÂHTAN SICAK.": "FRESH DAILY. HOT FROM THE COUNTER.",
    "Keyfin yerinde,": "Sit back,",
    "balığın hazır.": "your fish is ready.",
    "Ege'nin lezzetlerini keşfet.": "Discover Aegean flavours.",
    "Beklerken şansını bir tur döndür.": "Try your luck while you wait.",
    "Çark Çevir!": "Spin the Wheel!",
    "Bizi Takip Et!": "Follow Us!",
    "Ne Yesem?": "What to Eat?",
    "Ne yesem?": "What should I eat?",
    "Masa keyfi": "Table fun",
    "Beklerken": "Play While",
    "Oyna": "You Wait",
    "Kılçık": "Fishbone",
    "Falı": "Fortune",
    "Değerlendir": "Review",
    "Hikâyeler": "Stories",
    "Hikâyeyi kapat": "Close story",
    "Kapat": "Close",
    "Yiyingari ana sayfa": "Yiyingari home",

    // Stories
    "Örnek hikâye": "Sample story",
    "Tanıtım içeriği": "Promotional content",
    "Yeni hikâye": "New story",
    "24 saat görünür": "Visible for 24 hours",
    "← Önceki": "← Previous",
    "Sonraki →": "Next →",
    "Bugünün en güzel manzarası. Kuşadası!": "Today’s most beautiful view. Kuşadası!",
    "Sahilde balık ekmek molası.": "A fish sandwich break by the sea.",
    "Akşamın en lezzetli durağı.": "The tastiest stop of the evening.",
    "Bol limon, bol keyif.": "Lots of lemon, lots of joy.",
    "Deniz kokusu ve sıcacık balık ekmek.": "Sea breeze and a warm fish sandwich.",
    "Kuşadası’ndan bir an.": "A moment from Kuşadası.",
    "Hikâye paylaşımı için sunucu bağlantısı henüz tamamlanmadı.": "Story sharing isn’t connected to a server yet.",
    "Şimdilik örnek hikâyeleri izleyebilirsin.": "For now, you can watch the sample stories.",
    "Fotoğrafın ve kullanıcı adın bu sunucudaki ziyaretçilere 24 saat görünür.": "Your photo and username are visible to visitors for 24 hours.",
    "Örnek hikâyeler tanıtım amaçlıdır.": "Sample stories are promotional.",
    "Kullanıcı adın": "Your username",
    "Kullanıcı adı": "Username",
    "Örn. ece.denizde": "e.g. ece.denizde",
    "Örn. Ege": "e.g. Ege",
    "Kamerayı aç": "Open camera",
    "Fotoğraf yükle": "Upload photo",
    "Fotoğraf seç": "Choose photo",
    "Kamera görüntüsü": "Camera view",
    "Fotoğrafı çek": "Take photo",
    "Yüklenecek fotoğrafın önizlemesi": "Preview of the photo to upload",
    "Fotoğrafımı ve kullanıcı adımı 24 saat paylaşmayı kabul ediyorum.": "I agree to share my photo and username for 24 hours.",
    "Hikâyeyi paylaş": "Share story",
    "Fotoğraf hazır.": "Photo ready.",
    "Fotoğraf hazır": "Photo ready",
    "Kılçık Falı": "Fishbone Fortune",
    "Balığını bitir, tabaktaki kılçıkların fotoğrafını çek; Ege falcımız kılçıklarına baksın. Tamamen eğlence amaçlıdır.": "Finish your fish and snap a photo of the bones on your plate; our Aegean fortune teller will read them. Just for fun.",
    "Kılçıkların fotoğrafını çek": "Take a photo of the bones",
    "ya da galeriden seç": "or choose from your gallery",
    "Kılçık fotoğrafı": "Fishbone photo",
    "Kılçık önizlemesi": "Fishbone preview",
    "Falıma bak": "Read my fortune",
    "Falcı kılçıklarına bakıyor…": "The fortune teller is reading your bones…",
    "Falcı şu an ulaşılamıyor, birazdan tekrar dene.": "The fortune teller is unavailable, try again shortly.",
    "Bu özellik şu an kullanılamıyor. Garsonumuza söyleyebilirsin, hemen yardımcı olur.": "This feature is unavailable right now. Just tell our waiter, they will help right away.",
    "Sistemde kısa bir aksaklık var, birazdan tekrar dene.": "There is a short hiccup in our system, please try again shortly.",
    "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.": "Couldn't connect. Check your internet and try again.",
    "Sistem geç cevap verdi, birazdan tekrar dene.": "The system responded slowly, please try again shortly.",
    "Hikâyen alındı! Onaylanınca 24 saat yayında olacak.": "Story received! Once approved it will be live for 24 hours.",
    "Kullanıcı adını yazıp paylaşabilirsin.": "Enter your username and share.",
    "Lütfen 15 MB’dan küçük bir fotoğraf seç.": "Please choose a photo smaller than 15 MB.",
    "Fotoğraf açılamadı.": "The photo couldn’t be opened.",
    "Fotoğraf açılamadı": "The photo couldn’t be opened",
    "JPEG, PNG veya WebP seçmeyi deneyin.": "Try JPEG, PNG or WebP.",
    "Hazır olduğunda fotoğrafı çek.": "Take the photo when you’re ready.",
    "Kamera açılamadı.": "The camera couldn’t be opened.",
    "Kamera iznini kontrol et veya fotoğraf yükle.": "Check camera permission or upload a photo.",
    "Kamera hazırlanıyor, tekrar dene.": "Camera is starting, try again.",
    "Kullanıcı adını yaz.": "Enter your username.",
    "Hikâyen yükleniyor…": "Uploading your story…",
    "Hikâyen paylaşıldı!": "Your story was shared!",
    "Hikâyen paylaşıldı": "Your story was shared",
    "Hikâye paylaş": "Share a story",
    "Hikâye 24 saat herkese açık görünür.": "Stories are public for 24 hours.",
    "Hikâyemi herkese açık paylaş": "Share my story publicly",
    "Hikâye kontrol ediliyor…": "Checking story…",
    "Hikâye önizlemesi": "Story preview",
    "Paylaş": "Share",

    // Products
    "Sardalya Ekmek": "Sardine Sandwich",
    "Hamsi Ekmek": "Anchovy Sandwich",
    "Mezgit Ekmek": "Whiting Sandwich",
    "Kalamar Ekmek": "Calamari Sandwich",
    "Midye Ekmek": "Mussel Sandwich",
    "Sardalya Porsiyon": "Sardine Plate",
    "Hamsi Porsiyon": "Anchovy Plate",
    "Mezgit Porsiyon": "Whiting Plate",
    "Kalamar Porsiyon": "Calamari Plate",
    "Midye Porsiyon": "Mussel Plate",
    "Çipura": "Sea Bream",
    "Levrek": "Sea Bass",
    "Salata": "Salad",
    "Sardalya": "Sardine",
    "Hamsi": "Anchovy",
    "Mezgit": "Whiting",
    "Kalamar": "Calamari",
    "Midye": "Mussel",
    "Izgara sardalya, taze soğan, yeşillik, limon": "Grilled sardines, spring onion, greens, lemon",
    "Tava hamsi, yeşillik, taze soğan, limon": "Fried anchovies, greens, spring onion, lemon",
    "Çıtır mezgit fileto, yeşillik, limon": "Crispy whiting fillet, greens, lemon",
    "Kalamar tava, tarator sos, yeşillik": "Fried calamari, tarator sauce, greens",
    "Midye tava, tarator sos, sıcak ekmek": "Fried mussels, tarator sauce, warm bread",
    "Tabakta ızgara sardalya, soğan, roka, limon": "Grilled sardines on a plate, onion, rocket, lemon",
    "Tabakta tava hamsi, roka, soğan, limon": "Fried anchovies on a plate, rocket, onion, lemon",
    "Tabakta mezgit tava, roka, kırmızı soğan, limon": "Fried whiting on a plate, rocket, red onion, lemon",
    "Tabakta kalamar tava, tarator sos, roka, limon": "Fried calamari on a plate, tarator sauce, rocket, lemon",
    "Tabakta midye tava, tarator sos, yeşillik, limon": "Fried mussels on a plate, tarator sauce, greens, lemon",
    "Izgara bütün çipura, yeşillik, limon": "Whole grilled sea bream, greens, lemon",
    "Izgara bütün levrek, yeşillik, limon": "Whole grilled sea bass, greens, lemon",
    "Mevsim yeşillikleri, domates, soğan, zeytinyağı ve limon": "Seasonal greens, tomato, onion, olive oil and lemon",
    "Çok satan": "Best seller",
    "Tükendi": "Sold out",
    "Balık": "Fish",
    "Yumuşakça": "Molluscs",
    "Ekmek arası": "Sandwiches",
    "Porsiyonlar": "Plates",
    "Izgara balıklar": "Grilled fish",
    "Tezgâh seçkisi": "Counter picks",
    "Tümü": "All",

    // Product detail
    "+ Masa listesine ekle": "+ Add to table list",
    "İçerik, alerjen ve eşlikçi önerisi": "Ingredients, allergens and pairing",
    "İçerik": "Ingredients",
    "Alerjen bilgisi": "Allergen info",
    "Besin değerleri": "Nutrition",
    "Porsiyon ağırlığı ve besin değeri detayları için ekibimize danışabilirsin.": "Ask our team for portion weight and nutrition details.",
    "Temsili ürün görseli": "Illustrative product image",
    "Sos, garnitür ve ekmek türü için ekibe danışın.": "Ask our team about sauce, garnish and bread type.",
    "Garnitür, sos ve hazırlama biçimi için ekibe danışın.": "Ask our team about garnish, sauce and preparation.",
    "Ekmek (glüten içerebilir)": "Bread (may contain gluten)",
    "Tam alerjen bilgisi için ekibe danışın.": "Ask our team for full allergen information.",
    "Örnek besin değerleri (1 porsiyon)": "Sample nutrition values (1 serving)",
    "Karbonhidrat": "Carbs",
    "Yağ": "Fat",
    "Örnek verilerdir; ölçülmüş veya doğrulanmış besin değerleri değildir.": "Sample data; not measured or verified nutrition values.",
    "Yanına çok yakışır": "Goes great with",
    "+ Ekle": "+ Add",
    "Detay": "Details",
    "Paylaşım mesajı kopyalandı": "Share message copied",

    // Table list
    "Masa listem": "My table list",
    "Masa listem →": "My table list →",
    "Masa listemi aç": "Open my table list",
    "Masa listen henüz boş.": "Your table list is empty.",
    "Menüdeki": "Tap the",
    "düğmelerine dokunarak sipariş listeni oluşturabilir ve toplam tutarı görebilirsin.": "buttons on the menu to build your order list and see the total.",
    "Menüye git": "Go to menu",
    "Seçimlerini hazırlayıp kasada veya ekibe gösterebilirsin.": "Prepare your picks and show them at the till or to our team.",
    "Masa tercihleri": "Table preferences",
    "Soğansız": "No onion",
    "Bol limon": "Extra lemon",
    "Acı sos": "Hot sauce",
    "Ekstra yeşillik": "Extra greens",
    "Tahmini toplam": "Estimated total",
    "Kişi başı böl": "Split per person",
    "Tek hesap": "Single bill",
    "Listeyi kopyala": "Copy list",
    "Listeyi temizle": "Clear list",
    "Sipariş ve ödeme işletmede yapılır.": "Orders and payment are made at the restaurant.",
    "Masa listesi temizlendi": "Table list cleared",
    "Sipariş listesi kopyalandı": "Order list copied",
    "Ekranı doğrudan ekibe gösterebilirsin": "You can show this screen to our team",

    // Old combo suggestions (menu page)
    "Çıtır ve hızlı": "Crispy and quick",
    "Klasik sahil ikilisi": "Classic seaside duo",
    "Sıcacık Sardalya Ekmek ve yanında mevsim salatası.": "A warm Sardine Sandwich with a seasonal salad.",
    "Sokak lezzeti": "Street food",
    "Çıtır deniz keyfi": "Crispy sea treat",
    "Kalamar Ekmek ve Midye Ekmek ile doyurucu sokak ikilisi.": "A filling street duo: Calamari Sandwich and Mussel Sandwich.",
    "Izgara ziyafet": "Grill feast",
    "Akşam masası ziyafeti": "Evening table feast",
    "Izgara bütün Çipura ve bol yeşillikli salata.": "Whole grilled Sea Bream and a fresh green salad.",
    "Paylaşmalık": "To share",
    "Paylaşmalık masa": "Sharing table",
    "Sardalya Porsiyon, Kalamar Porsiyon ve Salata (2-3 kişilik).": "Sardine Plate, Calamari Plate and Salad (for 2-3 people).",
    "Kombo toplamı": "Combo total",
    "Komboyu listeye ekle": "Add combo to list",

    // Quiz
    "Kaç kişisiniz?": "How many of you are there?",
    "Masadaki kişi sayısını seç.": "Choose the number of people at the table.",
    "Ne kadar açsınız?": "How hungry are you?",
    "Porsiyonları buna göre ayarlayalım.": "We’ll size the portions to match.",
    "Biraz acıktık": "A little hungry",
    "Hafif bir şey olsun": "Something light",
    "Normal açız": "Normal hungry",
    "Güzelce doyalım": "A proper meal",
    "Kurt gibi açız": "Starving!",
    "Masa dolsun!": "Fill the table!",
    "Nasıl yemek istersiniz?": "How would you like to eat?",
    "Canınızın çektiği servis şeklini seç.": "Pick the style you’re craving.",
    "Hızlı ve pratik": "Quick and easy",
    "Tabakta porsiyon": "Plate",
    "Paylaşmalık tava": "Fried, for sharing",
    "Izgara balık": "Grilled fish",
    "Bütün çipura, levrek": "Whole sea bream, sea bass",
    "Fark etmez": "Doesn’t matter",
    "Siz seçin": "You choose",
    "Ne canınızı çekiyor?": "What are you craving?",
    "Son soru!": "Last question!",
    "Sardalya, hamsi, mezgit": "Sardine, anchovy, whiting",
    "Kalamar & midye": "Calamari & mussels",
    "Deniz ürünleri": "Seafood",
    "Hepsi olur": "Anything goes",
    "Karışık olsun": "Mix it up",
    "← Geri": "← Back",
    "Size önerimiz": "Our suggestion",
    "Izgarada kalamar ve midye yok; onun yerine tava porsiyon önerdik.": "We don’t grill calamari or mussels, so we suggested fried plates instead.",
    "Masa listesine ekle": "Add to table list",
    "Başka öner": "Suggest another",
    "Baştan başla": "Start over",
    "Öneri masa listene eklendi": "Suggestion added to your table list",
    "Menüde görebilirsin": "You can see it on the menu",

    // Wheel
    "Ürün çarkını çevir, günün lezzetini keşfet.": "Spin the wheel and discover today’s flavour.",
    "Bu tarayıcıda 24 saatte bir çevirebilirsin.": "You can spin once every 24 hours on this browser.",
    "Çarkı çevir": "Spin the wheel",
    "Çark dönüyor…": "Spinning…",
    "Bugünkü hakkını kullandın": "You’ve used today’s spin",
    "Çark Çevir": "Spin the Wheel",
    "Çarkı Çevir!": "Spin the Wheel!",
    "Balık Çeşitleri": "Fish Varieties",
    "Tebrikler!": "Congratulations!",

    // Games
    "Bir oyun seç, siparişin hazırlanırken keyfine bak.": "Pick a game and have fun while your order is prepared.",
    "Balıkçı Hasan": "Hasan the Fisherman",
    "Oltanı bırak, balığı yakala.": "Drop your line, catch the fish.",
    "Her balık +1 puan!": "Every fish is +1 point!",
    "Oyna →": "Play →",
    "Deniz Eşleştirme": "Sea Match",
    "Kartları aç, denizin": "Flip the cards and find",
    "eşlerini bul.": "the sea pairs.",
    "Beklerken oyna": "Play while you wait",
    "Balık tutma": "Fishing",
    "Deniz eşleştirme": "Sea match",
    "4 çifti bul": "Find 4 pairs",
    "Tekrar oyna": "Play again",
    "Oltayı çek": "Pull the line",
    "Yakaladın": "Caught it",
    "Balık kaçtı, tekrar dene": "The fish got away, try again",
    "Yengeç": "Crab",
    "Ahtapot": "Octopus",
    "Karides": "Shrimp",
    "Balıkçı Hasan tam ekran oyunu": "Hasan the Fisherman full-screen game",
    "Hasan’ın teknesi ve Kuşadası açıklarındaki su altı manzarası": "Hasan’s boat and the underwater view off Kuşadası",
    "Oltayı bırakmak için dokun veya boşluk tuşuna bas": "Tap or press space to drop the line",
    "Puan": "Score",
    "Kalan süre": "Time left",
    "Oyunu duraklat": "Pause game",
    "Oyundan çık": "Exit game",
    "Ekrana dokun, oltanı bırak!": "Tap the screen, drop your line!",
    "Oyunlardan çık": "Exit games",
    "Kısa bir mola": "Short break",
    "Hazır olduğunda devam et.": "Continue when you’re ready.",
    "Devam et": "Continue",
    "Rastgele, Hasan!": "Good catch, Hasan!",
    "Olta iniyor…": "Line going down…",
    "Balık oltada!": "Fish on the hook!",
    "Yeniden dokun.": "Tap again.",
    "Balık kaçtı.": "The fish got away.",
    "Yeniden dene!": "Try again!",
    "45 saniyede kaç balık yakalayabilirsin?": "How many fish can you catch in 45 seconds?",
    "Ekrana dokun, oltanı bırak.": "Tap the screen to drop your line.",
    "Her yakaladığın balık 1 puan.": "Every fish you catch is 1 point.",
    "Haydi başlayalım!": "Let’s go!",

    // Fortune
    "Kılçık falı": "Fishbone fortune",
    "Fotoğraftaki kılçık şekillerinden eğlence amaçlı yorum çıkarır.": "Gives a just-for-fun reading from the fishbone shapes in your photo.",
    "Fotoğraf yorum için OpenAI’a gönderilir.": "The photo is sent to OpenAI for the reading.",
    "Kılçık fotoğrafı": "Fishbone photo",
    "Kılçık önizlemesi": "Fishbone preview",
    "Falımı aç": "Read my fortune",
    "Kılçık şekilleri inceleniyor…": "Reading the fishbones…",
    "Yorum alınamadı.": "No reading was returned.",
    "Bu özellik için sunucu bağlantısı henüz tamamlanmadı.": "The server connection for this feature isn’t ready yet.",
    "Bu özellik için siteyi sunucu adresinden açmalısın.": "Open the site from its server address to use this feature.",
    "Sunucuya bağlanılamadı.": "Couldn’t reach the server.",
    "Sunucu yanıt süresi doldu.": "The server timed out.",
    "En fazla 15 MB boyutunda bir fotoğraf seçin.": "Choose a photo of at most 15 MB.",

    // Policies
    "Veri sorumlusu": "Data controller",
    "Bu uygulama reklam veya analitik çerezi yerleştirmez.": "This app sets no advertising or analytics cookies.",
    "Çark hakkı, masa listesi ve mini oyun skorları yalnızca tarayıcında saklanır.": "Wheel spins, table list and game scores are stored only in your browser.",
    "Menüde yer alan fiyatlar bilgilendirme amaçlıdır; sipariş ve ödeme işletmede gerçekleşir.": "Menu prices are for information; orders and payment happen at the restaurant.",
    "Ödül çarkı 24 saatte bir çevrilebilir.": "The prize wheel can be spun once every 24 hours.",
    "Her gün 11:00 – 23:00": "Every day 11:00 – 23:00",

    // Menu page
    "Menü": "Menu",
    "Ana gezinme": "Main navigation",
    "Ana sayfa": "Home",
    "Sardalya, kalamar, levrek ara…": "Search sardine, calamari, sea bass…",
    "Menüde ürün ara": "Search the menu",
    "Sıralama": "Sort",
    "Sırala: Varsayılan": "Sort: Default",
    "Fiyat: En uygun": "Price: Lowest first",
    "Fiyat: Yüksekten düşüğe": "Price: Highest first",
    "Menü kategorileri": "Menu categories",
    "Aramana uygun ürün bulunamadı.": "No items match your search.",
    "Tüm menüyü göster": "Show full menu",
    "Fiyatlar Türk lirasıdır.": "Prices are in Turkish lira.",
    "Ürün görselleri temsilidir.": "Product images are illustrative.",
    "Ana sayfaya dön": "Back to home"
  };

  const t = s => tr(s);
  const PATTERNS = [
    [/^(\d+\+?) kişi$/, m => m[1] === "1" ? "1 person" : m[1] + " people"],
    [/^(\d+) × (.+)$/, m => `${m[1]} × ${t(m[2])}`],
    [/^(.+) \((\d+)\)$/, m => `${t(m[1])} (${m[2]})`],
    [/^(\d+) lezzet$/, m => m[1] + (m[1] === "1" ? " dish" : " dishes")],
    [/^(\d+) çeşit$/, m => m[1] + (m[1] === "1" ? " item" : " items")],
    [/^(\d+) ürün$/, m => m[1] + (m[1] === "1" ? " item" : " items")],
    [/^Listede: (\d+) adet \(\+1 ekle\)$/, m => `In list: ${m[1]} (+1 add)`],
    [/^Kişi başı (.+)$/, m => `Per person ${m[1]}`],
    [/^Puan: (\d+)$/, m => `Score: ${m[1]}`],
    [/^Puanın: (\d+)\.$/, m => `Your score: ${m[1]}.`],
    [/^Rekor: (\d+)$/, m => `Best: ${m[1]}`],
    [/^Rekorun: (\d+)\.$/, m => `Your best: ${m[1]}.`],
    [/^(\d+) balık yakaladın!$/, m => `You caught ${m[1]} fish!`],
    [/^\+1 puan!$/, () => "+1 point!"],
    [/^Hamle: (\d+)$/, m => `Moves: ${m[1]}`],
    [/^En iyi: (\d+) hamle$/, m => `Best: ${m[1]} moves`],
    [/^Tüm çiftleri (\d+) hamlede buldun$/, m => `You found all pairs in ${m[1]} moves`],
    [/^(\d+) \/ 4 çift bulundu$/, m => `${m[1]} / 4 pairs found`],
    [/^Kapalı kart (\d+)$/, m => `Hidden card ${m[1]}`],
    [/^(\d+) yıldız$/, m => `${m[1]} stars`],
    [/^Sonucun: (.+) \((\d+) sa (\d+) dk sonra tekrar çevirebilirsin\)$/, m => `Your result: ${t(m[1])} (spin again in ${m[2]} h ${m[3]} min)`],
    [/^Bugünün lezzeti: (.+)$/, m => `Today’s flavour: ${t(m[1])}`],
    [/^(.+) masa listene eklendi$/, m => `${t(m[1])} added to your table list`],
    [/^(.+) listene eklendi$/, m => `${t(m[1])} added to your list`],
    [/^(.+) hikâyesini aç$/, m => `Open ${m[1]}’s story`],
    [/^(.+) tarafından paylaşılan fotoğraf$/, m => `Photo shared by ${m[1]}`],
    [/^(.+) detaylarını gör$/, m => `See ${t(m[1])} details`],
    [/^(.+) afişini aç$/, m => `Open ${t(m[1])} poster`],
    [/^(.+) azalt$/, m => `Decrease ${t(m[1])}`],
    [/^(.+) artır$/, m => `Increase ${t(m[1])}`],
    [/^(.+) adedi$/, m => `${t(m[1])} quantity`],
    [/^(.+) ekle$/, m => `Add ${t(m[1])}`],
    [/^(\d+)\. (.+)$/, m => `${m[1]}. ${t(m[2])}`]
  ];

  function tr(s) {
    if (!s) return s;
    if (EN[s] !== undefined) return EN[s];
    for (const [re, fn] of PATTERNS) { const m = s.match(re); if (m) return fn(m); }
    const punct = s.match(/^(.*?)([.!?…:]+)$/);
    if (punct && EN[punct[1]] !== undefined) return EN[punct[1]] + punct[2];
    for (const sep of [" · ", " — "]) {
      if (!s.includes(sep)) continue;
      const parts = s.split(sep), out = parts.map(tr);
      if (out.some((o, i) => o !== parts[i])) return out.join(sep);
    }
    const sentences = s.split(/(?<=[.!?])\s+/);
    if (sentences.length > 1) {
      const out = sentences.map(tr);
      if (out.some((o, i) => o !== sentences[i])) return out.join(" ");
    }
    return s;
  }

  const KEY = "yiyingari.lang";
  let lang = "tr";
  try { lang = localStorage.getItem(KEY) === "en" ? "en" : "tr"; } catch {}

  const LETTERS = /[A-Za-zÇĞİÖŞÜçğıöşüâÂ]/;
  const ATTRS = ["aria-label", "placeholder", "alt", "title"];
  const textState = new WeakMap();
  const attrState = new WeakMap();

  function convert(src) {
    if (lang !== "en") return src;
    const core = src.trim();
    if (!core || !LETTERS.test(core)) return src;
    const out = tr(core);
    return out === core ? src : src.replace(core, () => out);
  }
  function doText(node) {
    const parent = node.parentNode;
    if (!parent || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(parent.nodeName)) return;
    const value = node.nodeValue;
    let rec = textState.get(node);
    if (!rec || value !== rec.out) { rec = { src: value, out: value }; textState.set(node, rec); }
    rec.out = convert(rec.src);
    if (node.nodeValue !== rec.out) node.nodeValue = rec.out;
  }
  function doAttr(el, name) {
    if (el.closest?.("[data-lang-toggle]")) return;
    const value = el.getAttribute(name);
    let map = attrState.get(el);
    if (!map) { map = {}; attrState.set(el, map); }
    if (value === null) { delete map[name]; return; }
    let rec = map[name];
    if (!rec || value !== rec.out) { rec = { src: value, out: value }; map[name] = rec; }
    rec.out = convert(rec.src);
    if (value !== rec.out) el.setAttribute(name, rec.out);
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    const visit = el => ATTRS.forEach(a => el.hasAttribute(a) && doAttr(el, a));
    visit(root);
    const it = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = it.nextNode(); n; n = it.nextNode()) n.nodeType === 3 ? doText(n) : visit(n);
  }

  function syncToggles() {
    document.querySelectorAll("[data-lang-toggle]").forEach(b => {
      b.setAttribute("aria-label", lang === "en" ? "Language: English. Switch to Turkish" : "Dil: Türkçe. İngilizceye geç");
      b.dataset.active = lang;
    });
  }
  function apply() {
    document.documentElement.lang = lang;
    walk(document.documentElement);
    syncToggles();
  }
  function setLang(next) {
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch {}
    apply();
  }

  new MutationObserver(records => {
    for (const r of records) {
      if (r.type === "characterData") doText(r.target);
      else if (r.type === "attributes") doAttr(r.target, r.attributeName);
      else r.addedNodes.forEach(walk);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  document.addEventListener("click", e => {
    if (e.target.closest("[data-lang-toggle]")) setLang(lang === "en" ? "tr" : "en");
  });

  window.YiyingariLang = { get: () => lang, set: setLang, t: s => (lang === "en" ? tr(s) : s) };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  apply();
})();
