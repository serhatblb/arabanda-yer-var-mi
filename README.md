# Arabanda yer var mı?

Kardemir'de mesai 18:00'de bitiyor, servis 18:15'te kalkıyor ve kapıya 5 km var. Arabayla girebilen başmühendislerin arabasında boş yer varsa, ilk davranan kapsın diye yapılmış küçük, eğlenceli bir uygulama.

- **Arabam var:** Arabası olan boş koltuklarını, çıkış saatini, yönü ve buluşma yerini seçip ilan açar.
- **Yer arıyorum:** Diğerleri boş koltuğa dokunup kapar. İlk dokunan alır, kişi başı günde bir koltuk. Koltuğuna tekrar dokunan bırakır.
- Biri koltuk kaptığında herkesin ekranı anında güncellenir (Supabase Realtime).
- Giriş yok: ilk açılışta ad soyad soruluyor, tarayıcıda saklanıyor.

## Teknolojiler

Next.js 16 (App Router), React 19, TypeScript, Supabase (Postgres + Realtime), Vercel.

## 1. Supabase'i kur

1. [supabase.com](https://supabase.com) üzerinde yeni proje aç (bölge olarak Frankfurt yakın).
2. **SQL Editor > New query**: `supabase/schema.sql` dosyasının içeriğini yapıştır ve **Run** de. Birden fazla kez çalıştırmak güvenli.
3. **Project Settings > API**: Project URL ve anon (yeni projelerde "publishable") key'i kopyala.

## 2. Yerelde çalıştır

```bash
npm install
copy .env.example .env.local
```

`.env.local` içine URL ve key'i yaz, sonra:

```bash
npm run dev
```

Tarayıcıda: http://localhost:3000

## 3. GitHub'a at

GitHub'da `arabanda-yer-var-mi` adında boş bir repo aç (README ekleme), sonra proje klasöründe:

```bash
git init -b main
git add .
git commit -m "İlk sürüm: Arabanda yer var mı?"
git remote add origin https://github.com/serhatblb/arabanda-yer-var-mi.git
git push -u origin main
```

`.env.local` `.gitignore` içinde, key'ler GitHub'a gitmez.

## 4. Vercel'de canlıya al

1. [vercel.com](https://vercel.com) > **Add New > Project** > GitHub'daki repoyu seç. Framework otomatik Next.js olarak gelir.
2. **Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ADMIN_PASSWORD` (yönetim paneli şifresi)
3. **Deploy**. Adres `arabanda-yer-var-mi.vercel.app` gibi bir şey olur, domain gerekmez.

Sonraki her `git push` otomatik yeniden yayınlanır.

## Yönetim paneli

`/yonetim` adresinde, şifreyle korunan bir panel var: ilanları düzenle (ad, saat, yön, buluşma yeri, açık koltuklar), ilan sil, yolcu çıkar, eski günleri temizle, bugünü sıfırla.

- Şifre `ADMIN_PASSWORD` ortam değişkeninden okunur (Vercel > Settings > Environment Variables). Değiştirince yeniden deploy et.
- Giriş yapınca tarayıcıya şifrenin kendisi değil, ondan türetilmiş bir imza httpOnly cookie olarak yazılır (30 gün).
- İşlemler Next.js Server Actions ile sunucuda çalışır. `SUPABASE_SECRET_KEY` tanımlanırsa onu kullanır; tanımlı değilse uygulamanın public key'iyle çalışır.

## Ayarlar

`lib/options.ts` içinden düzenlenir: çıkış saatleri, hazır yönler (Kapı, Merkez, Lojmanlar, 100. Yıl, Safranbolu), buluşma noktaları (Müdürler Bloğu, Haddehane Meydanı, EKM), araba renkleri, mesai bitişi ve servis saati. Listede olmayan yön ve buluşma yerini şoför "Başka yön" / "Diğer" ile kendisi yazabilir.

## Kurallar veritabanında

İstemciye güvenmeden, kurallar Postgres'te tutuluyor:

| Kural | Nasıl |
| --- | --- |
| Aynı koltuğa iki kişi oturamaz, ilk gelen alır | `unique (ride_id, seat)` |
| Kişi başı günde bir koltuk | `unique (day, passenger_id)` |
| Kişi başı günde bir ilan | `unique (day, owner_id)` + upsert |
| Kapalı koltuğa ve kendi arabana rezervasyon yok | `check_reservation` trigger'ı |
| İlan kaldırılınca rezervasyonlar da gider | `on delete cascade` |

Koltuk değiştirmek tek bir `update` ile yapılıyor; yeni koltuk kapılmışsa eski koltuğun kaybolmuyor.

## Güvenlik notu

İlk sürümde giriş yok ve RLS kuralları herkese açık: linki bilen biri teorik olarak başkasının kaydını silebilir. Dahili, eğlencelik bir uygulama için bilerek böyle bırakıldı. Sıradaki adım: Supabase Anonymous Sign-In açıp `owner_id = auth.uid()` ve `passenger_id = auth.uid()` kurallarını eklemek.

## Bilinen sınırlar

- Profil tarayıcıya bağlı; başka bir telefondan girersen yeni kişi sayılırsın.
- Eski günlerin kayıtları birikir. İstenirse `pg_cron` ile her gece temizlenebilir.
