# T-Biz — Multi-Institution Business Management App

**T-Biz** is a Flutter mobile app (Android APK) built for **Temesgen** to manage his three businesses from one place.

## 🏢 Institutions Managed

| Module | Description |
|---|---|
| 🏫 Computer School | Student registration, monthly payment tracking, overdue alerts |
| 🎵 Music School | Keyboard, Guitar & Kirar students — same payment system |
| 💅 Beauty Salon | Employee management, daily income tracking, stock management |

## 🛠 Tech Stack

- **Flutter** (Dart) → Android APK
- **Supabase** (PostgreSQL + Auth + Row Level Security)
- **Riverpod** for state management
- **GoRouter** for navigation
- **Google Fonts** (Poppins)
- Bilingual: **English 🇬🇧 + Amharic 🇪🇹**

## 👥 User Roles

| Role | Access |
|---|---|
| `owner` | Full access to all modules, reports, and management |
| `salon_employee` | View stock + submit daily income only |

## ✨ Features

### 🏫 School (Computer & Music)
- Register students with course, fee, and enrollment date
- Record monthly payments
- Auto-detect overdue students (unpaid > 30 days) — red badge alert
- Payment history per student

### 💅 Beauty Salon
- Add/manage salon employees
- Each employee logs daily income from their phone
- Owner views consolidated income report by month per employee
- Stock item management with low-stock alerts
- Employees can view stock (read-only)

## 📁 Project Structure

```
lib/
├── main.dart
├── app.dart                  # GoRouter + localization setup
├── core/
│   ├── models/               # Dart model classes
│   ├── providers/            # Riverpod providers
│   ├── supabase/             # Supabase config
│   └── theme/                # T-Biz brand theme
├── features/
│   ├── auth/                 # Login screen
│   ├── dashboard/            # Owner & employee dashboards
│   ├── school/               # Student & payment screens
│   └── salon/                # Employee, income & stock screens
├── l10n/                     # Amharic & English translations
└── shared/widgets/           # Reusable UI components
```

## 🚀 Getting Started

### Prerequisites
- Flutter SDK (>= 3.3.0)
- Android Studio or VS Code
- A Supabase project (free at [supabase.com](https://supabase.com))

### Setup

1. **Clone the repo**
   ```bash
   git clone https://github.com/birekassa23/T-Biz.git
   cd T-Biz/tbiz_src
   ```

2. **Install dependencies**
   ```bash
   flutter pub get
   ```

3. **Run the SQL schema** in your Supabase SQL Editor (see `supabase_schema.sql`)

4. **Create the owner account** in Supabase Auth → Authentication → Users

5. **Run the app**
   ```bash
   flutter run
   ```

6. **Build APK**
   ```bash
   flutter build apk --release
   ```
   APK: `build/app/outputs/flutter-apk/app-release.apk`

## 📱 Screenshots

*Coming soon*

## 📄 License

Private — Built for Temesgen's business management.
