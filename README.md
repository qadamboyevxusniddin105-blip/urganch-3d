# Urganch: ochiq dunyo

Urganch markazining (2,8 × 2,8 km) unga g'arbdan tutash mahallaning (UrDU, Darital, Dehqon bozori) va janubdagi Yangiariq ko'chasining (Osiyo xalqaro universiteti) brauzerda ishlaydigan 3D prototipi. Three.js, o'yin bitta `oyin.html` faylda. Kodi `src/` papkasida mavzular bo'yicha ajratilgan.

## Ishga tushirish

`oyin.html` faylini brauzerda oching. Three.js va shriftlar CDN'dan yuklanadi, shuning uchun internet kerak. O'yin kompyuterda klaviatura va sichqoncha bilan, telefon va planshetda barmoq bilan boshqariladi.

| Tugma | Vazifasi |
|---|---|
| W A S D | yurish / haydash |
| Shift | tez yugurish (bosib turiladi) |
| Sichqoncha | kamera |
| Probel | sakrash; mashinada qo'l tormozi (drift) |
| C | yerga o'tirish / turish |
| F | mashinaga o'tirish / tushish; ko'chadagi mashina yonida bosilsa, haydovchini tushirib, mashinani oladi |
| Q yoki sichqoncha chap tugmasi | urish: ketma-ket bosilsa chap qo'l, o'ng qo'l, tepki |
| E | mashina signali |
| T | mashinada: taksi ishini boshlash / tugatish. Buyurtma kelsa, Y — qabul qilish, N — rad etish |
| M | katta xarita, yo'l ko'rsatkich |
| G | grafika rejimi: Yengil / Tez / O'rtacha / Chiroyli |
| Esc | menyu, o'yin to'xtab turadi |
| O | ovozni o'chirish / yoqish |
| H | yordamni yashirish |

### Telefonda

| Joy | Vazifasi |
|---|---|
| Ekranning chapi | joystik: yurish, chetigacha sursangiz yugurish |
| < > | mashinada chiqadi: chapga va o'ngga burish, barmoqni ko'tarmay biridan ikkinchisiga o'tsa bo'ladi |
| Yugurish, Sakrash, O'tirish | piyoda yurganda chiqadi, Yugurish bosilsa yoqilib turadi |
| Ekranning o'ngi | kamerani burish |
| Gaz, Tormoz, Drift | mashinada chiqadi, Tormoz to'xtagach orqaga yuradi |
| Signal | mashinada chiqadi, bosib turilsa chalinadi |
| Taksi | mashinada chiqadi: taksi ishini boshlash / tugatish; buyurtma kartasidagi tugmalar bilan qabul yoki rad qilinadi |
| BYDga (Damasga) o'tirish / Tushish | mashina yonida chiqadi |
| Cobaltni (Nexiani, Avtobusni…) olish | ko'chadagi mashina yonida chiqadi: haydovchini tushirib, o'zingiz o'tirasiz |
| Urish | piyoda yurganda chiqadi, ketma-ket bosilsa kombo |
| Kichik xarita | bosilsa, katta xarita va yo'l ko'rsatkich |
| ☰ (o'ng yuqorida) | menyu, o'yin to'xtab turadi |

Android'da menyuga birinchi teginishdayoq to'liq ekran ochiladi va o'yin yonboshlatiladi: brauzer buni teginishsiz qilishga ruxsat bermaydi. O'yin ichidagi to'liq ekran tugmasi bilan chiqilsa, menyu uni qaytarmaydi. iPhone'da brauzer to'liq ekranni ochmaydi, telefonni o'zingiz yonboshlating.

Brauzer paneli umuman ko'rinmasligi uchun: Chrome menyusi (⋮) → «Bosh ekranga qo'shish». Shunda o'yin ilova bo'lib, darrov to'liq ekranda ochiladi (`ilova/` papkasi: nomi, belgisi, sozlamasi).

## Kodni o'zgartirish

`oyin.html` va `index.html` qo'lda tahrirlanmaydi, ular `src/` dan yig'iladi. O'yin `oyin.html` da; `index.html` — uni darrov ochadigan 3 KB li kirish sahifasi, chunki Telegram 9 MB li sahifani o'qimaydi va havola rasmsiz chiqadi. Node.js 20 yoki yangirog'i kerak, `npm install` kerak emas:

```
node yig.mjs            # yig'ish
node yig.mjs --kuzat    # src/ o'zgarsa, o'zi qayta yig'adi
node yig.mjs --tekshir  # ikkala fayl src/ ga mosligini tekshirish
```

Kodda sintaksis xatosi bo'lsa, skript fayl nomi va qatorini aytadi, eski `oyin.html` esa joyida qoladi. Sayt yangilanishi uchun `src/` dagi o'zgarish bilan birga yangi `oyin.html` va `index.html` ham push qilinadi.

| Fayl | Ichida nima bor |
|---|---|
| `src/sahifa.html`, `src/uslub.css` | sahifa, tugmalar, menyu va ularning ko'rinishi |
| `src/kirish.html`, `src/ulashish.html` | yengil kirish sahifasi va havola teglari (nom, tavsif, rasm) |
| `src/js/01-sozlamalar.js` | hamma raqamlar: tezlik, kamera, grafika rejimlari, mashinalar, zarbalar |
| `02-yordamchi`, `03-sahna`, `04-toqnashuv` | umumiy funksiyalar, yorug'lik va osmon, to'qnashuv |
| `05-barg-maysa`, `06-nusxalar` | barg va maysa, takroriy jismlarni birdan chizish, fasad shaderi |
| `07-yollar`, `08-binolar`, `09-joylar` | yo'l va svetoforlar, oddiy binolar, taniqli joylar |
| `07a-yolaklar` | trotuar qoplamasi: qizil va kulrang plitka, o'rtasida sariq bo'rtma chiziq |
| `10-boshqaruv` | klaviatura, sichqoncha, telefon tugmalari |
| `11-qahramon-modeli`, `12-qahramon` | qahramon Sardorning modeli va bo'g'imlari (`src/malumot/sardor.bin`); yurish, urish, mashinaga chiqish |
| `14-mashina` | haydash fizikasi |
| `15-markaz` … `20-koprik` | suratga qarab qurilgan joylar: markaz, kanal, maydon, vokzal, Al-Xorazmiy, ko'prik |
| `20b-tibbiyot`, `20c-mahalla` | tibbiyot instituti; g'arbiy mahalladagi peshlavhalar, masjid, bozor rastalari |
| `20d-urdu` | Urganch davlat universiteti: bosh bino, sahni va kirish darvozasi |
| `20e-darital` | Darital savdo markazi va yonidagi EVOS |
| `20f-urdu-yangi` | Urganch davlat universitetining yangi binosi |
| `20g-panjara` | Amir Temur bog'i va UrDU hududini o'ragan panjara |
| `20h-teatr` | Ogahiy nomidagi Xorazm musiqali drama teatri va oldidagi bog' |
| `20i-osiyo` | Osiyo xalqaro universiteti va yonidagi gaz yonilg'i shoxobchasi |
| `20j-prospekt` | Al-Xorazmiy shohko'chasidagi g'isht rang uylar |
| `20k-yogdu` | Yog'du ko'chasi: beton to'siq, maysa va panjara, oq ustunlar, simlar, uylar va reklamalar |
| `20l-sirli-uy` | sirli uy: ochiladigan eshik, to'rt xona, ramkalar, qo'lyozmalar va plastinka |
| `20m-arvoh` | sirli uydagi arvoh: paydo bo'lishi, yo'qolishi va qo'rqinchli ovozlar |
| `21-npc-modellari`, `22-odamlar-va-oqim` | ko'chadagi mashina va odamlarning modeli; harakati, janjali, mashina olish |
| `21a-yengil-mashinalar` | tayyor 3D modelli yengil mashinalar: tayyor 3D modellarni o'qish, bo'yash va davlat raqamlari |
| `21b-piyoda-yollari` | trotuarlar grafi: odam qayerda yuradi va ko'chani qayerdan kesib o'tadi |
| `21e-odamlar` | piyodalarning 9 xil modeli: faylini o'qish, yurish, janjal va mashinada o'tirish shaderi |
| `21d-trolleybus`, `22b-trolleybus` | T1 trolleybusi: modeli va surati; yo'nalishi, simlari, bekatlari, shtangalari |
| `22c-belgilar` | yo'l belgilari, ko'k yo'nalish taxtalari va polosa strelkalari |
| `21c-taksi-bezagi`, `24b-taksi` | taksi yozuvi va tomdagi chiroq; buyurtma, yo'l haqi, reyting va hamyon |
| `23-navigator`, `24-ovoz` | yo'l topish, tovushlar |
| `25-kamera`, `26-ekran`, `27-oyin` | kamera, xarita va spidometr, yuklash va o'yin sikli |
| `src/malumot/`, `src/rasm/` | xarita, ovoz, mashina va qahramon modellari (`.bin`) ma'lumoti; osmon, logotip, menyu rasmlari va shrifti |
| `asboblar/` | og'ir 3D modelni o'yin uchun yengillashtiradigan asbob, har modelning sozlamasi `modellar/` da; qahramonni yasaydigan skriptlar `sardor/` da, piyodalarniki `odamlar/` da. O'yin yig'ilishida kerak emas |
| `ilova/` | telefon ekraniga o'rnatish uchun belgilar; `muqova-2.jpg` — havola Telegramda yuborilganda chiqadigan rasm (teglari `src/ulashish.html` da) |

`src/js/` dagi fayllar raqami bo'yicha ketma-ket ulanib, bitta umumiy modul bo'ladi. Shuning uchun ular orasida `import` va `export` yo'q, tartib esa muhim: yangi fayl qo'shsangiz, raqamini to'g'ri tanlang.

## Menyu

Bosh menyu rasmli: fonda Urganch siluetlari, chapda ro'yxat. Hammasi sahifa ichidagi SVG, alohida rasm yuklanmaydi. O'ng yuqoridagi Telegram belgisi kanalni yangi oynada ochadi, havolasi `src/sahifa.html` dagi `#telegram` da. Bandlar sichqoncha, barmoq yoki strelkalar va Enter bilan tanlanadi, Esc orqaga qaytaradi. Menyu ochiq turganda shahar chizilmaydi, batareya va protsessor bo'sh turadi.

## Grafika rejimlari

To'rtta rejim bor: Yengil, Tez, O'rtacha, Chiroyli. Rejim xotira va videokartaga qarab o'zi tanlanadi: kompyuterda 4 GB RAM bo'lsa "Yengil", Intel UHD yoki AMD Radeon(TM) Graphics bo'lsa "Tez", telefonda "Tez" (xotirasi 2 GB gacha bo'lsa "Yengil"). Uni menyuda yoki G tugmasi bilan almashtirish mumkin, tanlov saqlanadi. Havolaga `?sifat=yengil`, `tez`, `orta` yoki `chiroyli` qo'shsa ham bo'ladi. FPS pasaysa, o'yin tasvir aniqligini o'zi kamaytiradi va keyin qaytaradi. Bu yetmasa, maysa tig'larini, keyin mashina va odamlarni ham kamaytiradi.

