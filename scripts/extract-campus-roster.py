"""Extract the Jumanji workbook as private JSON for the photo portal (requires openpyxl)."""

import argparse
import json
from collections import Counter
from pathlib import Path
import re
import sys

from openpyxl import load_workbook

SHEET_ALIASES = {
    "UNMUH": "umj",
    "POLTEKES": "poltekkes",
    "UIN WASONG": "uinwasongo",
    "TELKOM": "tel-u",
}
ZERO_WIDTH = re.compile(r"[\u200b-\u200f\u2060\ufeff]")


def extract(path, campus_slugs):
    workbook = load_workbook(path, data_only=True)
    roster = []
    seen_scopes = set()
    try:
        for sheet in workbook:
            scope = SHEET_ALIASES.get(sheet.title, sheet.title.lower())
            if scope not in campus_slugs or scope in seen_scopes:
                raise ValueError(f"Unexpected or duplicate campus tab: {sheet.title}")
            seen_scopes.add(scope)
            rows = sheet.iter_rows(min_col=1, max_col=max(2, sheet.max_column))
            header = next(rows)
            if [cell.value for cell in header[:2]] != ["NAMA", "ANGKATAN"]:
                raise ValueError(f"Unexpected header in {sheet.title}")
            names = set()
            for name_cell, cohort_cell, *other in rows:
                loc = f"{sheet.title} row {name_cell.row}"
                name, cohort = name_cell.value, cohort_cell.value
                if any(cell.value is not None for cell in other):
                    raise ValueError(f"Unexpected extra data in {loc}")
                if name is None and cohort is None:
                    continue
                if not isinstance(name, str):
                    raise ValueError(f"Invalid name in {loc}")
                name = ZERO_WIDTH.sub("", name).strip()
                if not 1 <= len(name) <= 120:
                    raise ValueError(f"Invalid name in {loc}")
                fill = name_cell.fill
                color = fill.fgColor
                rgb = color.rgb[-6:].upper() if color.type == "rgb" else None
                if fill.patternType == "solid" and rgb == "FF0000":
                    continue
                if fill.patternType is not None and (
                    fill.patternType != "solid" or rgb not in {"FFFFFF", "FFFF00", "00FF00"}
                ):
                    raise ValueError(f"Unexpected name fill in {loc}")
                if name.casefold() in names:
                    raise ValueError(f"Duplicate name in {loc}")
                names.add(name.casefold())
                if isinstance(cohort, (int, float)) and float(cohort).is_integer():
                    detail = f"Angkatan {int(cohort)}"
                elif isinstance(cohort, str) and cohort.strip().casefold() == "luar sekolah":
                    detail = "Luar Sekolah"
                elif cohort is None:
                    detail = ""
                else:
                    raise ValueError(f"Invalid cohort in {loc}")
                role = "koji" if fill.patternType == "solid" and rgb == "FFFF00" else "soji"
                roster.append({"scope": scope, "role": role, "name": name, "detail": detail})
    finally:
        workbook.close()
    if seen_scopes != campus_slugs:
        raise ValueError(f"Missing campus tabs: {', '.join(sorted(campus_slugs - seen_scopes))}")
    counts = Counter(person["scope"] for person in roster if person["role"] == "koji")
    if any(counts[person["scope"]] != 1 for person in roster):
        raise ValueError("Each non-empty campus tab must have exactly one Koji")
    return roster


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path)
    args = parser.parse_args()
    seed = Path(__file__).resolve().parents[1] / "db" / "photo-portal.sql"
    campus_slugs = set(re.findall(r"^\s*\('([a-z-]+)', '[^']+', 'campus'\)", seed.read_text(), re.M))
    try:
        roster = extract(args.workbook, campus_slugs)
    except ValueError as error:
        parser.exit(1, f"{error}\n")
    counts = Counter(person["role"] for person in roster)
    print(f"{len(campus_slugs)} campuses: {counts['soji']} Soji, {counts['koji']} Koji", file=sys.stderr)
    json.dump(roster, sys.stdout, ensure_ascii=False)
    print()


if __name__ == "__main__":
    main()
