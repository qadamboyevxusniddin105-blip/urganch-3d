# Urganch: ochiq dunyo

Urganch markazining (2,8 × 2,8 km) brauzerda ishlaydigan 3D prototipi. Three.js, bitta `index.html`, yig'ish bosqichi yo'q.

## Ishga tushirish

`index.html` faylini brauzerda oching. Three.js va shriftlar CDN'dan yuklanadi, shuning uchun internet kerak. O'yin klaviatura va sichqoncha uchun mo'ljallangan.

| Tugma | Vazifasi |
|---|---|
| W A S D | yurish / haydash |
| Shift | yugurish |
| Sichqoncha | kamera |
| F | mashinaga chiqish / tushish |
| Probel | qo'l tormozi (drift) |
| M | katta xarita |
| G | grafika rejimi: Tez / O'rtacha / Chiroyli |
| H | yordamni yashirish |

## Grafika rejimlari

Rejim videokarta va xotiraga qarab o'zi tanlanadi: Intel UHD yoki 4 GB RAM bo'lsa "Tez". Uni menyuda yoki G tugmasi bilan almashtirish mumkin, tanlov saqlanadi. Havolaga `?sifat=tez`, `?sifat=orta` yoki `?sifat=chiroyli` qo'shsa ham bo'ladi. FPS pasaysa, o'yin tasvir aniqligini o'zi kamaytiradi va keyin qaytaradi. Chetlarni silliqlash (MSAA) rejimi sahifa yangilangandan keyin o'zgaradi.

Rejimlar sozlamasi `index.html` ichida, `CITY_CONFIG.quality` bo'limida.

## Xarita ma'lumoti

© [OpenStreetMap](https://www.openstreetmap.org/copyright) hissadorlari, [Overture Maps](https://overturemaps.org/) orqali, ODbL litsenziyasi. Bino balandliklarining ko'pi va fasadlar taxminiy.
