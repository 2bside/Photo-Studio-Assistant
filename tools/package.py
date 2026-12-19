"""Crea un archivio CCX indipendente con manifest alla radice.
Adobe raccomanda UXP Developer Tool per la distribuzione verificata.
"""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json

root = Path(__file__).resolve().parents[1]
plugin = root / "uxp"
version = json.loads((plugin / "manifest.json").read_text())["version"]
out = root / "releases" / f"PhotoStudioAssistant-{version}.ccx"
out.parent.mkdir(exist_ok=True)
with ZipFile(out, "w", ZIP_DEFLATED) as archive:
    for file in sorted(plugin.rglob("*")):
        if file.is_file() and not file.name.startswith("."):
            archive.write(file, file.relative_to(plugin).as_posix())
with ZipFile(out) as archive:
    assert archive.testzip() is None
    assert "manifest.json" in archive.namelist()
print(out)
