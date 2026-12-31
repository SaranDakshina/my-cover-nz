#!/bin/bash
# Builds the Android app. Needs a JDK, Android build-tools 35 and platform 36.
# BT and J are their paths. KEY is your signing key (kept out of this repository), PASS its password.
set -e; cd "$(dirname "$0")"
BT=${BT:-/opt/sdk/bt/android-15}; J=${J:-/opt/sdk/pf/android-36/android.jar}; : "${KEY:?Set KEY to your signing key}" "${PASS:?Set PASS to its password}"
(cd .. && npx tsc && npx vite build --mode app)
rm -rf out; mkdir -p out/c out/gen
$BT/aapt2 compile --dir res -o out/r.zip
$BT/aapt2 link -I $J --manifest AndroidManifest.xml -A assets --min-sdk-version 24 --target-sdk-version 36 --version-code 10 --version-name 2.0 --java out/gen -o out/u.apk out/r.zip
javac -nowarn --release 8 -cp $J -d out/c $(find src out/gen -name '*.java')
$BT/d8 --min-api 24 --lib $J --output out $(find out/c -name '*.class')
(cd out && zip -q u.apk classes.dex); $BT/zipalign -f -p 4 out/u.apk out/a.apk
$BT/apksigner sign --ks "$KEY" --ks-pass "pass:$PASS" --out MyCoverNZ.apk out/a.apk
$BT/apksigner verify -v MyCoverNZ.apk | grep -E "^Verif"; $BT/aapt dump badging MyCoverNZ.apk | grep -E "^package|launchable"
