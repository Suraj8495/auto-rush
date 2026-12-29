# Auto Rush — Direct Publish Checklist (Hinglish)

Ye poora **Play-Store-ready Android project** tayyar hai. Ab aapko sirf ye steps apne computer par karne hain:

---

## Step 1: Privacy Policy ko Free Online Host Karein
1. `www/privacy-policy.html` mein aapka naam (**Suraj / Surajstudio**) aur email (**sooraw9516@gmail.com**) pehle se fill kar diya gaya hai.
2. Isse GitHub Pages par free upload karein (ya kisi bhi website par).
3. Jo live URL mile (e.g. `https://username.github.io/auto-rush/privacy-policy.html`), use save kar lein — Play Console aur AdMob dono mein lagega.

---

## Step 2: AdMob Account aur Real Ad IDs Lagayein
1. https://admob.google.com par account banayein aur Android app add karein (`Auto Rush`).
2. **3 Ad Units** banayein:
   - `Banner`
   - `Interstitial`
   - `Rewarded`
3. **`www/ads.js`** kholein:
   - `PROD_IDS` mein apni 3 real Ad Unit IDs paste karein.
   - Testing ke waqt `USE_TEST_ADS: true` hi rakhein.
   - **Final Play Store `.aab` banane se just pehle** `USE_TEST_ADS: false` karein.
4. **`android/app/src/main/AndroidManifest.xml`** kholein:
   - `com.google.android.gms.ads.APPLICATION_ID` ki value ko apni real **AdMob App ID** (`ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX`) se replace karein.

---

## Step 3: Project Setup & Signed `.aab` Build (Apne PC par)
1. Apne PC par **Node.js (20+)** aur **Android Studio** install karein.
2. Is folder (`auto-rush-app`) mein terminal khol kar run karein:
   ```bash
   npm install
   npx cap sync android
   npx cap open android
   ```
3. Android Studio khulne par:
   - **App Icon set karein:** Already generated hai! (Agar edit karna ho toh `app` → right-click → `New` → `Image Asset` → `store-assets/app_icon_512.png`).
   - **Build → Generate Signed App Bundle / APK → Android App Bundle (`.aab`)** select karein.
   - Naya Keystore banayein (`surajstudio-autorush.jks`) — **uska password aur file safe backup karke rakhein!** (Kabhi khona mat, warna future updates upload nahi honge).
   - `release` variant select karke **`.aab`** file bana lein.

---

## Step 4: Play Console Upload & Launch
1. https://play.google.com/console par jayein ($25 one-time fee + ID verification).
2. **Create App** → details `play-store-docs/STORE_LISTING.md` se copy-paste karein.
3. Upload karein:
   - `store-assets/app_icon_512.png` (Icon)
   - `store-assets/feature_graphic_1024x500.png` (Banner)
   - Phone se liye hue 3–4 gameplay screenshots
   - Step 1 wala Privacy Policy URL
4. **Data Safety**, **Ads = Yes**, aur **Content Rating** bharein (`STORE_LISTING.md` mein answers hain).
5. **Closed Testing (New Personal Account ke liye zaroori):**
   - `Testing → Closed testing` mein apna `.aab` upload karein.
   - Kam se kam **12 real doston/family** ke Gmail add karke **14 lagatar din** app install & use karwayein.
6. 14 din baad **Apply for Production** submit karein → approve hote hi game Play Store pe LIVE!

---

## Step 5: Payment Setup (Paise Bank Account Mein)
- AdMob dashboard mein **Payments → Verification** complete karein.
- Apna Indian bank account (IFSC + SWIFT code) aur PAN/tax info link karein.
- Jaise hi earnings **$100** reach hongi, Google har mahine payment bhej deta hai.

---

## Package Name
Package ID already set hai: **`com.surajstudio.autorush`** (Developer: **Surajstudio**, Contact: `sooraw9516@gmail.com`).
