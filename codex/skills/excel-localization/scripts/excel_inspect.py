# -*- coding: utf-8 -*-
"""Inspect an Excel workbook for localization processing.

Outputs UTF-8 JSON to stdout. Designed for Windows paths with Unicode text.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from openpyxl import load_workbook


def cell_text(value: Any) -> str:
    if value is None:
        return ""
    return str(value)


def inspect_workbook(path: Path, sheet_name: str | None, sample_size: int) -> dict[str, Any]:
    workbook = load_workbook(path, read_only=True, data_only=False)
    try:
        worksheet = workbook[sheet_name] if sheet_name else workbook.active
        max_row = worksheet.max_row or 0
        max_column = worksheet.max_column or 0

        # Some generated workbooks cache an incorrect A1-only dimension even
        # though sheet XML contains many rows. Recover before reporting empty.
        dimension_recovered = False
        if max_row <= 1 and max_column <= 1 and hasattr(worksheet, "reset_dimensions"):
            worksheet.reset_dimensions()
            worksheet.calculate_dimension(force=True)
            max_row = worksheet.max_row or 0
            max_column = worksheet.max_column or 0
            dimension_recovered = True

        headers = [cell_text(worksheet.cell(row=1, column=col).value) for col in range(1, max_column + 1)]

        sample_rows: list[dict[str, Any]] = []
        last_sample_row = min(max_row, sample_size + 1)
        for row_index in range(2, last_sample_row + 1):
            values = [cell_text(worksheet.cell(row=row_index, column=col).value) for col in range(1, max_column + 1)]
            sample_rows.append({"row": row_index, "values": values})

        empty_columns = []
        for col in range(1, max_column + 1):
            if all(cell_text(worksheet.cell(row=row, column=col).value) == "" for row in range(1, min(max_row, sample_size + 1) + 1)):
                empty_columns.append(col)

        empty_sample_rows = [
            item["row"]
            for item in sample_rows
            if all(value == "" for value in item["values"])
        ]

        return {
            "path": str(path),
            "sheet_names": workbook.sheetnames,
            "active_sheet": worksheet.title,
            "max_row": max_row,
            "max_column": max_column,
            "dimension_recovered": dimension_recovered,
            "headers": headers,
            "sample_rows": sample_rows,
            "empty_columns_in_sample": empty_columns,
            "empty_rows_in_sample": empty_sample_rows,
        }
    finally:
        workbook.close()


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="Inspect a localization Excel workbook.")
    parser.add_argument("workbook", help="Path to .xlsx workbook")
    parser.add_argument("--sheet", help="Sheet name; defaults to active sheet")
    parser.add_argument("--sample-size", type=int, default=15, help="Number of data rows to sample")
    args = parser.parse_args()

    path = Path(args.workbook).expanduser().resolve()
    result = inspect_workbook(path, args.sheet, args.sample_size)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
