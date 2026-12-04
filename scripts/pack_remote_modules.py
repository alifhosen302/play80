#!/usr/bin/env python3
"""Prepare a bounded, deterministic game-module payload for the CI-only signer."""
import argparse
from pathlib import Path
import re
import zipfile
from remote_assets import resource_bytes

ROOT = Path(__file__).resolve().parents[1]

def modules():
    names = (ROOT / "android/remote_modules.txt").read_text(encoding="ascii").splitlines()
    if not names or len(names) > 64 or len(set(names)) != len(names) or any(not re.fullmatch(r"(?:play80_[a-z0-9_]+\.js|(?:play80_royal|ludo-reference)\.css|[a-z0-9_-]+\.(?:png|webp|wav|svg))", n) for n in names):
        raise ValueError("Invalid module allowlist")
    return names

def build(output, sequence, minimum, maximum):
    if not (0 < sequence < 10**18 and 0 < minimum <= maximum < 10**18):
        raise ValueError("Invalid signed release range")
    total = 0
    with zipfile.ZipFile(output, "x", compression=zipfile.ZIP_DEFLATED) as z:
        entries = [("metadata.txt", f"PLAY80-REMOTE-1\n{sequence}\n{minimum}\n{maximum}\n".encode("ascii"))]
        for name in modules():
            path = ROOT / "assets" / name
            if path.is_symlink() or not path.is_file():
                raise ValueError("Missing or non-regular module")
            data = resource_bytes(path, modules())
            if not 0 < len(data) <= (1024 if name.endswith('.wav') else 512) * 1024:
                raise ValueError("Module exceeds size budget")
            entries.append((name, data))
        for name, data in entries:
            total += len(data)
            if total > 4 * 1024 * 1024:
                raise ValueError("Expanded size budget exceeded")
            info = zipfile.ZipInfo(name, (2020,1,1,0,0,0))
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, data)
    if output.stat().st_size > 4 * 1024 * 1024 - 8200:
        raise ValueError("Compressed size budget exceeded")
    return total

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output", type=Path, required=True)
    p.add_argument("--sequence", type=int, required=True)
    p.add_argument("--min-shell", type=int, required=True)
    p.add_argument("--max-shell", type=int, required=True)
    args = p.parse_args()
    print("Module payload bytes:", build(args.output, args.sequence, args.min_shell, args.max_shell))
