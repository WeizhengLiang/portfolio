"""Copy the public facts from a private fact folder into src/data/facts.json.

Usage: python3 scripts/import_facts.py FOLDER

FOLDER holds one TOML file per project. Only facts marked public, in projects marked public, are copied,
and only the fields listed below. Notes, evidence and repository names never leave the private folder.
"""
import json
import sys
import tomllib
from pathlib import Path

out = []
for path in sorted(Path(sys.argv[1]).glob("*.toml")):
    entry = tomllib.loads(path.read_text())
    if entry["visibility"] != "public":
        continue
    for key, fact in entry.get("facts", {}).items():
        if fact["visibility"] == "public":
            out.append({
                "id": f"{path.stem}.{key}", "project": entry["name"], "role": entry["role"], "date": entry["date"],
                "link": entry.get("link"), "part": fact["part"], "skills": fact["skills"], "text": fact["text"],
            })
target = Path(__file__).parent.parent / "src/data/facts.json"
target.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(f"{len(out)} public facts")
