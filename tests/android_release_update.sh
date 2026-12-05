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
  local module
  local -a missing
  for attempt in {1..15}; do
    adb logcat -d -s Play80Remote:I > "$log"
    missing=()
    while IFS= read -r module; do
      case "$module" in *.js|*.css) ;; *) continue ;; esac
      if ! grep -F "bundled $module" "$log" >/dev/null && ! grep -F "verified $module" "$log" >/dev/null; then
        missing+=("$module")
      fi
    done < android/remote_modules.txt
    if [ "${#missing[@]}" -eq 0 ]; then
      echo "All eager JS and CSS modules were requested through Android verified loader/fallback"
      return 0
    fi
    sleep 2
  done
  printf 'Missing Android module request: %s\n' "${missing[@]}"
  return 1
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