Telefonda o'sha rejimlar boshqacha sozlangan (`CITY_CONFIG.phone`): qirralar silliqlanadi (MSAA), aniqlik va ko'rinish masofasi kattaroq. Qirralarni silliqlash, tekstura o'lchami va barglar sahifa ochilganda tanlanadi, shuning uchun rejim almashgach sahifani yangilash kerak bo'lishi mumkin.

Ko'rinishni nima yasaydi:

- Osmon: hajmli bulutlar oldindan hisoblangan rasm (4096×720 WebP, 75 KB). U oynalarda va suvda ham aks etadi.
- Daraxt: yaqindagilariga barg varaqlari qo'shiladi (`fur: [radius, soni]`), uzoqdagilari sodda qoladi.
- Maysa: o't tig'lari shaderda, faqat kamera oldida chiziladi (`grass: [radius, oraliq]`). Bog'da baland, tuproqda siyrak.
- Yer va devor: tekstura takrori ikki xil o'lchamdagi shovqin bilan yashiriladi (`fine`).

AMD kartalarning Windows drayveri (Direct3D) bino fasadlari shaderini yig'ayotganda yiqiladi. Shuning uchun bunday kartada devorlar shadersiz, bitta deraza suratidan chiziladi (`06-nusxalar.js`, `WallSheet`), ko'rinishi deyarli bir xil. Boshqa kartani biror maxsus shader yiqitsa, o'yin uni eslab qoladi va o'zi qayta ochilib, o'sha qurilmada oddiy material ishlatadi.

Videokarta o'yin paytida to'xtab qolsa (WebGL context lost), o'yin yengilroq holatda qayta ochiladi va o'yinchi turgan joyida qoladi. 2 daqiqa ichida ikkinchi marta to'xtasa, Chrome'ning o'zi saytga WebGL'ni vaqtincha yopadi: F5 bosilsa darhol, bosilmasa muddat tugagach o'yin o'zi ochiladi. Xabar ostidagi mayda yozuvda videokarta nomi va u qaysi bosqichda to'xtagani turadi.

Kompyuterda (Windows, Mac, ChromeOS) telefon tugmalari hech qachon chiqmaydi, ekrani sensorli bo'lsa ham.

Rejimlar sozlamasi `src/js/01-sozlamalar.js` da, `CITY_CONFIG.quality` bo'limida.

## Kun va tun

O'yinda soat bor: haqiqiy bir soniyada bir o'yin daqiqasi o'tadi, ya'ni bir sutka 24 daqiqa. Soat kichik xaritaning yonida turadi. Birinchi kirgan odam o'yinni kechki 18:24 dan boshlaydi, keyin soat brauzerda saqlanadi.

