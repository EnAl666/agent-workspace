# -*- coding: utf-8 -*-
"""Append localization review/translation columns and verify row alignment."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from openpyxl import load_workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter


HEADER_FILL = PatternFill("solid", fgColor="1F4E78")
REVISION_FILL = PatternFill("solid", fgColor="E2F0D9")
COMMENT_FILL = PatternFill("solid", fgColor="FFF2CC")
TRANSLATION_FILL = PatternFill("solid", fgColor="DDEBF7")


def text(value: Any) -> str:
    if value is None:
        return ""
    return str(value)


def unique_header(existing: list[str], desired: str) -> str:
    if desired not in existing:
        return desired
    index = 2
    while f"{desired}_{index}" in existing:
        index += 1
    return f"{desired}_{index}"


def find_col(headers: list[str], name: str | None) -> int | None:
    if not name:
        return None
    if name not in headers:
        raise ValueError(f"Column not found: {name}")
    return headers.index(name) + 1


def default_output_path(input_path: Path, mode: str) -> Path:
    suffix = "_translated" if mode == "translate" else "_reviewed"
    return input_path.with_name(f"{input_path.stem}{suffix}{input_path.suffix}")


def load_results(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as file:
        data = json.load(file)
    if not isinstance(data, dict):
        raise ValueError("Results JSON root must be an object.")
    entries = data.get("entries", [])
    if not isinstance(entries, list):
        raise ValueError("Results JSON must contain an entries list.")
    return data


def append_columns(
    workbook_path: Path,
    results_path: Path,
    sheet_name: str | None,
    source_col_name: str | None,
    translation_col_name: str | None,
    verify_rows: int,
) -> dict[str, Any]:
    data = load_results(results_path)
    mode = str(data.get("mode") or "review")
    output_path = Path(data.get("output_path") or default_output_path(workbook_path, mode)).expanduser()
    if not output_path.is_absolute():
        output_path = workbook_path.parent / output_path

    workbook = load_workbook(workbook_path)
    worksheet = workbook[sheet_name] if sheet_name else workbook.active

    headers = [text(worksheet.cell(row=1, column=col).value) for col in range(1, worksheet.max_column + 1)]
    source_col = find_col(headers, source_col_name)
    existing_translation_col = find_col(headers, translation_col_name)

    added_columns: dict[str, int] = {}
    next_col = worksheet.max_column + 1

    def add_header(key: str, desired: str, fill: PatternFill) -> int:
        nonlocal next_col, headers
        header = unique_header(headers + list(added_columns.keys()), desired)
        column = next_col
        next_col += 1
        added_columns[header] = column
        cell = worksheet.cell(row=1, column=column, value=header)
        cell.fill = HEADER_FILL
        cell.font = Font(color="FFFFFF", bold=True)
        worksheet.column_dimensions[get_column_letter(column)].width = max(14, min(40, len(header) + 8))
        return column

    revision_header = data.get("revision_header")
    comment_header = data.get("comment_header")
    new_translation_header = data.get("translation_header")

    revision_col = add_header("revision", str(revision_header or "修订译文"), REVISION_FILL) if any("revision" in entry for entry in data["entries"]) else None
    comment_col = add_header("comment", str(comment_header or "审校备注"), COMMENT_FILL) if any("comment" in entry for entry in data["entries"]) else None
    new_translation_col = add_header("translation", str(new_translation_header or "译文"), TRANSLATION_FILL) if any("translation" in entry for entry in data["entries"]) else None

    written_rows: list[int] = []
    for entry in data["entries"]:
        row = int(entry["row"])
        if row < 2 or row > worksheet.max_row:
            raise ValueError(f"Entry row out of data range: {row}")
        if revision_col and "revision" in entry:
            worksheet.cell(row=row, column=revision_col, value=entry.get("revision") or "").fill = REVISION_FILL
        if comment_col and "comment" in entry:
            worksheet.cell(row=row, column=comment_col, value=entry.get("comment") or "").fill = COMMENT_FILL
        if new_translation_col and "translation" in entry:
            worksheet.cell(row=row, column=new_translation_col, value=entry.get("translation") or "").fill = TRANSLATION_FILL
        written_rows.append(row)

    if worksheet.freeze_panes is None:
        worksheet.freeze_panes = "A2"

    output_path.parent.mkdir(parents=True, exist_ok=True)
    workbook.save(output_path)
    workbook.close()

    verification = verify_output(
        output_path,
        sheet_name,
        sorted(set(written_rows))[: max(1, verify_rows)],
        source_col,
        existing_translation_col,
        revision_col,
        comment_col,
        new_translation_col,
    )

    return {
        "input_path": str(workbook_path),
        "output_path": str(output_path),
        "mode": mode,
        "rows_written": len(set(written_rows)),
        "added_columns": added_columns,
        "verification": verification,
    }


def verify_output(
    output_path: Path,
    sheet_name: str | None,
    rows: list[int],
    source_col: int | None,
    existing_translation_col: int | None,
    revision_col: int | None,
    comment_col: int | None,
    new_translation_col: int | None,
) -> list[dict[str, Any]]:
    workbook = load_workbook(output_path, read_only=True, data_only=False)
    try:
        worksheet = workbook[sheet_name] if sheet_name else workbook.active
        samples = []
        for row in rows:
            samples.append(
                {
                    "row": row,
                    "source": text(worksheet.cell(row=row, column=source_col).value) if source_col else "",
                    "existing_translation": text(worksheet.cell(row=row, column=existing_translation_col).value) if existing_translation_col else "",
                    "revision": text(worksheet.cell(row=row, column=revision_col).value) if revision_col else "",
                    "comment": text(worksheet.cell(row=row, column=comment_col).value) if comment_col else "",
                    "translation": text(worksheet.cell(row=row, column=new_translation_col).value) if new_translation_col else "",
                }
            )
        return samples
    finally:
        workbook.close()


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="Write localization review/translation results to a new workbook.")
    parser.add_argument("workbook", help="Path to source .xlsx workbook")
    parser.add_argument("results_json", help="UTF-8 JSON file with row-numbered entries")
    parser.add_argument("--sheet", help="Sheet name; defaults to active sheet")
    parser.add_argument("--source-col", help="Source text column header for verification")
    parser.add_argument("--translation-col", help="Existing translation column header for verification")
    parser.add_argument("--verify-rows", type=int, default=3, help="Number of written rows to sample after save")
    args = parser.parse_args()

    workbook_path = Path(args.workbook).expanduser().resolve()
    results_path = Path(args.results_json).expanduser().resolve()
    result = append_columns(
        workbook_path,
        results_path,
        args.sheet,
        args.source_col,
        args.translation_col,
        args.verify_rows,
    )
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
