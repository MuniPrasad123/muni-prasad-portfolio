"""Verify local intent deduplication with a synthetic SQLite transaction."""
import sqlite3

with sqlite3.connect(':memory:') as db:
    db.executescript('''
        CREATE TABLE refund_inbox(event_id TEXT PRIMARY KEY NOT NULL);
        CREATE TABLE refund_intent(operation_id TEXT PRIMARY KEY NOT NULL);
    ''')

    def handle(event_id, operation_id, fail=False):
        with db:
            new_event = db.execute('''
                INSERT INTO refund_inbox(event_id) VALUES (?)
                ON CONFLICT DO NOTHING RETURNING event_id
            ''', (event_id,)).fetchone()
            if new_event:
                if fail:
                    raise RuntimeError('synthetic failure before commit')
                db.execute('INSERT INTO refund_intent VALUES (?) ON CONFLICT DO NOTHING', (operation_id,))

    try:
        handle('event-1', 'return-1', fail=True)
    except RuntimeError:
        assert db.execute('SELECT count(*) FROM refund_inbox').fetchone() == (0,)
    handle('event-1', 'return-1')
    handle('event-1', 'return-1')
    handle('event-2', 'return-1')
    assert db.execute('SELECT operation_id FROM refund_intent').fetchall() == [('return-1',)]
print('PASS: rollback, event redelivery, and distinct event IDs for one refund operation.')
