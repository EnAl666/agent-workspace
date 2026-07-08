# -*- coding: utf-8 -*-
"""Screen localization workbooks and emit only likely review candidates."""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

from openpyxl import load_workbook


PLACEHOLDER_RE = re.compile(r"\{[^{}]+\}|%[sdif]|\$[A-Za-z_]\w*")
TAG_RE = re.compile(r"<[^<>]+>")
NUMBER_RE = re.compile(r"(?<![A-Za-z])\d+(?:[.:/-]\d+)*(?:%)?")
TECH_TERM_RE = re.compile(
    r"(?<![A-Za-z0-9])(?:MVP|MINI|BUFF|ATK|MATK|HP|SP|PVP|PVE|GVG|SSR|RO)(?![A-Za-z0-9])",
    re.I,
)
CANONICAL_TECH_TERMS = {"MVP", "MINI", "BUFF", "ATK", "MATK", "HP", "SP", "PVP", "PVE", "GVG", "SSR", "RO"}


def text(value: Any) -> str:
    return "" if value is None else str(value)


def excerpt(value: str, limit: int = 320) -> str:
    compact = value.replace("\r\n", "\n")
    return compact if len(compact) <= limit else f"{compact[:limit]}…"


def visible_length(value: str) -> int:
    value = TAG_RE.sub("", value)
    value = PLACEHOLDER_RE.sub("", value)
    return len(re.sub(r"\s+", "", value))


def find_column(headers: list[str], name: str) -> int:
    if name not in headers:
        raise ValueError(f"Column not found: {name}")
    return headers.index(name) + 1


def recover_dimensions(worksheet) -> tuple[int, int, bool]:
    max_row = worksheet.max_row or 0
    max_column = worksheet.max_column or 0
    recovered = False
    if max_row <= 1 and max_column <= 1 and hasattr(worksheet, "reset_dimensions"):
        worksheet.reset_dimensions()
        worksheet.calculate_dimension(force=True)
        max_row = worksheet.max_row or 0
        max_column = worksheet.max_column or 0
        recovered = True
    return max_row, max_column, recovered


def screen(
    path: Path,
    sheet_name: str | None,
    source_header: str,
    translation_header: str,
    max_candidates: int,
) -> dict[str, Any]:
    workbook = load_workbook(path, read_only=True, data_only=False)
    try:
        worksheet = workbook[sheet_name] if sheet_name else workbook.active
        max_row, max_column, dimension_recovered = recover_dimensions(worksheet)
        headers = [text(worksheet.cell(1, col).value) for col in range(1, max_column + 1)]
        source_col = find_column(headers, source_header)
        translation_col = find_column(headers, translation_header)

        candidates: list[dict[str, Any]] = []
        by_source: dict[str, dict[str, list[int]]] = defaultdict(lambda: defaultdict(list))
        clean_rows: list[int] = []

        for row in range(2, max_row + 1):
            source = text(worksheet.cell(row, source_col).value)
            translation = text(worksheet.cell(row, translation_col).value)
            if not source and not translation:
                continue

            reasons: list[str] = []
            if source and not translation:
                reasons.append("missing_translation")
            if translation and not source:
                reasons.append("missing_source")
            if PLACEHOLDER_RE.findall(source) != PLACEHOLDER_RE.findall(translation):
                reasons.append("placeholder_mismatch")
            if TAG_RE.findall(source) != TAG_RE.findall(translation):
                reasons.append("tag_mismatch")
            if NUMBER_RE.findall(source) != NUMBER_RE.findall(translation):
                reasons.append("number_mismatch")

            source_terms = TECH_TERM_RE.findall(source)
            translation_terms = TECH_TERM_RE.findall(translation)
            if any(item.upper() in CANONICAL_TECH_TERMS and item != item.upper() for item in translation_terms):
                reasons.append("noncanonical_technical_term")
            if [item.upper() for item in source_terms] == [item.upper() for item in translation_terms]:
                if source_terms != translation_terms:
                    reasons.append("technical_term_case")
            elif source_terms != translation_terms:
                reasons.append("technical_term_mismatch")

            source_len = visible_length(source)
            translation_len = visible_length(translation)
            ratio = translation_len / source_len if source_len else 1.0
            if ratio >= 1.2 and translation_len - source_len >= 4:
                reasons.append("possible_expansion")
            if ratio <= 0.8 and source_len - translation_len >= 4:
                reasons.append("possible_omission")

            if source:
                by_source[source][translation].append(row)

            if reasons:
                candidates.append(
                    {
                        "row": row,
                        "reasons": reasons,
                        "source_excerpt": excerpt(source),
                        "translation_excerpt": excerpt(translation),
                        "length_ratio": round(ratio, 3),
                    }
                )
            else:
                clean_rows.append(row)

        duplicate_variants = []
        for source, translations in by_source.items():
            if len(translations) > 1:
                duplicate_variants.append(
                    {
                        "source_excerpt": excerpt(source),
                        "variants": [
                            {"translation_excerpt": excerpt(value), "rows": rows}
                            for value, rows in translations.items()
                        ],
                    }
                )

        representative_rows = []
        if clean_rows:
            indexes = sorted({0, len(clean_rows) // 2, len(clean_rows) - 1})
            representative_rows = [clean_rows[index] for index in indexes]

        total_candidates = len(candidates)
        return {
            "path": str(path),
            "sheet": worksheet.title,
            "max_row": max_row,
            "max_column": max_column,
            "dimension_recovered": dimension_recovered,
            "source_column": source_header,
            "translation_column": translation_header,
            "candidate_count": total_candidates,
            "candidates_truncated": total_candidates > max_candidates,
            "candidates": candidates[:max_candidates],
            "duplicate_variant_count": len(duplicate_variants),
            "duplicate_variants": duplicate_variants[:50],
            "representative_clean_rows": representative_rows,
        }
    finally:
        workbook.close()


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="Emit compact localization review candidates.")
    parser.add_argument("workbook", help="Path to .xlsx workbook")
    parser.add_argument("--sheet", help="Sheet name; defaults to active sheet")
    parser.add_argument("--source-col", required=True, help="Source-language header")
    parser.add_argument("--translation-col", required=True, help="Translation header")
    parser.add_argument("--max-candidates", type=int, default=120)
    args = parser.parse_args()

    result = screen(
        Path(args.workbook).expanduser().resolve(),
        args.sheet,
        args.source_col,
        args.translation_col,
        max(1, args.max_candidates),
    )
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
