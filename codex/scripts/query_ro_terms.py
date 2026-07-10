import json
import sqlite3


DB = r"D:\PM文件\Codex\memory\terms\ro_search_index_current.sqlite"
TERMS = [
    "民族服装",
    "泰国民族服装",
    "菲律宾民族服装",
    "印尼民族服装",
    "新马民族服装",
    "泰国民族服饰箱",
    "菲律宾民族服饰箱",
    "印尼民族服饰箱",
    "新马民族服饰箱",
    "民族服装一·泰国",
    "民族服装二·菲律宾",
    "民族服装三·印尼",
    "民族服装四·新马",
]


conn = sqlite3.connect(DB)
conn.row_factory = sqlite3.Row
tables = [row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")]

for table in tables:
    columns = [row["name"] for row in conn.execute(f'PRAGMA table_info("{table}")')]
    source_columns = [name for name in columns if name.lower() in {"zh", "source", "chinese", "term", "source_text"}]
    if not source_columns:
        continue
    source_column = source_columns[0]
    clauses = " OR ".join(f'"{source_column}" = ?' for _ in TERMS)
    rows = conn.execute(
        f'SELECT * FROM "{table}" WHERE {clauses}',
        TERMS,
    ).fetchall()
    if rows:
        print(json.dumps({"table": table, "matches": [dict(row) for row in rows]}, ensure_ascii=False, indent=2))