- Kompyuterda `V`, telefonda soatni bosish keyingi vaqtga o'tkazadi: tong, kunduz, kech, tun.
- `?soat=21` havolasi o'yinni shu soatda ochadi va vaqtni to'xtatib turadi.

Quyosh yo'li, osmon, tuman va soyadagi yorug'lik `CITY_CONFIG.kun.keys` dagi lahzalar orasida silliq o'zgaradi (`src/js/03b-vaqt.js`). Kechqurun ko'cha chiroqlari birin-ketin yonadi, derazalar yorishadi, mashinalar farasini yoqadi, yarim tunga yaqin ko'cha bo'shaydi, qushlar o'rniga chigirtkalar eshitiladi.

Chiroqlar haqiqiy `Light` emas: 2800 ga yaqin chiroqning har biri hamma shaderni og'irlashtirardi. O'rniga o'yinchi atrofidagi nurlar tepadan qaralgan bitta kichik suratga chiziladi, sirtlar esa o'zi turgan joydagi nurni shu suratdan o'qiydi (`src/js/03c-nur.js`, `lampLight()`). Yangi yonadigan jism qo'shilsa, chiroq boshining joyi, radiusi va kuchi `CITY_CONFIG.kun.heads` ga yoziladi. Yodgorliklarning bezak yorug'i `kun.flood` da.

Suratli binolarda deraza alohida belgilanmagan: suratdagi to'q ko'k shisha o'zi yonadi. Bunday ko'k joy deraza bo'lmasa (yozuv, naqsh), materialga `userData: { pane: false }` yoziladi. Tunda yorqinroq bo'lishi kerak bo'lgan lavhaga `userData: { tun: 2.4 }` (necha barobar) qo'yiladi. Yorug'lik hisobisiz (`MeshBasicMaterial`) jism tunda xiralashishi uchun `dims()` dan o'tkaziladi.

## Xarita va yo'l ko'rsatkich

M tugmasi (telefonda kichik xarita) katta xaritani ochadi, bu paytda o'yin kutib turadi. Xaritani surish, g'ildirak yoki ikki barmoq bilan kattalashtirish mumkin. Joyni bossangiz, belgi qo'yiladi va ko'chalar bo'ylab yo'l chiziladi: mashinada bir tomonlama yo'l va burilishlar hisobga olinadi, piyodada yo'laklardan boradi.

Yo'lda binafsha strelkalar, tepada keyingi burilish va masofa ko'rinadi. Yo'ldan chiqib ketsangiz, marshrut o'zi qayta tuziladi. Belgini yana bossangiz yoki "O'chirish"ni tanlasangiz, u o'chadi. Sozlamalari `CITY_CONFIG.nav` da.

## Harakat

Qahramon yuradi, yuguradi (Shift bilan taxminan 38 km/h), sakraydi (0,95 m) va chordana qurib o'tiradi. Past to'siqning ustiga chiqib turishi mumkin, suvga sakrab tushmaydi. Tezliklar, sakrash kuchi va tortishish `CITY_CONFIG.walker` da.

F bosilganda qahramon eshik oldiga boradi, uni ochib o'tiradi, eshik o'zi yopiladi. Haydovchi tomoni to'silgan bo'lsa, o'ng eshikdan foydalanadi. Eshikka yetguncha F yana bosilsa, bekor bo'ladi. Eshikning oshiq-moshig'i, ochilish burchagi va turish joyi `CITY_CONFIG.vehicles` dagi `door` da.

O'yinchining to'rtta mashinasi bor: qora BYD Song Plus (asosiysi, xorijda Seal U nomi bilan sotiladi), oq Damas, oq Tracker va qora Lixiang L9. Haydovchisi rulda ko'rinadi. Tezligi va boshqaruvi `CITY_CONFIG.traffic.models` dagi `BYD`, `Damas`, `Tracker` va `Lixiang` qatorida (`drive`, `own`), turadigan joyi `CITY_CONFIG.spawn` da.

**Haydash fizikasi.** Mashinani shinalar buradi: old va orqa o'q sirg'anish burchagiga qarab alohida yon kuch beradi. Shundan quyidagilar o'zi kelib chiqadi:

- rul asta buriladi, qo'yib yuborilsa qaytadi, tezlik oshgani sari kamroq buriladi; ichki g'ildirak tashqisidan ko'proq qayriladi;
- tez kirilgan burilishda oldi tashqariga suriladi, gaz qo'yilsa yo'l torayadi, tormoz bosilsa shina kuchining bir qismi tormozga ketadi;
- qo'l tormozi orqa g'ildiraklarni qulflaydi va orqasi suriladi; qo'yib yuborilsa, haydovchi rulni teskariga berib tutib oladi;
- kuzov prujinada: burilishda og'adi, tormozda oldi cho'kadi, to'xtaganda chayqaladi; yon tomondan urilsa, mashina buriladi.

