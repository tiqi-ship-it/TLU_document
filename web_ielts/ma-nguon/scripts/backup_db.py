#!/usr/bin/env python3
"""Safe SQLite Online Backup, Verification, Retention & Restore utility for LexiLibre.

Uses Python's native sqlite3.Connection.backup() API so backups are atomic and safe
even while Uvicorn is actively reading/writing in WAL mode.
"""

from __future__ import annotations

import argparse
import hashlib
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
BACKEND_DIR = PROJECT_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.config import settings  # noqa: E402


def compute_sha256(file_path: Path) -> str:
    digest = hashlib.sha256()
    with file_path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def check_integrity(db_path: Path) -> tuple[bool, str]:
    conn = sqlite3.connect(str(db_path), timeout=10.0)
    try:
        row = conn.execute("PRAGMA integrity_check;").fetchone()
        result = str(row[0]) if row else "unknown"
        return result.lower() == "ok", result
    finally:
        conn.close()


def write_checksum(backup_path: Path) -> tuple[Path, str]:
    digest = compute_sha256(backup_path)
    checksum_path = backup_path.with_suffix(backup_path.suffix + ".sha256")
    checksum_path.write_text(f"{digest}  {backup_path.name}\n", encoding="utf-8")
    return checksum_path, digest


def verify_checksum(backup_path: Path) -> tuple[bool, str]:
    checksum_path = backup_path.with_suffix(backup_path.suffix + ".sha256")
    if not checksum_path.exists():
        return False, f"Missing checksum file: {checksum_path.name}"
    raw = checksum_path.read_text(encoding="utf-8").strip()
    expected = raw.split()[0].lower() if raw else ""
    actual = compute_sha256(backup_path).lower()
    if not expected or actual != expected:
        return False, f"SHA256 mismatch (expected={expected[:16]}..., actual={actual[:16]}...)"
    return True, actual


def backup_sqlite_db(
    source_db: Path,
    backup_dir: Path,
    prefix: str,
    *,
    tag: str | None = None,
) -> dict[str, str | int]:
    """Perform an online SQLite backup, run integrity check, and emit .sha256 file."""
    if not source_db.exists():
        raise FileNotFoundError(f"Source database not found: {source_db}")

    backup_dir.mkdir(parents=True, exist_ok=True)
    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    suffix = f"_{tag}" if tag else ""
    backup_path = backup_dir / f"{prefix}_{ts}{suffix}.db"
    tmp_path = backup_dir / f".{prefix}_{ts}{suffix}.db.tmp"

    if tmp_path.exists():
        tmp_path.unlink()

    src_conn = sqlite3.connect(str(source_db), timeout=15.0)
    dst_conn = sqlite3.connect(str(tmp_path), timeout=15.0)
    try:
        src_conn.backup(dst_conn, pages=256, sleep=0.01)
        dst_conn.commit()
    finally:
        dst_conn.close()
        src_conn.close()

    ok, integrity_msg = check_integrity(tmp_path)
    if not ok:
        tmp_path.unlink(missing_ok=True)
        raise RuntimeError(f"Backup failed PRAGMA integrity_check: {integrity_msg}")

    tmp_path.replace(backup_path)
    checksum_path, sha256 = write_checksum(backup_path)

    return {
        "prefix": prefix,
        "source": str(source_db),
        "backup_path": str(backup_path),
        "checksum_path": str(checksum_path),
        "size_bytes": backup_path.stat().st_size,
        "sha256": sha256,
        "integrity": integrity_msg,
    }


def apply_retention(backup_dir: Path, prefix: str, keep: int) -> list[Path]:
    """Keep the newest `keep` backups matching `<prefix>_*.db` and prune older ones."""
    if keep < 1 or not backup_dir.exists():
        return []
    candidates = sorted(
        backup_dir.glob(f"{prefix}_*.db"),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )
    removed: list[Path] = []
    for old_path in candidates[keep:]:
        checksum_path = old_path.with_suffix(old_path.suffix + ".sha256")
        old_path.unlink(missing_ok=True)
        checksum_path.unlink(missing_ok=True)
        removed.append(old_path)
    return removed


def detect_target_from_filename(backup_path: Path) -> str:
    name = backup_path.name.lower()
    if name.startswith("app_state"):
        return "app"
    if name.startswith("dictionary"):
        return "dict"
    raise ValueError(
        f"Cannot infer target DB from '{backup_path.name}'. Pass --target app or --target dict."
    )


def restore_sqlite_db(
    backup_path: Path,
    target_db: Path,
    backup_dir: Path,
    prefix: str,
    *,
    skip_checksum: bool = False,
) -> dict[str, str]:
    """Verify backup integrity/checksum, snapshot current live DB, and restore safely."""
    backup_path = backup_path.expanduser().resolve()
    if not backup_path.exists():
        raise FileNotFoundError(f"Backup file not found: {backup_path}")

    if not skip_checksum:
        checksum_path = backup_path.with_suffix(backup_path.suffix + ".sha256")
        if checksum_path.exists():
            ok_sha, msg = verify_checksum(backup_path)
            if not ok_sha:
                raise RuntimeError(f"Refusing restore: {msg}")

    ok_src, src_msg = check_integrity(backup_path)
    if not ok_src:
        raise RuntimeError(f"Refusing restore: backup failed integrity check ({src_msg})")

    pre_restore_snapshot = ""
    if target_db.exists() and target_db.stat().st_size > 0:
        snap = backup_sqlite_db(target_db, backup_dir, prefix, tag="pre_restore")
        pre_restore_snapshot = str(snap["backup_path"])

    target_db.parent.mkdir(parents=True, exist_ok=True)
    src_conn = sqlite3.connect(str(backup_path), timeout=15.0)
    dst_conn = sqlite3.connect(str(target_db), timeout=15.0)
    try:
        src_conn.backup(dst_conn, pages=256, sleep=0.01)
        dst_conn.commit()
        try:
            dst_conn.execute("PRAGMA wal_checkpoint(TRUNCATE);")
        except sqlite3.OperationalError:
            pass
    finally:
        dst_conn.close()
        src_conn.close()

    ok_dst, dst_msg = check_integrity(target_db)
    if not ok_dst:
        raise RuntimeError(f"Restored DB failed integrity check: {dst_msg}")

    return {
        "restored_from": str(backup_path),
        "target_db": str(target_db),
        "pre_restore_snapshot": pre_restore_snapshot,
        "integrity": dst_msg,
    }


