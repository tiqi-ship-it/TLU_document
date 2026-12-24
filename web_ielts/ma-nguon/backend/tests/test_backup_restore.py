"""End-to-end verification of scripts/backup_db.py online SQLite backup, SHA-256
checksum verification, PRAGMA integrity_check, --restore recovery, pre-restore
safety snapshot creation, and tamper refusal — strictly on isolated tmp_path DBs.
"""

from __future__ import annotations

import hashlib
import os
import sqlite3
import subprocess
import sys
from pathlib import Path

from app.db.migrations import init_app_state_db, init_dictionary_db

FORUM_ROOT = Path(__file__).resolve().parents[2]
BACKUP_SCRIPT = FORUM_ROOT / "scripts" / "backup_db.py"


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def _seed_isolated_databases(data_dir: Path) -> tuple[Path, Path]:
    data_dir.mkdir(parents=True, exist_ok=True)
    app_db_path = data_dir / "app_state.db"
    dict_db_path = data_dir / "dictionary.db"

    aconn = sqlite3.connect(str(app_db_path))
    try:
        init_app_state_db(aconn)
        aconn.execute(
            """
            INSERT INTO users (id, email, username, display_name, password_hash)
            VALUES ('u-1', 'backup@example.com', 'backup_user', 'Backup Tester', '$argon2id$dummy')
            """
        )
        aconn.execute(
            """
            INSERT INTO favorites (user_id, headword, headword_norm, language_pair, personal_note)
            VALUES ('u-1', 'ephemeral', 'ephemeral', 'en-vi', 'Ghi chú tiếng Việt quan trọng')
            """
        )
        aconn.execute(
            """
            INSERT INTO search_history (user_id, query, headword_norm, language_pair, found, lookup_count)
            VALUES ('u-1', 'ephemeral', 'ephemeral', 'en-vi', 1, 3)
            """
        )
        aconn.commit()
    finally:
        aconn.close()

    dconn = sqlite3.connect(str(dict_db_path))
    try:
        init_dictionary_db(dconn)
        dconn.execute(
            """
            INSERT INTO entries (headword, headword_norm, language_pair, entry_type, word_count, primary_source)
            VALUES ('ephemeral', 'ephemeral', 'en-vi', 'word', 1, 'qa_seed')
            """
        )
        dconn.commit()
    finally:
        dconn.close()

    return app_db_path, dict_db_path


def _run_backup_cli(args: list[str], data_dir: Path) -> subprocess.CompletedProcess[str]:
    env = os.environ.copy()
    env["VOCAB_DATA_DIR"] = str(data_dir)
    return subprocess.run(
        [sys.executable, str(BACKUP_SCRIPT), *args],
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )


