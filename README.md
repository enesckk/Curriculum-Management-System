# 📚 Curriculum Management System (Ders Programı Yönetim Sistemi) 

Naci Topçuoğlu Meslek Yüksekokulu için geliştirilmiş modern ve kullanıcı dostu ders programı yönetim sistemi.

## 🚀 Özellikler

### 📊 **Program Yönetimi**
- **Otomatik Program Oluşturma** - Akıllı algoritma ile çakışmasız program
- **Öğrenci Dostu Algoritma** - Günde minimum 2 ders, maksimum 6 ders
- **Çakışma Kontrolü** - Hoca ve derslik çakışması yok
- **Öğretim Üyesi Müsaitliği** - Hocaların müsait olduğu saatlerde ders

### 🎯 **Kullanıcı Dostu Arayüz**
- **Modern Tasarım** - Tailwind CSS ile responsive tasarım
- **Hızlı Erişim** - Program kartları ve arama sistemi
- **Favori Programlar** - Sık kullanılan programları kaydetme
- **Modal Sistemi** - Temiz ve organize görünüm

### 📋 **Program Görüntüleme**
- **Genel İstatistikler** - Toplam ders, program, hoca sayıları
- **Hoca İstatistikleri** - Detaylı hoca bilgileri ve yükleri
- **Program Bazında Tablolar** - Her program için ayrı sekme
- **Tüm Program Tablosu** - Genel program görünümü

### 🔧 **Veri Yönetimi**
- **Excel Import/Export** - Veri aktarımı kolaylığı
- **Arşiv Sistemi** - Önceki programları saklama
- **Program Güncelleme** - Yeni verilerle program güncelleme
- **Önceki Programlara Dönüş** - Arşivden program geri yükleme

## 🛠️ Teknolojiler

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Validation**: Zod
- **Backend**: Next.js API Routes
- **Database**: JSON Files (Local Storage)

## 📦 Kurulum

### Gereksinimler
- Node.js 18+ 
- npm veya yarn

### Adımlar

1. **Repository'yi klonlayın**
```bash
git clone https://github.com/enesckk/Curriculum-Management-System.git
cd Curriculum-Management-System
```

2. **Bağımlılıkları yükleyin**
```bash
npm install
```

3. **Geliştirme sunucusunu başlatın**
```bash
npm run dev
```

4. **Tarayıcıda açın**
```
http://localhost:3001
```

## 🎯 Kullanım

### 1. **Veri Yönetimi**
- **Bölümler**: Bölüm ve alt bölümleri yönetin
- **Dersler**: Ders bilgilerini ekleyin/düzenleyin
- **Öğretim Üyeleri**: Hoca bilgileri ve müsaitlik durumları
- **Derslikler**: Sınıf ve laboratuvar bilgileri

### 2. **Program Oluşturma**
- **Otomatik Program**: Akıllı algoritma ile program oluşturun
- **Program Güncelleme**: Yeni verilerle program güncelleyin
- **Arşiv Yönetimi**: Önceki programları görüntüleyin

### 3. **Program Görüntüleme**
- **Hızlı Erişim**: Program kartları ile hızlı erişim
- **Arama**: Program adı ile arama yapın
- **Favoriler**: Sık kullanılan programları kaydedin
- **Detaylı Görünüm**: Her program için ayrı tablo

## 🎓 Öğrenci Dostu Algoritma

### 📅 **Günlük Dağılım**
- **Günde minimum 2 ders** - Öğrenciler günde sadece bir ders için gelmez
- **Günde maksimum 6 ders** - Öğrenci yorgunluğunu önler
- **Ardışık ders saatleri** - Dersler arasında minimum boşluk

### ⏰ **Haftalık Dağılım**
- **Dengeli dağılım** - Dersler haftaya eşit dağıtılır
- **Çakışma yok** - Hoca ve derslik çakışması olmaz
- **Müsaitlik kontrolü** - Hocalar müsait olduğu saatlerde ders verir

## 📊 İstatistikler

Sistem şu istatistikleri sağlar:
- **Toplam ders sayısı**
- **Program sayısı**
- **Hoca sayısı ve yükleri**
- **Derslik kullanım oranları**
- **Laboratuvar/Teorik ders dağılımı**
- **Öğrenci grup analizleri**

## 🔄 API Endpoints

- `POST /api/schedule` - Program oluşturma
- `GET /api/schedule/get` - Program getirme
- `POST /api/schedule/update` - Program güncelleme
- `POST /api/schedule/restore` - Arşivden geri yükleme
- `GET /api/data/all` - Tüm veri getirme
- `POST /api/import/ntmyo` - NTMYO veri import

## 📁 Proje Yapısı

```
ders-programi/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── bolumler/          # Bölüm yönetimi
│   ├── dersler/           # Ders yönetimi
│   ├── derslikler/        # Derslik yönetimi
│   ├── egitmenler/        # Öğretim üyesi yönetimi
│   ├── program/           # Program görüntüleme
│   └── import/            # Veri import
├── components/            # React bileşenleri
├── data/                  # JSON veri dosyaları
├── lib/                   # Yardımcı fonksiyonlar
└── public/                # Statik dosyalar
```

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/AmazingFeature`)
3. Commit yapın (`git commit -m 'Add some AmazingFeature'`)
4. Push yapın (`git push origin feature/AmazingFeature`)
5. Pull Request oluşturun

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 👨‍💻 Geliştirici

**Enes Çakıcık**
- GitHub: [@enesckk](https://github.com/enesckk)
- Email: enesckk@gmail.com

## 🙏 Teşekkürler

- Naci Topçuoğlu Meslek Yüksekokulu
- Next.js ve React ekibi
- Tailwind CSS ekibi
- Tüm katkıda bulunanlar

---

⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın!
