"""Deterministic APK and signed-package routing for allowlisted presentation assets."""
import re
import xml.etree.ElementTree as ET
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
    if path.suffix == ".svg":
        data = path.read_bytes()
        validate_static_svg(data)
        return data
    if path.suffix == ".wav":
        return normalized_audio(path)
    return path.read_bytes()

def normalized_audio(path):
    import array
    import io
    import math
    import sys
    import wave

    with wave.open(str(path), 'rb') as source:
        params = source.getparams()
        if params.sampwidth != 2 or params.comptype != 'NONE':
            return path.read_bytes()
        samples = array.array('h', source.readframes(params.nframes))
    if sys.byteorder != 'little':
        samples.byteswap()
    rms = math.sqrt(sum(value * value for value in samples) / max(1, len(samples)))
    if not rms:
        return path.read_bytes()
    gain = max(1, min(16, 5200 / rms))
    samples = array.array('h', (round(31000 * math.tanh(value * gain / 31000)) for value in samples))
    if sys.byteorder != 'little':
        samples.byteswap()
    output = io.BytesIO()
    with wave.open(output, 'wb') as dest:
        dest.setparams(params)
        dest.writeframes(samples.tobytes())
    return output.getvalue()


# Static vector icons only: no script, style, foreignObject, links, external URLs or XML entities.
SVG_NS="{http://www.w3.org/2000/svg}"
SVG_TAGS=set("svg defs linearGradient radialGradient stop rect g path ellipse circle text filter feDropShadow".split())
SVG_ATTRS=set("viewBox id x1 y1 x2 y2 stop-color offset width height rx ry fill x y stroke stroke-width stroke-opacity stroke-linecap d cx cy opacity r text-anchor font-family font-size font-weight letter-spacing transform filter dx dy stdDeviation flood-color flood-opacity paint-order".split())
LOCAL_PAINT=re.compile(r"url\(#[A-Za-z_][A-Za-z0-9_.-]*\)")

def validate_static_svg(data):
    if len(data)>64*1024 or b"<!" in data or b"<?" in data:
        raise ValueError("Unsupported SVG declarations or size")
    root=ET.fromstring(data)
    if root.tag!=SVG_NS+"svg":
        raise ValueError("Expected SVG root")
    for node in root.iter():
        if not node.tag.startswith(SVG_NS) or node.tag[len(SVG_NS):] not in SVG_TAGS:
            raise ValueError("Unsupported SVG element: "+node.tag)
        for key,value in node.attrib.items():
            if key not in SVG_ATTRS or "\\" in value or any(x in value.lower() for x in ("javascript:","http:","https:","data:","@import")):
                raise ValueError("Unsupported SVG attribute: "+key)
            if "url" in value.lower() and not LOCAL_PAINT.fullmatch(value):
                raise ValueError("External or malformed SVG paint reference")
    return data