def test_backup_checksum_integrity_mutate_restore_and_pre_restore_snapshot(
    tmp_path: Path,
) -> None:
    """Run scripts/backup_db.py against isolated tmp_path DBs, verify .db + .sha256 +
    PRAGMA integrity_check == ok, mutate live DB, run --restore, and verify full
    restoration plus creation of a pre-restore safety snapshot.
    """
    data_dir = tmp_path / "isolated_data"
    backup_dir = tmp_path / "isolated_backups"
    app_db_path, dict_db_path = _seed_isolated_databases(data_dir)

    # 1. Run online backup for both isolated DBs
    res_bk = _run_backup_cli(
        ["--target", "both", "--backup-dir", str(backup_dir)],
        data_dir,
    )
    assert res_bk.returncode == 0, f"Backup CLI failed:\nSTDOUT:\n{res_bk.stdout}\nSTDERR:\n{res_bk.stderr}"

    app_backups = sorted(backup_dir.glob("app_state_*.db"))
    dict_backups = sorted(backup_dir.glob("dictionary_*.db"))
    assert len(app_backups) == 1
    assert len(dict_backups) == 1

    app_backup = app_backups[0]
    dict_backup = dict_backups[0]

    # 2. Verify .sha256 files match actual SHA-256 AND PRAGMA integrity_check == 'ok'
    for bk_file in (app_backup, dict_backup):
        sha_file = bk_file.with_suffix(bk_file.suffix + ".sha256")
        assert sha_file.is_file(), f"Missing checksum file {sha_file}"
        expected_hash = sha_file.read_text(encoding="utf-8").strip().split()[0].lower()
        assert expected_hash == _sha256(bk_file).lower()

        conn = sqlite3.connect(str(bk_file))
        try:
            integrity = conn.execute("PRAGMA integrity_check;").fetchone()[0]
            assert str(integrity).lower() == "ok"
        finally:
            conn.close()

        # Also check CLI --verify
        res_ver = _run_backup_cli(["--verify", str(bk_file)], data_dir)
        assert res_ver.returncode == 0, f"--verify failed: {res_ver.stdout} {res_ver.stderr}"
        assert "SHA256:    OK" in res_ver.stdout
        assert "Integrity: OK" in res_ver.stdout

    # 3. Mutate live isolated app_state.db (wipe favorites & insert corrupted/unexpected row)
    aconn = sqlite3.connect(str(app_db_path))
    try:
        aconn.execute("DELETE FROM favorites")
        aconn.execute("DELETE FROM search_history")
        aconn.execute(
            """
            INSERT INTO users (id, email, username, display_name, password_hash)
            VALUES ('u-mutated', 'mutated@example.com', 'mutated_user', 'Mutated', '$argon2id$mut')
            """
        )
        aconn.commit()
        assert aconn.execute("SELECT COUNT(*) FROM favorites").fetchone()[0] == 0
        assert aconn.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 2
    finally:
        aconn.close()

    # 4. Run --restore against isolated app_state.db
    res_restore = _run_backup_cli(
        [
            "--restore",
            str(app_backup),
            "--backup-dir",
            str(backup_dir),
            "--target",
            "app",
        ],
        data_dir,
    )
    assert res_restore.returncode == 0, (
        f"Restore CLI failed:\nSTDOUT:\n{res_restore.stdout}\nSTDERR:\n{res_restore.stderr}"
    )
    assert "[RESTORE OK]" in res_restore.stdout

    # 5. Verify original rows are fully restored & mutated row is gone
    aconn = sqlite3.connect(str(app_db_path))
    try:
        assert str(aconn.execute("PRAGMA integrity_check;").fetchone()[0]).lower() == "ok"
        users = aconn.execute("SELECT id, username FROM users").fetchall()
        assert users == [("u-1", "backup_user")]
        favs = aconn.execute("SELECT headword_norm, personal_note FROM favorites").fetchall()
        assert favs == [("ephemeral", "Ghi chú tiếng Việt quan trọng")]
        hist = aconn.execute("SELECT headword_norm, lookup_count FROM search_history").fetchall()
        assert hist == [("ephemeral", 3)]
    finally:
        aconn.close()

    # 6. Verify pre-restore safety snapshot was created and contains the pre-restore mutated state
    pre_restore_snaps = sorted(backup_dir.glob("app_state_*_pre_restore.db"))
    assert len(pre_restore_snaps) == 1, f"Expected 1 pre-restore snapshot, found {pre_restore_snaps}"
    pre_snap = pre_restore_snaps[0]
    assert pre_snap.with_suffix(pre_snap.suffix + ".sha256").is_file()
    pconn = sqlite3.connect(str(pre_snap))
    try:
        assert str(pconn.execute("PRAGMA integrity_check;").fetchone()[0]).lower() == "ok"
        mut_users = {r[0] for r in pconn.execute("SELECT id FROM users").fetchall()}
        assert "u-mutated" in mut_users
    finally:
        pconn.close()


def test_restore_refuses_tampered_checksum_backup(tmp_path: Path) -> None:
    """If a backup file's SHA-256 checksum mismatches, --restore MUST refuse to overwrite live DB."""
    data_dir = tmp_path / "tamper_data"
    backup_dir = tmp_path / "tamper_backups"
    app_db_path, _ = _seed_isolated_databases(data_dir)

    res_bk = _run_backup_cli(
        ["--target", "app", "--backup-dir", str(backup_dir)],
        data_dir,
    )
    assert res_bk.returncode == 0
    backup_file = sorted(backup_dir.glob("app_state_*.db"))[0]
    sha_file = backup_file.with_suffix(backup_file.suffix + ".sha256")

    # Tamper with checksum file
    sha_file.write_text(f"{'0' * 64}  {backup_file.name}\n", encoding="utf-8")

    res_restore = _run_backup_cli(
        ["--restore", str(backup_file), "--backup-dir", str(backup_dir), "--target", "app"],
        data_dir,
    )
    assert res_restore.returncode != 0
    assert "mismatch" in (res_restore.stderr + res_restore.stdout).lower()

    # Verify live DB untouched & intact
    conn = sqlite3.connect(str(app_db_path))
    try:
        assert str(conn.execute("PRAGMA integrity_check;").fetchone()[0]).lower() == "ok"
        assert conn.execute("SELECT COUNT(*) FROM favorites").fetchone()[0] == 1
    finally:
        conn.close()
