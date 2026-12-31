# My Cover NZ for Android
The app shows the same screens as the website, from files packed inside it. It opens with a launch screen, a short kākā animation and, the first time only, four welcome screens.

- `src/` – the Android part: launch screen, Back button, copy, share, calendar reminders, and a help screen if the phone's web viewer is too old
- `res/` – icon and launch screen, drawn by `tools/brand.py`
- `build.sh` – builds the web files (`vite build --mode app`), then packs and signs the app

Build: `KEY=/path/to/key.jks PASS=... BT=/path/to/build-tools/35 J=/path/to/android-36/android.jar bash android/build.sh`

Never commit the signing key. Every update must be signed with the same key, or phones will refuse to install it. Raise `--version-code` in `build.sh` for each release.
