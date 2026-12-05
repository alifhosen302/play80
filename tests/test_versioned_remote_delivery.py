from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class VersionedRemoteDeliveryTest(unittest.TestCase):
    def test_android_sends_and_checks_its_installed_shell_version(self):
        source = (ROOT / "android/RemoteModuleLoader.java").read_text()
        self.assertIn('connection.setRequestProperty("X-PLAY80-Shell-Version",Long.toString(shellVersion));', source)
        self.assertIn('connection.getHeaderField("X-PLAY80-Shell-Version")', source)
        self.assertIn('if (!Long.toString(shellVersion).equals(responseShell))', source)

    def test_production_function_requires_version_and_selects_exact_object(self):
        source = (ROOT / "supabase/functions/play80-game-bundle/index.ts").read_text()
        self.assertIn("req.headers.get(SHELL_HEADER)", source)
        self.assertIn("/^[1-9][0-9]{2,5}$/", source)
        self.assertIn("releases/production-${shell}.p8b", source)
        self.assertIn('"X-PLAY80-Shell-Version": shell', source)
        self.assertNotIn("releases/current.p8b", source)

    def test_release_workflows_publish_shell_named_packages(self):
        stage = (ROOT / ".github/workflows/stage-remote-modules.yml").read_text()
        release = (ROOT / ".github/workflows/release-qa.yml").read_text()
        self.assertIn("production-${SHELL_VERSION}.p8b", stage)
        self.assertIn('--sequence "$((GITHUB_RUN_ID * 10))"', stage)
        self.assertIn("production-${PLAY80_VERSION_CODE}.p8b", release)
        self.assertNotIn("dist/remote/current.p8b", stage + release)

if __name__ == "__main__": unittest.main()
