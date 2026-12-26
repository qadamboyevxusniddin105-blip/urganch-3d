# Urganch: ochiq dunyo

Urganch markazining (2,8 × 2,8 km) brauzerda ishlaydigan 3D prototipi. Three.js, bitta `index.html`, yig'ish bosqichi yo'q.

## Ishga tushirish

`index.html` faylini brauzerda oching. Three.js va shriftlar CDN'dan yuklanadi, shuning uchun internet kerak. O'yin kompyuterda klaviatura va sichqoncha bilan, telefon va planshetda barmoq bilan boshqariladi.

| Tugma | Vazifasi |
|---|---|
| W A S D | yurish / haydash |
| Shift | yugurish |
| Sichqoncha | kamera |
| F | mashinaga chiqish / tushish |
| Probel | qo'l tormozi (drift) |
| M | katta xarita |
| G | grafika rejimi: Yengil / Tez / O'rtacha / Chiroyli |
| H | yordamni yashirish |

### Telefonda

| Joy | Vazifasi |
|---|---|
| Ekranning chapi | joystik: yurish, chetigacha sursangiz yugurish; mashinada rul |
| Ekranning o'ngi | kamerani burish |
| Gaz, Tormoz, Drift | mashinada chiqadi, Tormoz to'xtagach orqaga yuradi |
| O'tirish / Tushish | mashina yonida chiqadi |
| Kichik xarita | bosilsa, katta xarita |

Android'da o'yin to'liq ekranga o'tib, yonboshlatiladi. iPhone'da brauzer bunga ruxsat bermaydi, telefonni o'zingiz yonboshlating.

## Grafika rejimlari

To'rtta rejim bor: Yengil, Tez, O'rtacha, Chiroyli. Rejim xotira va videokartaga qarab o'zi tanlanadi: 4 GB RAM bo'lsa "Yengil", Intel UHD bo'lsa "Tez". Uni menyuda yoki G tugmasi bilan almashtirish mumkin, tanlov saqlanadi. Havolaga `?sifat=yengil`, `tez`, `orta` yoki `chiroyli` qo'shsa ham bo'ladi. FPS pasaysa, o'yin tasvir aniqligini o'zi kamaytiradi va keyin qaytaradi. Chetlarni silliqlash (MSAA) va yaltiroq materiallar sahifa yangilangandan keyin o'zgaradi.

Brauzerda videokarta to'xtab qolsa (WebGL context lost), o'yin xabar chiqaradi, "Yengil" rejimga o'tadi va grafika qaytgach shu joydan davom etadi.

Rejimlar sozlamasi `index.html` ichida, `CITY_CONFIG.quality` bo'limida.

## Xarita ma'lumoti

© [OpenStreetMap](https://www.openstreetmap.org/copyright) hissadorlari, [Overture Maps](https://overturemaps.org/) orqali, ODbL litsenziyasi. Bino balandliklarining ko'pi va fasadlar taxminiy.
