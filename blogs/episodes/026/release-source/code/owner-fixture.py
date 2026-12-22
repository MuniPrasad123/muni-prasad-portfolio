"""Exercise the supplied owner-scoped SELECT with synthetic records."""
from pathlib import Path
import sqlite3

query = Path(__file__).with_name('example.txt').read_text(encoding='utf-8')
with sqlite3.connect(':memory:') as db:
    db.execute('CREATE TABLE appointment(id INT, tenant_id INT, patient_id INT, appointment_at TEXT)')
    db.executemany('INSERT INTO appointment VALUES (?, ?, ?, ?)', [
        (1, 10, 7, 'synthetic slot A'), (2, 10, 8, 'synthetic slot B'),
        (1, 20, 7, 'synthetic slot C'),
    ])

    def read(record, tenant, patient):
        return db.execute(query, {
            'requested_id': record, 'tenant_from_principal': tenant, 'subject_from_principal': patient,
        }).fetchall()

    assert read(1, 10, 7) == [(1, 'synthetic slot A')]
    assert read(2, 10, 7) == []
    assert read(1, 20, 8) == []
    assert read(1, 20, 7) == [(1, 'synthetic slot C')]
    assert read(99, 10, 7) == []
print('PASS: correct owner, wrong owner, tenant-scoped ID collision, and missing record.')
