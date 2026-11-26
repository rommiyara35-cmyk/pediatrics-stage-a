# בניית קובץ Android APK מקוד זה (Capacitor)

הפרויקט כולל תצורת Capacitor מלאה (`capacitor.config.ts`) ותיקיית `android/` מוכנה לבנייה.
בבדיקת המחשב הנוכחי נמצאו Node.js ו-npm, אך **Java JDK 17/21, Gradle ו-Android SDK / Android Studio אינם מותקנים**, ולכן לא נבנה קובץ `.apk` בפועל על הדיסק.

## שלבי התקנה ובנייה (העתק-הדבק בטרמינל במק)

### 1. התקנת Java 17 + Android Studio (או Android Command Line Tools)
```bash
# התקנת Java 17 (באמצעות Homebrew, אם מותקן):
brew install openjdk@17
sudo ln -sfn /opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-17.jdk
```
התקן את **Android Studio** (כולל Android SDK ו-Platform Tools) והגדר במשתני הסביבה (`~/.zshrc`):
```bash
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$PATH:$ANDROID_HOME/platform-tools"
```

### 2. בניית Debug APK מהפרויקט
```bash
cd /Users/rommiyara/.gemini/antigravity/scratch/pediatrics-stage-a
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```
הקובץ שייווצר יופיע בנתיב:
`android/app/build/outputs/apk/debug/app-debug.apk`

## התקנה כ-PWA באייפון (Safari) ובאנדרואיד (Chrome)
1. הרץ `npm run build && npm run preview -- --host` (או העלה את תיקיית `dist/` לשרת מקומי/סטטי ב-HTTPS).
2. **באייפון (Safari):** פתח את הכתובת → כפתור השיתוף → **"הוספה למסך הבית" (Add to Home Screen)**.
3. **באנדרואיד (Chrome):** פתח את הכתובת → תפריט שלוש נקודות → **"התקן אפליקציה" (Install app)**.