Hamma mashinaga umumiy raqamlar `CITY_CONFIG.tyre` da: `turn` va `back` — rul tezligi, `rear` — orqasining barqarorligi (kamaytirilsa, oson sirg'anadi), `lean` — og'ish. Har mashinaning o'z shinasi — `grip`, orqa yuritmasi — `rwd`. Hisob har kadrda 125 Hz li kichik qadamlarda yuradi, shuning uchun sekin telefonda ham bir xil ishlaydi.

Ko'chalarda haydovchili mashinalar (Nexia, Nexia 3, Cobalt, Gentra, Spark, Onix, Malibu, Matiz, Tico, ahyonda BMW M4 va avtobus), yo'lak va maydonlarda piyodalar yuradi. Ular o'yinchi atrofida yashaydi: uzoqda qolgani ko'rinmaydigan joydan oldinga ko'chadi.

Mashina, avtobus va trolleybus ichidagi haydovchi bilan yo'lovchilar ham ko'chadagi piyodalarning o'zi: shu 9 xil model o'tirgan holatga `folkMaterial(look, 'seat')` shaderida keladi, haydovchining qo'li rulda turadi. Mashinadan tushirilgan odam ichkaridagi ko'rinishini saqlaydi.

| Rejim | Mashina | Piyoda |
|---|---|---|
| Yengil | 105 | 85 |
| Tez | 125 | 105 |
| O'rtacha | 150 | 135 |
| Chiroyli | 195 | 190 |

Bu eng ko'p son, ko'chasi kam joyda mashina ozroq bo'ladi. Mashinalar polosada yuradi, svetoforda to'xtaydi, burilishda yo'l beradi va joyida turgan to'siqni aylanib o'tadi. Piyodalar mashina kelayotganda chetga qochadi.

**Piyodalar qoidasi.** Odamlar faqat trotuar, yo'lak va maydonlarda yuradi. Qarama-qarshi qatnovlar orasidagi ajratgich, aylanma ichi va qatnov qismi ular uchun yopiq. Katta ko'cha faqat svetofordagi zebradan kesib o'tiladi: mashinalarga yashil yonib tursa, odam trotuar chetida ko'chaga qarab kutadi, qizil yonib, o'tib olishga vaqt yetsa, yuradi. Hovli va mahalla ichidagi tor yo'llar svetoforsiz kesiladi. Yo'laklar xaritadan o'zi hisoblanadi (`footGraph()`), zebrasi yo'q svetoforli chorrahaga zebra ham chiziladi. Mashina ustiga kelsa yoki mushtlashish boshlansa, odam qochib yo'lga chiqib ketishi mumkin.

Soni `CITY_CONFIG.quality` ichidagi `npc` da, tezlik, modellar va gavjum joylar `CITY_CONFIG.traffic` da. Yengil mashinalarning hammasi tayyor 3D modellardan (pastda): o'lchami, ranglari va davlat raqami `CITY_CONFIG.traffic.models` da, `weight` qaysi model ko'proq uchrashini belgilaydi. Avtobus ko'rinishi suratdan olingan (kodi `busCar()` va `busPaint()`), peshonasidagi yozuvlar `busSigns` da, soni `Avtobus` modelining `weight` qiymatida.

21 ta katta chorrahada suratdagidek Г shaklli svetofor turadi: ikki chiroq, orasida sekund sanagichi, kameralar va ustunda kesuvchi ko'chaga qaragan yon chiroq. Ro'yxati `CITY_CONFIG.signals` da: `x`, `z` — markaz, `r` — shu doiradagi tugunlar bitta chorraha, `green` — yashil soniyalari (ikkita son — ikki ko'cha navbat bilan, to'rtta son — har tomon alohida). Ustun, zebra va to'xtash chizig'i o'zi joylashadi; ko'rinishi `gantryModel()` da.

## Mashina olish va mushtlashish

**Mashina olish.** Ko'chadagi o'n oltita modelning hammasini (Nexia, Nexia 3, Cobalt, Gentra, Spark, Onix, Malibu, BMW M4, Matiz, Tico, Damas, Tracker, BYD, Lixiang, avtobus, trolleybus) olsa bo'ladi. Yaqin borib F (telefonda «…ni olish») bosilsa, haydovchi to'xtaydi, qahramon eshik oldiga aylanib boradi, uni ochib, haydovchini yoqasidan tortib tushiradi va o'zi o'tiradi. Eshikkacha qayta bosilsa, bekor bo'ladi. Yo'lovchilar narigi eshikdan chiqib qochadi, avtobusdagilar joyida qoladi. Eshik oldi devor yoki boshqa mashina bilan to'silgan bo'lsa, «joy tor» deydi. Har modelning tezlanishi, eng katta tezligi, burilishi, motor ovozi va signali o'ziniki (`CITY_CONFIG` ichidagi model qatorida `drive`). Tashlab ketilgan mashina 75 birlikdan uzoqda va ko'rinmay qolsa, yo'qoladi.

**Mushtlashish.** Zarbalar `CITY_CONFIG.blows` da: davomiyligi, tegadigan lahzasi, masofasi va kuchi. Qahramon eng yaqin odamga o'zi buriladi, raqib tepasidagi belgi yashildan qizilga o'tib boradi. Odamlar chekinadi, yiqiladi, turib qochadi; erkaklarning yarmi qaytarib uradi, bir vaqtda ko'pi bilan uchtasi. Atrofdagilar qochadi. Kichik xarita ostidagi qizil chiziq qahramonning joni: 6 soniya tegilmasa, tiklanadi. Tugasa, «Yiqildingiz» chiqadi va qahramon shu joyda qayta turadi. O'yinda qon va o'lim yo'q, bolalarga zarba tegmaydi.

## Taksi ishi

Avtobus va trolleybusdan boshqa istalgan mashinada T (telefonda «Taksi») bosilsa, liniyaga chiqiladi. Buyurtma kartasida mijozning joyi, manzil, masofalar va narx turadi, o'ylashga 16 soniya beriladi. Qabul qilingach, navigator mijozga olib boradi. Mijoz trotuarda kutadi, 15 metrcha yaqinida to'xtasangiz, o'zi kelib old o'ng eshikdan minadi. Manzilda to'xtasangiz, tushadi va haqini to'laydi.

- **Narx:** (6 000 + 2 200 so'm × km) × tarif. Start ×1 (Damas, Nexia, Matiz, Tico, Spark), Komfort ×1,3 (Cobalt, Gentra, Nexia 3, Onix, Tracker, o'yin boshidagi taksi), Biznes ×1,8 (BYD, Lixiang, Malibu, BMW M4). Ba'zan «Talab yuqori» chiqib, narx yana 1,5 barobar oshadi.
- **Yulduzcha:** 5 tadan boshlanadi, har qattiq zarba bittasini, o'rtachasi yarmini, kechikish 1–2 tasini oladi. 5 yulduz bilan tez yetkazilsa, 20% choychaqa bor.
- **Bekor qilish:** T ikki marta bosiladi. Mijoz mashinada bo'lsa yoki uni 25 soniyadan ko'p tashlab ketsangiz, reytingga 1 yulduz yoziladi.
- **Hamyon** va reyting brauzerda saqlanadi (`localStorage`, `urganch-hamyon`).

Sozlamalari `CITY_CONFIG.taksi` da. Manzillar trotuarlar grafidan olinadi: 29 ta mashhur joy va 2 770 ta oddiy ko'cha nuqtasi (uy raqamlari o'ylab topilgan). Ko'chadagi Cobalt, Nexia va Gentralarning beshdan biri taksi. Bu Yandex kompaniyasining rasmiy o'yini emas.

## T1 trolleybusi: Urganch — Xiva

Yashil 12 metrli Yutong trolleybuslari aeroport tomondan Al-Xorazmiy ko'chasi va tunnel orqali vokzalga keladi, u yerda aylanib, Xonqa ko'chasidan Xiva tomonga ketadi; ikkinchisi teskari yo'ldan qaytadi. Xiva o'yin xaritasida yo'q, shuning uchun trolleybus g'arbda xarita chetidan chiqib ketadi.

- **Bekatlar:** o'nta, oynali ayvon va T1 belgisi bilan. Trolleybus har birida 6–9 soniya turadi. Katta xaritada yashil chiziq va T1 belgilari, mini-xaritada yashil to'rtburchaklar bilan ko'rsatilgan.
- **Simlar:** vokzaldan tunnelgacha va Xonqa ko'chasi bo'ylab 6,8 km, ko'cha chiroqlari ustunlariga osilgan. Shtangalarning uchi simga tegib boradi.
- **Akkumulyator:** tunnelda va shimolda sim yo'q, u yerda shtangalar tushiriladi. O'zingiz haydaganda ham shunday: simdan bir polosadan ortiq uzoqlashsangiz, shtangalar tushadi, sim ostiga qaytsangiz, yana ulanadi.

