import argparse
import sqlite3
from pathlib import Path


DEFAULT_DB = Path(__file__).resolve().parents[1] / "terms" / "ro_search_index_current.sqlite"

LAYER_PRIORITY = {
    "ui_system": 0,
    "feature_event": 1,
    "entity": 2,
    "map_feature": 3,
    "skill_combat": 4,
    "candidate_core": 5,
    "quest_dialog": 6,
    "cosmetic_social": 7,
    "achievement_collectible": 8,
    "life_food": 9,
}


def row_score(row, query):
    score = 100
    q = query.lower()
    values = [row["zh"], row["en"], row["th"], row["id"]]
    lowered = [(v or "").lower() for v in values]
    if q in lowered:
        score -= 60
    elif any(v.startswith(q) for v in lowered):
        score -= 35
    elif any(q in v for v in lowered):
        score -= 20
    score += LAYER_PRIORITY.get(row["draft_layer"] or "", 20)
    if row["looks_long_text"]:
        score += 10
    return score


def search(con, query, limit):
    con.row_factory = sqlite3.Row
    cur = con.cursor()
    like = f"%{query}%"
    rows = cur.execute(
        """
        select source_row, key, zh, en, th, id, draft_layer, has_placeholder, looks_long_text
        from terms
        where zh = ? or en = ? or th = ? or id = ?
           or zh like ? or en like ? or th like ? or id like ?
        """,
        (query, query, query, query, like, like, like, like),
    ).fetchall()
    rows = sorted(rows, key=lambda r: row_score(r, query))
    return rows[:limit]


def print_row(row):
    print(f"- zh: {row['zh'] or ''}")
    print(f"  en: {row['en'] or ''}")
    print(f"  th: {row['th'] or ''}")
    print(f"  id: {row['id'] or ''}")
    print(f"  key: {row['key'] or ''}")
    print(f"  layer: {row['draft_layer'] or ''}")
    print(f"  source_row: {row['source_row']}")


def main():
    parser = argparse.ArgumentParser(description="Query the current RO localization termbase.")
    parser.add_argument("terms", nargs="+", help="Terms to search, such as Guild, Gold Heist, 精英怪")
    parser.add_argument("--db", default=str(DEFAULT_DB), help="Path to ro_search_index_current.sqlite")
    parser.add_argument("--limit", type=int, default=8, help="Maximum matches per term")
    args = parser.parse_args()

    db = Path(args.db)
    if not db.exists():
        raise SystemExit(f"Termbase not found: {db}")

    con = sqlite3.connect(db)
    for term in args.terms:
        print(f"\n## {term}")
        rows = search(con, term, args.limit)
        if not rows:
            print("(no match)")
            continue
        for row in rows:
            print_row(row)


if __name__ == "__main__":
    main()
