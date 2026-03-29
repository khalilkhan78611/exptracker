# Firebase Configuration

## 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the setup wizard
3. Give your project a name (e.g., "expense-tracker")

## 2. Register Your App

### Android:
1. Click the Android icon to add an Android app
2. Package name: `com.expensetracker.app`
3. Download `google-services.json` and place it in:
   ```
   ExpenseTracker/android/app/
   ```

### iOS:
1. Click the iOS icon to add an iOS app
2. Bundle ID: `com.expensetracker.app`
3. Download `GoogleService-Info.plist` and place it in:
   ```
   ExpenseTracker/ios/ExpenseTracker/
   ```

## 3. Enable Authentication

1. Go to **Authentication** → **Sign-in method**
2. Enable the following providers:
   - **Email/Password**: Enable
   - **Google**: Enable and add your SHA-1 fingerprint for Android

### Getting SHA-1 Fingerprint:
```bash
cd android
./gradlew signingReport
```

## 4. Enable Firestore Database

1. Go to **Firestore Database** → **Create database**
2. Start in **test mode** for development
3. Choose a location close to your users

## 5. Enable Storage

1. Go to **Storage** → **Get started**
2. Start in **test mode** for development

## 6. Firebase Security Rules

### Firestore Rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow users to read/write their own data only
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      match /accounts/{accountId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /categories/{categoryId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /transactions/{transactionId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /budgets/{budgetId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

### Storage Rules:
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow users to upload/download their own receipts
    match /receipts/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 7. Environment Variables

Create a `.env` file in the project root:

```env
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
FIREBASE_APP_ID=your_app_id
GOOGLE_WEB_CLIENT_ID=your_web_client_id_for_google_signin
```

## 8. Google Sign-In Setup (Android)

1. In Firebase Console, go to **Authentication** → **Sign-in method** → **Google**
2. Copy the **Web Client ID**
3. Add to your `app.config.ts` in the `extra` section

## 9. Build Configuration

### Android:

In `android/build.gradle`, ensure you have:
```gradle
buildscript {
    dependencies {
        classpath 'com.google.gms:google-services:4.4.1'
    }
}
```

In `android/app/build.gradle`:
```gradle
apply plugin: 'com.google.gms.google-services'
```

### iOS:

In `ios/Podfile`, add:
```ruby
pod 'Firebase/Core'
pod 'Firebase/Auth'
pod 'Firebase/Firestore'
pod 'Firebase/Storage'
```

## 10. Running the App

After configuration:

```bash
# Install dependencies
npm install

# For iOS
cd ios && pod install && cd ..
npx expo run:ios

# For Android
npx expo run:android
```

## Troubleshooting

### iOS Build Issues:
- Clean build folder: `cd ios && rm -rf build && cd ..`
- Reinstall pods: `cd ios && pod deintegrate && pod install && cd ..`

### Android Build Issues:
- Clean project: `cd android && ./gradlew clean && cd ..`
- Ensure `google-services.json` is in the correct location

### Common Errors:
- **"Firebase App already exists"**: The app is being initialized multiple times
- **"Permission denied"**: Check Firestore rules
- **"Network error"**: Check internet connection and Firebase configuration
