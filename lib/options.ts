// Seçenek listeleri. Saatleri, yönleri ve buluşma noktalarını buradan düzenle.

export const SEAT_COUNT = 4;

// Mesai 18:00'de bitiyor, servis 18:15'te kalkıyor
export const SHIFT_END = "18:00";
export const SHUTTLE_AT = "18:15";

export const TIMES = ["18:00", "18:05", "18:10", "18:15", "18:20", "18:30"];

// Hazır yönler. Şoför listede olmayan bir yönü "Başka yön" ile kendisi yazabilir.
export const DIRECTIONS = ["Kapı", "Merkez", "Lojmanlar", "100. Yıl", "Safranbolu"];
export const DEFAULT_DIRECTION = "Merkez";

// Hazır buluşma noktaları. Listede yoksa "Diğer" ile yazılır.
export const MEETING_POINTS = ["Müdürler Bloğu", "Haddehane Meydanı", "EKM"];

// Serbest metin sınırı (veritabanındaki kontrolle aynı)
export const CUSTOM_MAX = 40;

// Gerçek araba boyaları: grafit, gümüş, beyaz, lacivert, bordo, petrol yeşili
export const CAR_COLORS = ["#4A525B", "#B9C0C7", "#E4E7EA", "#34507A", "#8E3B3B", "#3F6B66"];

export const AVATAR_COLORS = ["#8FA9C2", "#C9A27E", "#93B59A", "#D4B86A", "#A99AC4", "#C98C8C"];
