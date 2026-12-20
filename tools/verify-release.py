"""Verifica integrità e corrispondenza del CCX locale con i sorgenti."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
import hashlib
import json
import re
import subprocess

root = Path(__file__).resolve().parents[1]
plugin = root / "uxp"
manifest = json.loads((plugin / "manifest.json").read_text())
version = manifest["version"]
assert re.fullmatch(r"\d+\.\d+\.\d+", version), "Versione non valida"
assert manifest["host"]["app"] == "PS"
assert (plugin / manifest["main"]).is_file(), "Pagina principale mancante"
html = (plugin / manifest["main"]).read_text()
assert f'class="version">{version}<' in html, "Versione HTML incoerente"
for ref in re.findall(r'(?:src|href)="([^"]+)"', html):
    assert (plugin / ref).is_file(), f"Risorsa mancante: {ref}"
for entry in [manifest, *manifest["entrypoints"]]:
    for icon in entry.get("icons", []):
        path = PurePosixPath(icon["path"])
        for scale in icon["scale"]:
            actual = str(path).replace(".png", f"@{scale}x.png")
            assert (plugin / actual).is_file(), f"Icona mancante: {actual}"
subprocess.run(["node", "--check", str(plugin / "index.js")], check=True)
archive = root / "releases" / f"PhotoStudioAssistant-{version}.ccx"
with ZipFile(archive) as ccx:
    assert ccx.testzip() is None, "Archivio danneggiato"
    expected = {p.relative_to(plugin).as_posix(): p for p in plugin.rglob("*")
                if p.is_file() and not p.name.startswith(".")}
    names = ccx.namelist()
    assert len(names) == len(set(names)), "Nomi duplicati"
    assert set(names) == set(expected), "Contenuto CCX diverso dai sorgenti"
    for name, file in expected.items():
        assert ccx.read(name) == file.read_bytes(), f"File diverso: {name}"
print(f"OK · CCX {version} · {len(expected)} file · SHA-256 {hashlib.sha256(archive.read_bytes()).hexdigest()}")