Yo'nalish tugunlari, bekatlar va trolleybuslar soni `CITY_CONFIG.t1` da. Yo'nalish va mashina turi haqidagi ma'lumot 2026-yil oktabrdagi yangiliklardan olingan, ko'chalar aniq ro'yxati e'lon qilinmagani uchun yo'l xarita bo'yicha tanlangan. Bekatlarning joyi ham taxminiy.

## Yo'l belgilari

Belgilarning joyi qo'lda yozilmagan: `22c-belgilar.js` ularni ko'cha grafidan qoida bilan topadi, shuning uchun yo'l o'zgarsa belgi ham ko'chadi.

- **Piyodalar o'tish joyi** — har zebradan oldin, ikkala yo'nalishda; keng bir tomonlama yo'lda chap chetda ham.
- **Yo'l bering / STOP** — katta ko'chaga svetoforsiz chiqadigan yon ko'chada. **Asosiy yo'l va 60** — katta chorrahadan keyin, o'rtacha ko'chada 40.
- **Bolalar va 40** — universitet va institutlar oldida. **Svetofor bor** — katta chorrahadan oldin. **To'xtash taqiqlangan** — bosh ko'chalarda.
- **Kirish taqiqlangan / bir tomonlama yo'l** — bir tomonlama ko'chaning ikki uchida. **To'siqni o'ngdan aylaning** — Yog'du ko'chasidagi beton to'siq uchlarida. **P** — avtoturargohlarda.
- **Ko'k taxta** — svetoforli chorraha oldida: har manzilga (`BELGI.manzil`) graf bo'yicha eng qisqa yo'l qaysi tomonga burilishi hisoblanadi.
- **Strelkalar** — to'xtash chizig'i oldida har polosaga, faqat haqiqatan bor burilishlar chiziladi.

Belgi daraxt yoki ustun ortida qolmaydigan joy tanlanadi, tunda o'zi biroz yorishadi. Bitta surat (atlas) va bo'lakka bitta mesh ishlatilgani uchun chizish chaqiruvi 1–9 taga oshgan.

## Sirli uy

Gurlan ko'chasi yaqinidagi bir qavatli tashlandiq hovli uyi (markazi −521,8; −644,2). Xaritada belgilanmagan. Oldiga borganda F (telefonda sariq tugma) bilan eshigi ochiladi, ichkariga kirsangiz ortingizdan o'zi yopiladi.

