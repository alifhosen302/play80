# PLAY80

Private Android demo-gaming project. The single source of truth for application development is this GitHub repository.

## Developer guide

See [Development and release guide](docs/DEVELOPMENT.md) for the source map, integration status and single-APK release policy.

## Historical import baseline (not the current release)

- Original imported source: **PLAY80 V4.1 QA** (existing verified archive `PLAY80_V4_1_QA_Source.zip`).
- Supabase project: `suhpmjqrcqkzaslptpca` (Play80 only).
- Existing Hossain Group project is unrelated and must remain untouched.
- All virtual coins are **non-redeemable demo currency**. No real-money payment, withdrawal, or cash conversion.
- The editable V4.1 QA source is now committed in this repository. GitHub Actions import-and-build run #45450637564 passed source-integrity verification, 2048 unit tests, JavaScript/Python syntax checks, and the signed QA APK artifact upload. This is not a full production security audit or Android device validation.

## Single-app release policy

1. All active development and release work uses `main` only, with isolated local/CI tests. Do not create additional branches or app variants. Follow [AGENTS.md](AGENTS.md) and current [release status](docs/PLAY80_RELEASE_STATUS.md).
2. Keep a stable Android `applicationId` and a stable owner-controlled signing key for in-place updates. The historical V4.1 package `com.play80.arcade.master.tournamentv41qa` is **QA-only**; do not silently treat this as the production ID.
3. Never commit keystores, passwords, service-role keys, private JWTs, SMTP credentials or other secrets.
4. Publish only after source, database, mobile browser, signing, Android clean-install and in-place upgrade checks pass. The same-app release update is owner-authorized; retain one `PLAY80.apk`.
5. Use GitHub Actions artifacts for testing and GitHub Releases for approved distribution. Avoid creating multiple independent apps.

## Historical V4.1 source layout

```text
assets/
  index.html
  play80_online.js
  play80_tournament.js
  play80_practice_2048.js
  (images, webp, audio and logos)
reference_assets/ludo_v3_8/
tests/test_2048.js
tests/test_browser.py
build_qa.py
release_check.py
QA_REPORT_V4_1.md
```

## Tests after import

```bash
node --check assets/play80_practice_2048.js
node --check assets/play80_online.js
node --check assets/play80_tournament.js
node tests/test_2048.js
python -m compileall -q build_qa.py
```

The import-era instructions above are historical. For current verification use `scripts/verify.sh` and the active release workflow; consult [AGENTS.md](AGENTS.md) and the latest actual test results. A remote game module is not a separate public website and must not bypass the non-redeemable virtual-coin boundary.

Historical V4.1 instructions and the superseded Work handoff are preserved in [Git history before cleanup](https://github.com/alifhosen302/play80/tree/b070db025da2864e0718c8142bc1c4485b57e4a7). They are not active development instructions.
