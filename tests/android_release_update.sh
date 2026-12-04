#!/usr/bin/env bash
set -euo pipefail
package=com.play80.arcade.master.tournamentv41qa
candidate=dist/PLAY80.apk
launch() {
  adb shell am start -W -n "$package/.MainActivity" | tee "$RUNNER_TEMP/launch.txt"
  grep -q 'Status: ok' "$RUNNER_TEMP/launch.txt"
  sleep 3
  adb shell pidof "$package" >/dev/null
}
verify_module_requests() {
  local log="$RUNNER_TEMP/remote-module-log.txt"
  adb logcat -d -s Play80Remote:I > "$log"
  while IFS= read -r module; do
    test -n "$module" || continue
    # Images can be lazy or only requested after entering a specific game.
    case "$module" in *.js|*.css) ;; *) continue ;; esac
    grep -F "bundled $module" "$log" >/dev/null || grep -F "verified $module" "$log" >/dev/null || {
      echo "Missing Android module request: $module"; exit 1;
    }
  done < android/remote_modules.txt
  echo "All eager JS and CSS modules were requested through Android verified loader/fallback"
}
adb install "$candidate"
adb logcat -c
launch
verify_module_requests
adb uninstall "$package"
adb install "$RUNNER_TEMP/update-base.apk"
launch
adb install -r "$candidate"
adb logcat -c
launch
verify_module_requests
