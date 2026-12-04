# Ashen Pact

Türkçe, dikey ekranlı, tek oyunculu karanlık fantezi kart düellosu. React, TypeScript ve Vite ile geliştirilmiştir.

## Çalıştırma

```sh
npm install
npm run dev
```

Üretim derlemesi ve kurallar testleri:

```sh
npm run build
npm test
```

## Oyun

- İki taraf 3000 HP, beş kartlık başlangıç eli ve koleksiyondaki tüm oynanabilir kartlardan oluşan ayrı destelerle başlar. Desteler düello başında birbirinden bağımsız karıştırılır.
- Tur başında dört 0–250 zarı atılır; AP 1500 ile sınırlıdır ve turlar arasında korunur.
- Düello başına bir toplu yeniden atış vardır. AP harcandığında yeniden atış kapanır; böylece daha önce kabul edilmiş zarlarla yapılan eylemler geri alınmaz.
- 19 özgün kart, 5 canavar ve 3 ortak destek yuvası, bir AI rakip, deste oluşturucu ve koleksiyon ekranı bulunur.
- Deste ve ayarlar tarayıcının yerel deposunda saklanır.

Kart kuralları ve içerikleri `src/game/cards.ts` içinde; arayüzden bağımsız oyun motoru `src/game/engine.ts` içinde tutulur. Türkçe metinler `src/i18n/locales/tr.json` dosyasındadır. Yeni bir locale dosyası eklemek, dil seçicisinde otomatik görünmesini sağlar; eksik anahtarlar Türkçeye düşer.