def list_backups(backup_dir: Path) -> int:
    if not backup_dir.exists():
        print(f"No backup directory found at {backup_dir}")
        return 0
    files = sorted(backup_dir.glob("*.db"), key=lambda p: p.stat().st_mtime, reverse=True)
    if not files:
        print(f"No backups found in {backup_dir}")
        return 0
    for f in files:
        ok_sha, sha_msg = verify_checksum(f)
        sha_status = "SHA256 OK" if ok_sha else sha_msg
        size_mb = f.stat().st_size / (1024 * 1024)
        print(f"{f.name:44s}  {size_mb:7.2f} MB  {sha_status}")
    return 0


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="LexiLibre SQLite online backup, verify, and restore utility."
    )
    parser.add_argument(
        "--target",
        choices=["both", "app", "dict"],
        default="both",
        help="Which database(s) to back up (default: both).",
    )
    parser.add_argument(
        "--backup-dir",
        type=Path,
        default=settings.BACKUP_DIR,
        help="Directory where snapshots and .sha256 files are stored.",
    )
    parser.add_argument(
        "--keep",
        type=int,
        default=14,
        help="Number of rolling snapshots to retain per database (default: 14).",
    )
    parser.add_argument(
        "--restore",
        type=Path,
        default=None,
        help="Path to a backup .db file to restore.",
    )
    parser.add_argument(
        "--target-path",
        type=Path,
        default=None,
        help="Optional explicit target DB path when using --restore.",
    )
    parser.add_argument(
        "--skip-checksum",
        action="store_true",
        help="Skip .sha256 verification during --restore.",
    )
    parser.add_argument(
        "--verify",
        type=Path,
        default=None,
        help="Verify SHA256 checksum and PRAGMA integrity_check on a backup file.",
    )
    parser.add_argument(
        "--list",
        action="store_true",
        help="List existing backups and their checksum status.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)

    if args.list:
        return list_backups(args.backup_dir)

    if args.verify is not None:
        target = args.verify.expanduser().resolve()
        if not target.exists():
            print(f"[ERROR] Backup file not found: {target}", file=sys.stderr)
            return 1
        ok_sha, sha_msg = verify_checksum(target)
        ok_int, int_msg = check_integrity(target)
        print(f"File:      {target}")
        print(f"SHA256:    {'OK' if ok_sha else 'FAIL'} ({sha_msg})")
        print(f"Integrity: {'OK' if ok_int else 'FAIL'} ({int_msg})")
        return 0 if (ok_sha and ok_int) else 1

    if args.restore is not None:
        restore_target = args.target
        if restore_target == "both":
            restore_target = detect_target_from_filename(args.restore)
        if args.target_path is not None:
            dest_db = args.target_path.expanduser().resolve()
            prefix = "app_state" if restore_target == "app" else "dictionary"
        elif restore_target == "app":
            dest_db = settings.APP_DB_PATH
            prefix = "app_state"
        else:
            dest_db = settings.DICT_DB_PATH
            prefix = "dictionary"

        result = restore_sqlite_db(
            args.restore,
            dest_db,
            args.backup_dir,
            prefix,
            skip_checksum=args.skip_checksum,
        )
        print(f"[RESTORE OK] {result['restored_from']} -> {result['target_db']}")
        if result["pre_restore_snapshot"]:
            print(f"  Pre-restore snapshot: {result['pre_restore_snapshot']}")
        print(f"  Integrity check:      {result['integrity']}")
        return 0

    targets: list[tuple[str, Path]] = []
    if args.target in ("both", "app"):
        targets.append(("app_state", settings.APP_DB_PATH))
    if args.target in ("both", "dict"):
        targets.append(("dictionary", settings.DICT_DB_PATH))

    performed = 0
    for prefix, db_path in targets:
        if not db_path.exists():
            print(f"[SKIP] {db_path} does not exist yet.")
            continue
        info = backup_sqlite_db(db_path, args.backup_dir, prefix)
        pruned = apply_retention(args.backup_dir, prefix, args.keep)
        size_mb = int(info["size_bytes"]) / (1024 * 1024)
        print(
            f"[BACKUP OK] {prefix}: {info['backup_path']} ({size_mb:.2f} MB) | "
            f"integrity={info['integrity']} | sha256={str(info['sha256'])[:16]}..."
        )
        if pruned:
            print(f"  Pruned {len(pruned)} old snapshot(s) beyond keep={args.keep}.")
        performed += 1

    if performed == 0:
        print("[WARN] No databases were backed up.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
