#!/usr/bin/env python3
"""Prepare a content-addressed PLAY80 web asset bundle; never publishes it."""
import argparse
import hashlib
import json
import re
from pathlib import Path

ALLOWED = {'.html', '.js', '.css', '.png', '.webp', '.svg', '.wav', '.jpg', '.jpeg', '.ogg', '.mp3', '.woff2'}
SAFE_NAME = re.compile(r'^[A-Za-z0-9][A-Za-z0-9_.-]*$')
MAX_FILE = 8 * 1024 * 1024
MAX_TOTAL = 16 * 1024 * 1024


def stage(source: Path, destination: Path):
    if source.is_symlink() or not source.is_dir():
        raise ValueError('Source must be a real directory')
    items = []
    total = 0
    for path in sorted(source.rglob('*')):
        if path.is_symlink():
            raise ValueError('Symlinks are forbidden')
        if path.is_dir():
            continue
        if not path.is_file():
            raise ValueError('Non-regular file')
        rel = path.relative_to(source)
        if any(not SAFE_NAME.fullmatch(p) for p in rel.parts) or path.suffix.lower() not in ALLOWED:
            raise ValueError(f'Unsupported asset: {rel}')
        if path.stat().st_size > MAX_FILE:
            raise ValueError(f'Asset exceeds size budget: {rel}')
        data = path.read_bytes()
        total += len(data)
        if len(data) > MAX_FILE or total > MAX_TOTAL:
            raise ValueError('Bundle exceeds size budget')
        items.append((rel.as_posix(), data, hashlib.sha256(data).hexdigest()))
    if not any(name == 'index.html' for name, _, _ in items):
        raise ValueError('Missing index.html')
    files = [{'path': name, 'bytes': len(data), 'sha256': digest} for name, data, digest in items]
    body = {'schema': 1, 'entry': 'index.html', 'files': files}
    canonical = json.dumps(body, sort_keys=True, separators=(',', ':')).encode('utf-8')
    version = hashlib.sha256(canonical).hexdigest()
    manifest = dict(body, version=version, total_bytes=total)
    target = destination / version
    target.mkdir(parents=True, exist_ok=False)
    for name, data, _ in items:
        out = target / name
        out.parent.mkdir(parents=True, exist_ok=True)
        with out.open('xb') as f:
            f.write(data)
    with (target / 'manifest.json').open('x', encoding='utf-8') as f:
        json.dump(manifest, f, sort_keys=True, indent=2)
        f.write('\n')
    return target, manifest


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=Path('assets'))
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    target, manifest = stage(args.source, args.output)
    print(f'Staged {len(manifest["files"])} files, {manifest["total_bytes"]} bytes at {target}')
