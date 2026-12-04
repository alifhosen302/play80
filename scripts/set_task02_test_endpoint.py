"""Temporarily point a CI-only PLAY80 build at the isolated Task 02 endpoint."""
import os
from pathlib import Path

path = Path("android/RemoteModuleLoader.java")
text = path.read_text(encoding="utf-8")
old = 'private static final String ENDPOINT="https://suhpmjqrcqkzaslptpca.supabase.co/functions/v1/play80-game-bundle";'
shell = os.environ.get("PLAY80_VERSION_CODE", "")
if not shell.isdigit() or not 100 <= int(shell) <= 999999:
    raise SystemExit("Invalid PLAY80_VERSION_CODE")
new = f'private static final String ENDPOINT="https://suhpmjqrcqkzaslptpca.supabase.co/functions/v1/play80-game-bundle-task02-test?shell={shell}";'
if text.count(old) != 1:
    raise SystemExit("Expected exactly one production endpoint in RemoteModuleLoader.java")
path.write_text(text.replace(old, new), encoding="utf-8")
print(f"Isolated Task 02 endpoint configured for shell {shell}; production function unchanged.")
