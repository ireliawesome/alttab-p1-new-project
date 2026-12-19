# AGENTS.md

Bu repoda çalışan geliştiriciler ve kodlama ajanları için kurallar. Kurulum ve klasör yapısı için `README.md` dosyasına bakın.

## Mimari

Bir istek her zaman şu katmanlardan geçer: **sayfa, form (`src/app/actions.ts`) veya API (`src/app/api/`) → `src/lib/services.ts` → `src/lib/repository.ts` → SQLite**.

- **İş kuralları** yalnızca `services.ts` içinde olur. Sayfalar, Server Actions ve Route Handler'lar kural içermez; servisi çağırır.
- **SQL** yalnızca `repository.ts` içinde olur. Repository iş kuralı içermez.
- **Girdi doğrulaması** `validation.ts` içinde, diğer doğrulamaların yanında olur. Servisler ham girdiyi buradan geçirir.
- **Tablo tanımları** `db.ts` içindedir (`CREATE TABLE IF NOT EXISTS`). Bu ifade var olan tabloyu değiştirmez; bu yüzden yeni bir kolon hem `CREATE_TABLES`'a hem de `addMissingColumns`'a eklenir. Böylece eski `data/app.db` dosyaları ilk bağlantıda güncellenir. Bunun için `tests/db.test.ts`'e eski şemayla bir test eklenir.

## Hatalar ve mesajlar

- Servisler `Result<T>` döner. Hata `{ ok: false, reason, errors: [...] }` biçimindedir; `reason` değeri `invalid`, `not_found` veya `conflict` olur.
- API, `src/lib/http.ts` içindeki `toResponse` ile yanıt verir: `invalid` → 400, `not_found` → 404, `conflict` → 409. Hata gövdesi her zaman `{ "errors": ["..."] }` biçimindedir.
- Kullanıcıya gösterilen mesajlar Türkçedir ve nokta ile biter.
- Aynı mesaj birden fazla yerde gösteriliyorsa (ör. hem hata hem sayfa bildirimi) metin tek bir sabitte tutulur ve her yerde o sabit kullanılır. Örnek: `services.ts` içindeki `CAPACITY_FULL_MESSAGE`.

## Testler

- Testler `tests/` altındadır ve Vitest ile çalışır (`*.test.ts`). Servis kuralları `services.test.ts`'te, API uç noktaları `api.test.ts`'te, doğrulamalar `validation.test.ts`'te test edilir.
- Her test `setupTemporaryDatabase()` ile geçici bir veritabanı kullanır; `data/app.db` dosyasına dokunmaz. Ortak örnek veriler ve yardımcılar `tests/helpers.ts` içindedir.
- Testlerde kullanıcı mesajlarının beklenen metni açıkça yazılır; mesaj sabitleri testte import edilmez. Böylece metin yanlışlıkla değişirse testler kırılır.
- Testler bugünün gerçek tarihine veya saatine bağlı olmamalıdır.
- Sayfa ve bileşen testi altyapısı henüz yoktur. Arayüz değişiklikleri tarayıcıda elle doğrulanır ve PR açıklamasına yazılır.

## Kod stili

- Her dosya, dosyanın ne yaptığını anlatan tek satırlık Türkçe bir yorumla başlar.
- Biçimlendirme Prettier ile yapılır (`npm run format`). Lint ESLint ile denetlenir.

## Doğrulama

Bir değişikliği bitmiş saymadan önce şunların hepsi yeşil olmalıdır:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

`.github/workflows/test.yml` aynı adımları içerir, ancak GitHub Actions bu hesapta çalışmadığı için PR'larda otomatik check görünmez. Komutlar yerelde çalıştırılır ve sonuçları PR açıklamasına yazılır.

## Yerel geliştirme

- `npm run dev` uygulamayı `http://localhost:3000` adresinde başlatır.
- `npm run seed` **mevcut verileri siler** ve örnek veriyi yeniden yükler. Kullanıcıya sormadan çalıştırılmaz.
- Elle denemelerde gerekirse ayrı bir test etkinliği oluşturulur; var olan örnek veriler değiştirilmez.

## İş akışı

- İşler Vikunja'daki board'lardan gelir. Her task için `main`'den ayrı bir branch açılır ve her task (veya alt task) ayrı bir PR olur.
- `main`'e doğrudan push yapılmaz; değişiklikler PR ile girer ve squash ile merge edilir.
- PR açıklamasında özet ve bir test planı bulunur: çalıştırılan komutlar, elle yapılan denemeler ve denenmeyen noktalar.
- PR merge edilince Vikunja'daki task güncellenir:
  1. Karşılanan kabul kriterleri işaretlenir.
  2. Task'a özet yorum eklenir: PR linki, merge commit'i, ne yapıldığı, doğrulama sonuçları ve notlar. Yorum **markdown** olarak yazılır; Vikunja MCP sunucusu HTML'i siler.
  3. Task Kanban'da "Bitti" sütununa taşınır ve ilerleme %100 yapılır.
- Task açıklamasında "önce alt task'lara böl" gibi bir talimat varsa, kod yazmadan önce alt task'lar board'a açılır.
