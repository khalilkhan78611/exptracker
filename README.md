# Expense Tracker

A modern, production-ready Expense Tracker app built with React Native + Expo.

## Features

- **Authentication**: Email/Password, Google Sign-In, Forgot Password
- **Currency Selection**: 150+ currencies supported
- **Account Management**: Create multiple accounts (Cash, Bank, Wallet, etc.)
- **Category Management**: Default + custom categories with icons and colors
- **Transactions**: Add/Edit/Delete with receipt attachments
- **Insights & Analytics**: Pie charts, bar charts, trend analysis
- **Data Export**: Export to CSV and PDF
- **Offline Support**: SQLite local database with Firebase sync
- **Budget Tracking**: Set monthly budgets with alerts
- **Dark Mode Support**: Automatic theme switching

## Tech Stack

- **Framework**: React Native with Expo SDK 50
- **Language**: TypeScript
- **State Management**: Zustand with persistence
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Local Storage**: SQLite (expo-sqlite)
- **Navigation**: React Navigation v6
- **Charts**: react-native-chart-kit
- **UI Components**: Custom design system
- **Icons**: @expo/vector-icons (MaterialIcons)

## Project Structure

```
ExpenseTracker/
├── App.tsx                 # App entry point
├── app.config.ts           # Expo configuration
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript configuration
├── FIREBASE_SETUP.md       # Firebase setup guide
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── ui.tsx         # Core UI components (Button, Input, etc.)
│   │   └── Charts.tsx     # Chart components
│   ├── config/
│   │   └── firebase.ts    # Firebase configuration
│   ├── constants/
│   │   └── index.ts       # App constants (colors, currencies, etc.)
│   ├── hooks/
│   │   ├── useAuth.ts     # Authentication hook
│   │   ├── useSync.ts     # Data sync hook
│   │   ├── useTransactions.ts
│   │   ├── useAccounts.ts
│   │   ├── useCategories.ts
│   │   └── useInsights.ts # Analytics hook
│   ├── navigation/
│   │   └── AppNavigator.tsx # Navigation setup
│   ├── screens/
│   │   ├── auth/          # Auth screens
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── SignUpScreen.tsx
│   │   │   ├── ForgotPasswordScreen.tsx
│   │   │   └── OnboardingScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── TransactionsScreen.tsx
│   │   ├── InsightsScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── AddTransactionScreen.tsx
│   │   ├── AddAccountScreen.tsx
│   │   ├── AddCategoryScreen.tsx
│   │   ├── AccountsScreen.tsx
│   │   ├── CategoriesScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── ExportScreen.tsx
│   ├── services/
│   │   ├── authService.ts
│   │   ├── firestoreService.ts
│   │   ├── storageService.ts
│   │   └── sqliteService.ts
│   ├── store/
│   │   └── appStore.ts    # Zustand store
│   ├── types/
│   │   └── index.ts       # TypeScript types
│   └── utils/
│       └── defaultData.ts # Default categories setup
└── assets/                 # App icons and images
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Firebase account
- For iOS: macOS with Xcode
- For Android: Android Studio

### Installation

1. **Clone the repository**:
```bash
git clone <repository-url>
cd ExpenseTracker
```

2. **Install dependencies**:
```bash
npm install
```

3. **Set up Firebase**:
   - Follow the detailed guide in `FIREBASE_SETUP.md`
   - Create a Firebase project
   - Download configuration files
   - Set up environment variables

4. **Create environment file**:
```bash
cp .env.example .env
```

Edit `.env` with your Firebase credentials:
```env
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
FIREBASE_APP_ID=your_app_id
GOOGLE_WEB_CLIENT_ID=your_web_client_id
```

### Running the App

#### Development (Expo Go)

```bash
# Start the development server
npx expo start

# Then press:
# - 'i' for iOS simulator
# - 'a' for Android emulator
# - Scan QR code with Expo Go app on physical device
```

#### Development Build (Recommended)

For full native functionality:

```bash
# Create a development build
npx expo prebuild

# iOS
cd ios && pod install && cd ..
npx expo run:ios

# Android
npx expo run:android
```

## Firebase Configuration

See `FIREBASE_SETUP.md` for detailed Firebase setup instructions including:
- Creating a Firebase project
- Enabling Authentication (Email/Password, Google)
- Setting up Firestore Database
- Enabling Cloud Storage
- Configuring security rules
- iOS/Android specific setup

## Key Features Implementation

### Offline-First Architecture
- SQLite database for local storage
- Automatic sync with Firebase when online
- Conflict resolution for data changes
- Queue system for offline operations

### Real-time Sync
- Firestore listeners for live updates
- Bidirectional sync (local ↔ cloud)
- Optimistic updates for better UX

### Security
- Firebase Auth for authentication
- Firestore security rules per user
- Secure file storage
- Data encryption in transit

### Performance
- Lazy loading for transactions
- Pagination for large datasets
- Image optimization
- Caching strategies

## Customization

### Colors
Edit `src/constants/index.ts`:
```typescript
export const COLORS = {
  primary: '#6366F1',
  // ... your colors
};
```

### Categories
Modify `DEFAULT_CATEGORIES` in `src/constants/index.ts` to add default categories.

### Currencies
The app supports 150+ currencies defined in `CURRENCIES` constant.

## Building for Production

### iOS
```bash
npx expo prebuild -p ios
cd ios
# Open in Xcode and archive for App Store
```

### Android
```bash
npx expo prebuild -p android
cd android
./gradlew assembleRelease
# APK will be in android/app/build/outputs/apk/release/
```

## Testing

```bash
# Run unit tests
npm test

# Run e2e tests
npm run e2e
```

## Troubleshooting

### Common Issues

1. **Firebase Auth not working**:
   - Check `google-services.json` location
   - Verify SHA-1 fingerprint in Firebase Console

2. **iOS build fails**:
   - Clean build: `cd ios && rm -rf build && cd ..`
   - Reinstall pods: `cd ios && pod deintegrate && pod install`

3. **Android build fails**:
   - Clean: `cd android && ./gradlew clean`
   - Check `google-services.json` is in `android/app/`

4. **Expo prebuild issues**:
   - Delete `ios/` and `android/` folders
   - Run `npx expo prebuild` again

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues and questions:
- Open an issue on GitHub
- Check Firebase documentation
- Expo documentation: https://docs.expo.dev

---

Built with React Native, Expo, and Firebase.