- **Zal** → to'g'riga ketgan qorong'i yo'lak, uning chap tomonida **yotoq**; zalning o'ngida **mehmonxona**; yo'lak oxirida chapda chirigan eshik va **plastinkali xona**. Eshiklar va plastinka shu tugma bilan ishlaydi.
- Xonalar, chiroqlar, ramkalar va yozuvlar ro'yxati `20l-sirli-uy.js` boshidagi `SIRLI` da. Yangi yozuv qo'shish uchun `yozuv` ga bitta qator qo'shiladi: xona, devor, joyi, balandligi, matn, qo'l (1 — ruchka, 2 — bo'yoq), harf bo'yi.
- Ichkarining yorug'ligi yuklanishda nuqtalarga hisoblab yoziladi, qo'shimcha chiroq yo'q. Eshik yopiq bo'lsa, tashqaridagi shahar chizilmaydi.
- **Arvoh** birdan chiqmaydi: xonaga kirganda avval ovozi (shivir, nafas, taqillash) eshitiladi, bir necha soniyadan keyin 5–6 soniyada asta-sekin ko'rinadi. Tanasi shaffof, goh yo'qolib, goh yaqinroqda chiqadi, ba'zan orqangizda turadi. Yaqin borilsa yoki orqada turganiga qaralsa, yo'qoladi. Vaqtlari va joylari `20m-arvoh.js` boshidagi `ARVOH` da. Tizimda «harakatni kamaytirish» yoqilgan bo'lsa, pirpirash va silkinish bo'lmaydi.
- **O'z qo'shig'i:** Menyu → Ovoz → «Uydagi plastinka» da o'yinchi o'z faylini tanlasa, plastinkada shu chalinadi. Fayl faqat uning qurilmasida (IndexedDB) turadi.
- Plastinkadagi kuy shu o'yin uchun yozilgan va kod bilan yaratiladi. Plastinka g'iloflari ham o'zimizda chizilgan.
- Devordagi suratlarni o'yin egasi bergan, huquqi suratlar egalariniki: talab bo'lsa `src/rasm/suratlar.webp` dan olib tashlanadi.

## Ovoz

Brauzer ovozga birinchi bosishdan keyin ruxsat beradi, shuning uchun menyuni bir marta bosguncha o'yin jim turadi. Menyudagi "Ovoz" bandida o'yin ovozi va menyu musiqasi alohida sozlanadi, tanlov saqlanadi. O'yin to'xtab turganda, oyna yashirilganda va O bosilganda ovoz ham to'xtaydi.

Kod `src/js/24-ovoz.js` da, ikki qismdan iborat:

- `tovush` motor, signal, starter, shamol va menyu kuyini hisoblab yasaydi. Kuy shu o'yin uchun yozilgan. Damasda uch silindrli motor va besh pog'onali uzatma, BYDda yumshoqroq motor va elektr yurgizgich ohangi eshitiladi.
- `ovoz` ularni o'yinga bog'laydi: motor aylanishi tezlik va gazga, shina chiyillashi yon sirpanishga, zarba kuchi to'qnashuvga qarab o'zgaradi. Atrofdagi eng yaqin 3–8 ta mashina (rejimga qarab) alohida eshitiladi, yo'lini to'sib tursangiz, signal chaladi. Tunnelda aks-sado bor.

Qadam, eshik, zarba, shina, qush, suv, olomon va shahar shovqini yozib olingan tovushlar, hammasi [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/):

- [Kenney](https://kenney.nl): Impact Sounds, RPG Audio, Interface Sounds
- [OpenGameArt](https://opengameart.org): 68 Workshop Sounds, Crowd shouting/speaking ambience, Forest Bird Sounds, Bird Chirping Sounds, 40 CC0 Water/Splash/Slime SFX va boshqa CC0 to'plamlar
- [Freesound](https://freesound.org), [FSD50K](https://zenodo.org/records/4060432) orqali: 378258, 233558, 406110

Ular [game-sound-effects](https://www.npmjs.com/package/game-sound-effects) paketidan olindi, kesildi va mp3 holida sahifaga joylandi (`#ovoz-data`).

## Urganch davlat universiteti

Bosh binoning o'rni va izi xaritadan, ko'rinishi va o'lchamlari ikkita suratdan hisoblangan: to'rt qavatli sariq-oq fasad, zinapoya minorasi, 36 metrli peshayvon, ikki pog'onali marmar zinapoya, ikkita pandus va gulzorlar. Zinapoya va pandusdan yurib chiqsa bo'ladi. Kirish darvozasi Marifatchilar ko'chasida, bitta surat bo'yicha: 22 × 7 m, o'rtasida turniketlar, bittasi ochiq. Ikkalasi ham `buildUrdu()` da, o'lchamlar metrda. Binoning orqa tomoni, majlislar zali va tomdagi yozuv, darvozaning ikki yonidagi panjara taxminiy.

Yangi bino bosh binodan janubda, `buildUrduYangi()` da. O'lchamlari old tomon suratidan hisoblangan: yetti qavatli pog'onali bino, o'rtasida ko'k oynali silindr. Ikki surat ikki xil kirishni ko'rsatadi, shuning uchun ustunli kirish ko'cha tomonda, "URGANCH DAVLAT UNIVERSITETI" yozuvli kirish hovli tomonda turibdi. Bu taqsimot taxminiy. Bino xaritadagi eski kichik bino o'rnidan kattaroq, shu sabab atrofidagi yo'laklar va xizmat yo'li biroz surilgan.

## Suratga qarab qurilgan joylar

Xalq Banki, Hamkorbank, Amir Temur istirohat bog'ining kirish qismi (darvoza, favvora maydoni, attraksionlar), Avesto yodgorligi, To'maris Nur gipermarketi, RANCH texnologiya universiteti kampusi, Ma'mun universiteti, IT Park binosi, Al-Xorazmiy haykali maydoni hamda Manguberdi nomidagi bog' (ustunli darvoza, yulduz favvora, haykal) suratlarga qarab alohida modellashtirilgan. O'rni xaritadan, balandligi suratdan taxmin qilingan. Kodi `index.html` dagi `buildDowntown()` funksiyasida. Shovot kanali sohili (qiya beton qirg'oq, temir panjara, sharli chiroqlar) va ikki piyodalar ko'prigi ham suratdan olingan: joyi `CITY_CONFIG.footbridges` da, kodi `buildCanal()` da.

### Al-Xorazmiy haykali va maydoni

O'rni xaritadan, o'lchamlari ikki suratdan hisoblangan: to'qqiz zinali doira supa, to'rt pog'onali tagkursi, qo'llarini yoygan bronza haykal (7 m), to'rtta ustun ustidagi naqshli yarim halqa va orqadagi 117 metrli bino. O'lchamlar va o'simliklar joyi `XOR` ichida, modelning o'zi `buildXorazmiy()` da. Binoning yon va orqa tomoni hamda kirishi suratda ko'rinmaydi, taxminan qilingan.

### Temir yo'l vokzali va oldidagi maydon

Bino izi xaritadan, ko'rinishi ikki suratdan: ko'k oynali qanotlar, naqshli peshtoq, tomida "VOKZAL" va "URGANCH" harflari. Oldida zinapoya, rampa, oq to'siq, sakkiz qirrali granit favvora, burama archalar, skameykalar va uch sharli chiroqlar bor. O'lchamlar va buyumlar joyi `VOKZAL` ichida, binoning o'zi `buildVokzal()` da. Suratda ko'rinmagan orqa va yon tomonlar taxminan qilingan.

### Yangiariq ko'prigi

Yangiariq ko'chasining temir yo'l ustidan o'tadigan ko'prigi. O'rni va yo'nalishi xaritadan, ko'rinishi to'rtta ko'cha suratidan: 4 polosa, oq beton to'siqlar, tor yo'laklar, naqshli temir panjara va bir yelkali baland chiroqlar. Eng baland joyi yerdan 7,6 m, uzunligi 360 m, bu ikki o'lcham taxminiy. Ustidan mashina va piyodalar, tagidan temir yo'l bilan ikkita ko'cha o'tadi. Shakli `CITY_CONFIG.overpass` va `OTP` ichida, modeli `buildOverpass()` da, relslar atrofidagi ustun, sim, devor va furalar `buildRailYard()` da. Ko'prik tagi va ustunlari suratda ko'rinmaydi, taxminan qilingan.

### Qirg'iz yop

Islom Karimov ko'chasining ikki yo'li orasidagi ariq suratdagidek: oq bordyur ustida sharli past panjara, tuproq nishab,
shimoliy qirg'oqda sariq quvur va poyasi oqlangan daraxtlar qatori. Panjara yo'l chetida turadi, shuning uchun u tomonda
trotuar yo'q va piyodalar ko'chaning narigi yonidan yuradi.

### Manguberdi maydoni va tunnel

Haykal (qoya bilan 25 m), gilam naqshli sahn, yoy xiyobonlar, kesilgan butalar, pavilyonlar, ko'cha o'rtasidagi sharli panjara va oq gumbaz `CITY_CONFIG.square` ichidagi o'lchamlardan quriladi. Oq gumbazning joyi suratga qarab taxminan olingan. Tunnel devorida plitka, sariq-qora bamper, qaytargichlar, tepasida bayroqlar bor.

### Tibbiyot instituti

O'rni va izi xaritadan, ko'rinishi va balandliklari bitta suratdan hisoblangan: olti qator oynali asosiy bino, tomdagi panjarali minora, ikki yon pavilyon va o'rtadagi yoy shaklli shisha soyabon. O'lchamlar metrda, `buildTibbiyot()` ichida. Suratda ko'rinmaydigan orqa tomoni taxminiy.

### Ogahiy teatri

Ogahiy nomidagi Xorazm viloyati musiqali drama teatri ikki surat va xaritadagi izi bo'yicha: 68,7 metrli fasadda 30 ta uchli deraza, yoysimon peshtoq, ko'k yozuv, granit ustunli ayvon, keng zinapoya va sahna minorasi. Niqoblar va sozandalar tushirilgan panno suratdagi asarning nusxasi emas, o'sha ruhda qaytadan chizilgan. Zinapoyadan ayvonga chiqsa bo'ladi.

### Darital va EVOS

Binoning izi xaritadan, old tomoni kunduzgi va tungi ikkita suratdan hisoblangan: jigarrang harfli peshtoq, reklama taxtalari, texnomart burchagi, Safia kafesi, pastki qavatdagi do'konlar, tomdagi ko'k yozuv va oldidagi 25 ta mashinali turargoh. EVOS pavilyonining o'rni ham suratdan chiqarilgan: Daritalning g'arbiy uchi oldida. Reklamalar soddalashtirib chizilgan. Binoning g'arbiy va orqa tomoni suratda ko'rinmaydi, taxminan qilingan. Hammasi `buildDarital()` va `buildEvos()` da, o'lchamlar metrda; turgan mashinalar ro'yxati `CITY_CONFIG.traffic.parked` da.

### Osiyo xalqaro universiteti

Yangiariq ko'chasidagi besh qavatli bino bitta surat va xaritada belgilangan joy bo'yicha: qanotlarda oq ustun va to'q devor navbatlashadi, o'rtadagi chiqiqda ko'k shisha devor va tirqish derazalar, tomida qalqon belgili ko'k yozuv, kirishda soyabon, o'n pog'onali zinapoya va pandus. Surat faqat old tomonni ko'rsatadi, orqa va yon devorlar shu uslubda taxminan qilingan. Kechqurun oynalari va yozuvi yonadi. Kodi `20i-osiyo` da.

### Al-Xorazmiy shohko'chasidagi uylar

Pahlavon Mahmud chorrahasidan shimolda ko'chaning ikki tomonidagi to'rtta besh qavatli uy bitta surat va xaritada belgilangan joy bo'yicha qurilgan. Chorraha tomoni oq-sariq, ko'cha tomoni g'isht rang; turtib chiqqan ustunlarda ko'kish koshin hoshiyali baland ravoqli oynalar, tepada naqshli karniz, pastda qizil do'kon qavati va soyabonlar bor. Uylarning izi xaritadan olingan, qolgan o'lchamlari suratga qarab taxminan. Orqa tomoni suratda ko'rinmaydi, do'kon nomlari esa shartli. Kontur, yo'lka, maysa va daraxt qatorlari `20j-prospekt` dagi `PROSPEKT` da.

### Yog'du ko'chasi

Amir Temur bog'i chorrahasidan kanal bo'yigacha bo'lgan bo'lak ko'chadan olingan surat bo'yicha: har tomonga uch polosa, yorilgan och kulrang asfalt, o'rtada past beton to'siq, chetda ko'chatli maysa va temir panjara, oq ustunlarda qo'sh chiroq va trolleybus simlari. T1 bu ko'chadan o'tmaydi, simlar faqat ko'rinish uchun.

Suratdagidek uch polosa sig'ishi uchun `xarita.json` dagi ikki qatnov o'qi o'rta chiziqdan 5,45 metrga qo'yilgan (xaritada oraliq 9,6 dan 13,5 metrgacha edi), eni 8,6 o'rniga 10,2 metr. Shu yo'llarning raqamlari `01-sozlamalar` dagi `yogdu` da, qolgan o'lchamlar `20k-yogdu` dagi `YOGDU` da. To'siq va panjara zebra, chorraha va yon ko'chalar oldida o'zi ochiladi.

Ko'cha bo'yidagi to'rtta to'rt qavatli uyning izi xaritadan, fasadi suratdagi uyga o'xshatib qurilgan. Do'kon nomlari va yon devordagi reklamalar o'ylab topilgan.

### Piyoda yo'laklari

Shahardagi trotuarlar va ko'cha bo'yidagi yo'laklar ikki surat bo'yicha: ko'cha tomoni qizil g'isht, o'rtasida ko'zi ojizlar uchun sariq bo'rtma chiziq, narigi yarmi kulrang plitka, chetida oq bordyur. Plitkalar hamma joyda bir xil o'lchamda (20×40, 30×30 va 20×20 sm), tor ko'chalarda qatorlar kamroq va sariq chiziq ingichkaroq. Bog' ichidagi yo'laklar, maydonlar, qatnovlar orasidagi ajratgich va Yangiariq ko'prigining usti o'z qoplamasida qolgan. Hammasi `07a-yolaklar` da, o'lchamlari `YOLAK` da.

### Panjaralar

Amir Temur bog'i va UrDU hududi panjara bilan o'ralgan. Chizig'i `01-sozlamalar` dagi `fences` da turadi: `runs` — panjara bo'laklari, `joins` — oradagi darvoza yoki bino chetidan o'tadigan nuqtalar, `style` — ko'rinishi (`temur` yoki `urdu`, o'lchamlari `20g-panjara` da). Yo'l yoki yo'lak kesib o'tgan joyda panjara o'zi ochiladi va darvoza ustunlari qo'yiladi. Navigator panjara orqali yo'l ko'rsatmaydi.

### G'arbiy va janubiy mahallalar

O'yin maydoni uchta to'rtburchakdan iborat, ular `CITY_CONFIG.areas` da. G'arbiy mahallaning ko'chalari, uylari, maysalari va ikki stadioni `src/malumot/xarita.json` ichidagi `yangi` bo'limida, eski shahar ma'lumotidan alohida turadi. Ko'cha va binolarning o'rni xaritadan. Peshlavhalar, Ko'zli ota masjidining gumbazi va minorasi, BYD saloni va bozor rastalarining ko'rinishi taxminiy, ular `buildMahalla()` da.

Janubdagi bo'lak (Yangiariq ko'prigidan keyin) `janub` bo'limida. Ko'chalari va uch binosi OpenStreetMap/Overture'dan, qolgan yirik binolarning o'rni xarita suratidan o'lchangan. Orasidagi hovlili uylar taxminiy.

## Xarita ma'lumoti

© [OpenStreetMap](https://www.openstreetmap.org/copyright) hissadorlari, [Overture Maps](https://overturemaps.org/) orqali, ODbL litsenziyasi. Bino balandliklarining ko'pi va fasadlar taxminiy.

## Qahramon modeli

Sardor — shu o'yinning o'z qahramoni. Gavdasi, kiyim bichimi, sochi va teri rasmi [MakeHuman](https://github.com/makehumancommunity/makehuman) loyihasining ochiq bazasidan ([CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)), `ara3d-data` npm paketi orqali. Yuz tuzilishi, soqoli, feruza kurtkaning ranglari, koshin naqshi va "URGANCH" yozuvi o'zimizniki.

Fayl `src/malumot/sardor.bin`: 47 bo'g'im (barmoqlar bilan), 12,5 ming uchburchak, bitta 2048×1024 rasm (past rejimda 1024×512). Ko'rinishini o'zgartirish uchun `asboblar/sardor/yasa.sh`: yuz va gavda `1-tana.py` dagi `W` da, rang va naqsh `2-rasm.py` da.

## Piyodalar modeli

Ko'chadagi odamlar ham shu MakeHuman bazasidan (CC0 1.0) yasalgan: 4 xil erkak, choponli bobo, 4 xil ayol (biri xonatlasda). Do'ppi, ro'mol, chopon va atlas naqshlari o'zimizniki. Kiyim rangi har odamga tasodifan tanlanadi, ro'yxati `01-sozlamalar.js` dagi `looks` da.

Fayl `src/malumot/odamlar.bin`: har odam yaqinda 2,5 ming, uzoqda 0,55 ming uchburchak, hammasiga bitta 2048×1280 rasm. Qayta yasash: `asboblar/odamlar/yasa.sh`.

## Mashina modellari

Yengil mashinalarning hammasi tayyor 3D modellardan olingan. Menyudagi «Haqida» oynasi mualliflar uchun shu jadvalga havola beradi, shuning uchun uni o'chirmang:

| Mashina | Asl modeli | Muallifi | Uchburchaklari | Litsenziyasi |
|---|---|---|---|---|
| Cobalt | [chevrolet Cobalt ltz](https://sketchfab.com/3d-models/chevrolet-cobalt-ltz-6bbacfcb4c224acda978f5ee74554b58) | [uzb_rx7](https://sketchfab.com/uzbek_supra) | 1 053 637 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| Nexia | [nexia 2](https://sketchfab.com/3d-models/nexia-2-7356a1413a384f7f8290ddfbdee11a7f) | [uzb_rx7](https://sketchfab.com/uzbek_supra) | 906 450 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| Gentra | [Gentra](https://sketchfab.com/3d-models/gentra-99f158337e2741ac9af2848675f9128a) | [uzb_rx7](https://sketchfab.com/uzbek_supra) | 366 877 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| Malibu | [Chevrolet Malibu 2022](https://sketchfab.com/3d-models/chevrolet-malibu-2022-a155e069dbf84db0b3454ba313d0e79f) | [Glory Hunter](https://sketchfab.com/Glory_Hunter) | 103 800 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| Matiz | [Daewoo-matiz](https://sketchfab.com/3d-models/daewoo-matiz-61be0476f0d64a9d8b37e4cdbc430fff) | [Serial Designation N-0X0010010](https://sketchfab.com/elijahforonda631) | 68 208 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| Tico | [Tico car](https://sketchfab.com/3d-models/tico-car-d9c29cddd29847b49682be539fa79cfc) | [Jamshidbek](https://sketchfab.com/Jamshidbek) | 89 506 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| Damas | [Chevrolet Damas](https://sketchfab.com/3d-models/chevrolet-damas-70f8556e4b3840e7b975f0e000b54757) | [own.guest](https://sketchfab.com/own.guest) | 134 620 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| BYD | [2024 BYD Seal U](https://sketchfab.com/3d-models/2024-byd-seal-u-dda5d96fa79e42c290a279168126f247) | [Ddiaz Design](https://sketchfab.com/ddiaz-design) | 178 061 | [CC BY-NC-SA 4.0](http://creativecommons.org/licenses/by-nc-sa/4.0/) |
| Lixiang | [Lixiang L9](https://sketchfab.com/3d-models/lixiang-l9-b41869017aa4455788afdcf99bec5f30) | [Marlinjinx](https://sketchfab.com/maruksavi) | 564 255 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| Spark | [spark](https://sketchfab.com/3d-models/spark-9e3184d8352147d7b9e58a13d0961860) | [uzb_rx7](https://sketchfab.com/uzbek_supra) | 853 712 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| Onix | [chevrolet onix](https://sketchfab.com/3d-models/chevrolet-onix-bfd798c2695847b28ab681d42abc7056) | [uzb_rx7](https://sketchfab.com/uzbek_supra) | 310 219 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| Nexia 3 | [Chevrolet Nexia3 Midnight](https://sketchfab.com/3d-models/chevrolet-nexia3-midnight-94522839a89a468f9cf422724ab7270c) | [doniyorgroup](https://sketchfab.com/doniyorgroup) | 22 802 | [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) |
| BMW M4 | [2025 BMW M4 Competition](https://sketchfab.com/3d-models/2025-bmw-m4-competition-f8141ecd755547989c9209784b71ad43) | [Ddiaz Design](https://sketchfab.com/ddiaz-design) | 125 819 | [CC BY-NC-SA 4.0](http://creativecommons.org/licenses/by-nc-sa/4.0/) |

Sirli uydagi plastinka qo'yg'ich: [Tocadiscos 3 - Nirvana](https://sketchfab.com/3d-models/tocadiscos-3-nirvana-1ccf5d821f124e6aab4696f05fa086a6), muallifi [Roberto Domínguez](https://sketchfab.com/vmmaniac), [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/). O'zgartirilgan joylari: 6 270 uchburchakka yengillashtirilgan, shisha qopqog'i olingan, plastinka g'iloflari boshqa rasmlarga almashtirilgan.

Arvoh: [Horror Ghost Character - Blood Stained Spirit](https://sketchfab.com/3d-models/horror-ghost-character-blood-stained-spirit-ed1a90be19404450935720f7abaae471), muallifi [adhamasalah](https://sketchfab.com/adhamAsalah), [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/). O'zgartirilgan joylari: 197 867 uchburchakdan 8 000 ga yengillashtirilgan, shaffof qilingan va harakat qo'shilgan.

Malibu faylida muallif `slavanik24250794` deb yozilgan.

Tracker (`src/malumot/tracker.bin`) — "Chevrolet Tracker 2" nomli fayldan. U SketchUp modeli bo'lib, ImageToStl orqali o'girilgan, ichida muallif va litsenziya yozilmagan. Asl sahifasi topilsa, shu jadvalga yozish kerak; muallifi qarshi bo'lsa yoki litsenziyasi ruxsat bermasa, model olib tashlanadi. Asl faylda 1 507 518 uchburchak bor, yarmi takror.

O'zgartirilgan joylari: uchburchaklari kamaytirilgan (yonginangizda 14–29 ming, ko'chada 4–9 ming, uzoqda 1–2 ming), ranglari o'yinga moslangan, davlat raqami va shinalari qaytadan yasalgan. Tico'ning eshigi kesib ajratilgan, unga o'rindiq va panel qo'shilgan; BYD va Lixiang eshigi ham kesilgan; Lixiang kuzovidagi 5 mm tirqishlar yopilib, o'rniga chiziq tortilgan (`asboblar/modellar/choklarni-yop.py`); Nexia 3 kuzovi to'g'rilangan (`asboblar/modellar/togrila.py`); Damasga to'q sariq chiziq, Gentra panjarasiga ikki xrom chiziq tortilgan. Yengillashtirish `asboblar/model-yengil.mjs` bilan qilingan, u [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT) dan foydalanadi.

**Diqqat:** BYD va BMW M4 modellari (`src/malumot/byd.bin`, `src/malumot/bmw.bin`) faqat notijorat maqsadda ishlatiladi va o'zgartirilgan nusxalari ham shu CC BY-NC-SA 4.0 litsenziyasida qoladi. O'yindan pul ishlanadigan bo'lsa (reklama, sotish), bu modellarni almashtirish kerak.

## Shriftlar

Menyuda [Luckiest Guy](https://fonts.google.com/specimen/Luckiest+Guy) (Astigmatic, Apache License 2.0) shriftining kerakli harflari ishlatilgan. Logotipdagi "Urganch" yozuvi [New Rocker](https://fonts.google.com/specimen/New+Rocker) (Pablo Impallari, Brenda Gallo, Rodrigo Fuenzalida, SIL Open Font License 1.1) harflaridan chizilgan.

Sirli uydagi qo'lyozmalar: [Reenie Beanie](https://fonts.google.com/specimen/Reenie+Beanie) (James Grieshaber, SIL Open Font License 1.1) va [Rock Salt](https://fonts.google.com/specimen/Rock+Salt) (Font Diner, Apache License 2.0).
