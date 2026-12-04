"""Deterministic APK and signed-package routing for allowlisted presentation assets."""
import re
from pathlib import Path

PREFIX = "https://appassets.androidplatform.net/play80-modules/"
ROOT = Path(__file__).resolve().parents[1]

def route_text(text, names, *, html=False):
    # Only exact local filename literals or CSS url() values; never rewrite arbitrary URLs.
    for name in names:
        if name.endswith(".js"):
            if html:
                old = '<script src="' + name + '">'
                if text.count(old) != 1:
                    raise ValueError("Missing or ambiguous module: " + name)
                text = text.replace(old, '<script src="' + PREFIX + name + '">')
            continue
        # A local filename after a quote or url( is also used by JS DOM property assignments.
        pattern = r"(?P<before>[\"']|url\()"+re.escape(name)+r"(?=[\"')])"
        text = re.sub(pattern, lambda m: m.group("before")+PREFIX+name, text)
    return text

def resource_bytes(path, names):
    if path.suffix in {".js", ".css"}:
        return route_text(path.read_text(encoding="utf-8"), names).encode("utf-8")
    return path.read_bytes()
