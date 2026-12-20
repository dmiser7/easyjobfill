# easyJOBFILL mobile app

## How to build:

Android preview build:  
./scripts/main.sh app eas-build-android-preview

Android producction build:  
./scripts/main.sh app eas-build-android-production

iOS preview build:  
./scripts/main.sh app eas-build-ios-preview

iOS producction build:  
./scripts/main.sh app eas-build-ios-production

### Important note before building production builds:

Update expo.version and then expo.ios.buildNumber or expo.android.versionCode (respectively) in app.json first.
