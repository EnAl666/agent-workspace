# Excel Localization Rules

- Windows workspace; paths may contain Chinese characters.
- Use PowerShell-compatible commands and quote paths.
- Use `openpyxl` for `.xlsx` with Unicode content.
- Do not use CSV/TSV intermediates for Thai, Chinese, Korean, Japanese, Indonesian, or Portuguese content.
- Always preserve the original workbook and write a new file.
- Always reopen the written workbook and verify row alignment with source rows.
- When generating review output, no-issue rows should leave revision/comment cells empty rather than writing placeholders.
