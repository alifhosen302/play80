from pathlib import Path
import sys
import unittest
import tempfile
import zipfile

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"scripts"))
from remote_assets import PREFIX,route_text,resource_bytes,validate_static_svg
from pack_remote_modules import modules,build

class RemoteAssetsTest(unittest.TestCase):
    def test_routes(self):
        names=["play80_test.js","ludo-reference.webp","play80_royal.css"]
        original='<script src="play80_test.js"></script><link href="play80_royal.css"><img src="ludo-reference.webp">'
        out=route_text(original,names,html=True)
        for name in names: self.assertIn(PREFIX+name,out)
        self.assertEqual(route_text('url(ludo-reference.webp)',names),'url('+PREFIX+'ludo-reference.webp)')
        self.assertEqual(route_text('"https://other.test/ludo-reference.webp"',names),'"https://other.test/ludo-reference.webp"')
        self.assertEqual(route_text(out,names),out)
        self.assertEqual(route_text('src="other.png"',names),'src="other.png"')
    def test_static_svg(self):
        svg=b'<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" fill="url(#a)"/></svg>'
        self.assertEqual(validate_static_svg(svg),svg)
        for body in [b'<script/>',b'<foreignObject/>',b'<image href="https://other.test/x"/>',b'<rect onclick="alert(1)"/>',b'<rect fill="url(https://other.test/x)"/>']:
            with self.assertRaises(ValueError):
                validate_static_svg(b'<svg xmlns="http://www.w3.org/2000/svg">'+body+b'</svg>')
    def test_real_package(self):
        names=modules()
        page=route_text((ROOT/"assets/index.html").read_text(encoding="utf-8"),names,html=True)
        for name in ["play80_royal.css","play80_brand_premium.webp","dice_roll.wav","capture_return.wav","crazy_wheel_spin.wav","ludo-reference.css","tournament_block_premium.svg"]:
            self.assertIn(PREFIX+name,page)
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/"bundle.zip"
            build(path,10,100,100)
            with zipfile.ZipFile(path) as z:
                self.assertEqual(set(z.namelist()),set(names)|{"metadata.txt"})
                for name in names:
                    self.assertEqual(z.read(name),resource_bytes(ROOT/"assets"/name,names))
                self.assertIn((PREFIX+"forest_wallpaper.webp").encode(),z.read("play80_game_artwork_styles.js"))
                self.assertIn((PREFIX+"sky_flight_loop.wav").encode(),z.read("play80_game_music.js"))
                self.assertIn((PREFIX+"crazy_show_loop.wav").encode(),z.read("play80_game_music.js"))
                self.assertIn((PREFIX+"ludo-reference.webp").encode(),z.read("play80_ludo_reference.js"))
                self.assertIn((PREFIX+"play80_premium_game_icons_atlas.webp").encode(),z.read("play80_game_scene_styles.js"))

if __name__=="__main__":
    unittest.main()
