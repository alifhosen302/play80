"""Build the browser distribution from the same assets used by Android."""
import argparse
import hashlib
import html
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--output", type=Path, required=True)
parser.add_argument("--base-url", default="")
parser.add_argument("--apk-json", type=Path)
args = parser.parse_args()
target = args.output
target.mkdir(parents=True, exist_ok=True)
shutil.copytree(ROOT / "assets", target, dirs_exist_ok=True)
shutil.copy2(ROOT / "web" / "play80-web.js", target)
base = args.base_url.rstrip("/")
parts = urlsplit(base)
if base and (parts.scheme != "https" or not parts.hostname or parts.username or parts.query or parts.fragment):
    raise SystemExit("Use a public HTTPS base URL")
primary_base = "https://play80.pages.dev" if base == "https://alifhosen302.github.io/play80" else base
canonical = html.escape(primary_base + "/", quote=True) if primary_base else ""
site_name = "PLAY80"
title = "PLAY80 – Online Games, Tournaments & Android App"
description = "Play PLAY80 (Play 80) games and tournaments with virtual coins. Use one PLAY80 account on the web and Android, and download the official app."
tags = [
    '<meta name="description" content="' + description + '">',
    '<meta name="theme-color" content="#28163f">',
    '<meta property="og:site_name" content="' + site_name + '">',
    '<meta property="og:title" content="' + html.escape(title, quote=True) + '">',
    '<link rel="icon" href="./play80-icon-192.png" type="image/png" sizes="192x192">',
    '<meta property="og:description" content="' + description + '">',
    '<meta property="og:type" content="website">',
    '<link rel="manifest" href="./manifest.webmanifest">',
]
verification_tokens = {
    "https://alifhosen302.github.io/play80": "4L8TvSTXZi99VQtyWG7eM3JVLFPzAuzSwAmDD8S-VZw",
    "https://play80.pages.dev": "IsXqqhfYcBELE4EogoBNEt1aUrjkVHj5iqLIwEh7Ayw",
}
if base in verification_tokens:
    tags.append('<meta name="google-site-verification" content="' + verification_tokens[base] + '">')
if canonical:
    tags.extend(['<link rel="canonical" href="' + canonical + '">','<meta property="og:url" content="' + canonical + '">'])
    tags.append('<meta property="og:image" content="' + canonical + 'play80-icon-512.png">')
    structured_data = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "WebSite", "@id": primary_base + "/#website", "name": site_name,
             "alternateName": "Play 80", "url": primary_base + "/"},
            {"@type": "WebApplication", "name": site_name, "url": primary_base + "/",
             "applicationCategory": "GameApplication", "isPartOf": {"@id": primary_base + "/#website"}},
        ],
    }
    encoded = json.dumps(structured_data).replace("<", r"\u003c")
    tags.append('<script type="application/ld+json">' + encoded + '</script>')
    (target / "sitemap.xml").write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + canonical + '</loc></url></urlset>\n', encoding="utf-8")
    robots = "User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml\n"
else:
    tags.append('<meta name="robots" content="noindex">')
    robots = "User-agent: *\nDisallow: /\n"
(target / "robots.txt").write_text(robots, encoding="utf-8")
index = target / "index.html"
source = index.read_text(encoding="utf-8")
source = re.sub(r"<title>[^<]*</title>", f"<title>{html.escape(title)}</title>", source, count=1)
source = source.replace("</head>", "\n".join(tags) + "\n<script defer src=\"./play80-web.js\"></script>\n</head>", 1)
# Version local script URLs by content. Old workers skip query-string requests.
def version_script(match):
    filename = match.group(2)
    path = target / filename
    if not path.is_file():
        return match.group(0)
    version = hashlib.sha256(path.read_bytes()).hexdigest()[:16]
    return match.group(1) + filename + "?v=" + version + match.group(3)

source = re.sub(r"""(<script\b[^>]*?\bsrc=["'])(?:\./)?([A-Za-z0-9_./-]+\.js)(["'])""",
                version_script, source, flags=re.IGNORECASE)
web_version = hashlib.sha256(source.encode()).hexdigest()[:10]
source = source.replace("__PLAY80_BUILD_CODE__", "WEB-" + web_version)
index.write_text(source, encoding="utf-8")
(target / "_headers").write_text(
    "/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n"
    "/service-worker.js\n  Cache-Control: no-cache\n", encoding="utf-8")
manifest = {"id":"./","name":"PLAY80","short_name":"PLAY80","start_url":"./",
            "scope":"./","display":"standalone","background_color":"#171122","theme_color":"#28163f",
            "icons":[{"src":"./play80-icon-192.png","sizes":"192x192","type":"image/png"},
                     {"src":"./play80-icon-512.png","sizes":"512x512","type":"image/png"}]}
from PIL import Image
with Image.open(target / "play80_logo_mark.png") as logo:
    for size in (192,512):
        icon=Image.new("RGBA",(size,size),"#28163f")
        art=logo.convert("RGBA")
        art.thumbnail((round(size*.84),round(size*.84)),Image.Resampling.LANCZOS)
        icon.alpha_composite(art,((size-art.width)//2,(size-art.height)//2))
        icon.save(target / f"play80-icon-{size}.png")
(target / "manifest.webmanifest").write_text(json.dumps(manifest), encoding="utf-8")
if args.apk_json:
    data = json.loads(args.apk_json.read_text())
    if not re.fullmatch(r"https://github\.com/alifhosen302/play80/releases/download/[A-Za-z0-9._-]+/PLAY80\.apk",data["url"]) or not re.fullmatch("[a-f0-9]{64}",data["sha256"]):
        raise SystemExit("Invalid official APK metadata")
    if "version_code" in data and (type(data["version_code"]) is not int or not 0 < data["version_code"] <= 2100000000):
        raise SystemExit("Invalid official APK version code")
    (target / "play80-apk.json").write_text(json.dumps(data), encoding="utf-8")
digest = hashlib.sha256()
for file in sorted(target.rglob("*")):
    if file.is_file() and file.name not in ("service-worker.js","play80-apk.json"):
        digest.update(file.relative_to(target).as_posix().encode())
        digest.update(file.read_bytes())
worker = (ROOT / "web" / "service-worker.js").read_text().replace("__BUILD__",digest.hexdigest()[:16])
(target / "service-worker.js").write_text(worker, encoding="utf-8")
