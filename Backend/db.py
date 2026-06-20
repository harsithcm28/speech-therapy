import sqlite3
import os

DB_PATH = "sessions.db"


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row   # lets us access columns by name
    return conn


def init_db():
    """Create the sessions table if it doesn't exist."""
    conn = get_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            exercise    TEXT    NOT NULL,
            level       TEXT    NOT NULL,
            score       REAL    NOT NULL,
            clarity     REAL    NOT NULL,
            speed       REAL    NOT NULL,
            accuracy    REAL    NOT NULL,
            recognized  TEXT,
            passed      INTEGER NOT NULL DEFAULT 0,
            timestamp   DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()
    print("Database initialised.")


def save_session(exercise, level, score, clarity, speed, accuracy, recognized, passed):
    """Insert one attempt into the sessions table."""
    conn = get_connection()
    conn.execute("""
        INSERT INTO sessions
            (exercise, level, score, clarity, speed, accuracy, recognized, passed)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (exercise, level, score, clarity, speed, accuracy, recognized, int(passed)))
    conn.commit()
    conn.close()


def get_all_sessions():
    """Return all sessions ordered by time ascending."""
    conn = get_connection()
    rows = conn.execute("""
        SELECT id, exercise, level, score, clarity, speed, accuracy,
               recognized, passed, timestamp
        FROM sessions
        ORDER BY timestamp ASC
    """).fetchall()
    conn.close()
    return [dict(row) for row in rows]


def get_recent_sessions(limit=20):
    """Return the most recent N sessions."""
    conn = get_connection()
    rows = conn.execute("""
        SELECT id, exercise, level, score, clarity, speed, accuracy,
               recognized, passed, timestamp
        FROM sessions
        ORDER BY timestamp DESC
        LIMIT ?
    """, (limit,)).fetchall()
    conn.close()
    # Reverse so chart shows oldest → newest
    return [dict(row) for row in reversed(rows)]


def get_stats():
    """Return summary stats for the dashboard."""
    conn = get_connection()
    row = conn.execute("""
        SELECT
            COUNT(*)                          AS total_attempts,
            SUM(passed)                       AS total_passed,
            ROUND(AVG(score), 2)              AS avg_score,
            ROUND(AVG(clarity), 2)            AS avg_clarity,
            ROUND(AVG(speed), 2)              AS avg_speed,
            ROUND(AVG(accuracy), 2)           AS avg_accuracy,
            ROUND(MAX(score), 2)              AS best_score
        FROM sessions
    """).fetchone()
    conn.close()
    return dict(row) if row else {}