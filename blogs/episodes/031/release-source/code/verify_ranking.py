"""Run the portable window query against an in-memory, synthetic dataset."""
from pathlib import Path
import sqlite3

query = Path(__file__).with_name('example.txt').read_text(encoding='utf-8')
with sqlite3.connect(':memory:') as db:
    db.execute('CREATE TABLE product_sales(category TEXT, product_id INT, sales INT)')
    db.executemany('INSERT INTO product_sales VALUES (?, ?, ?)', [
        ('shoe', 3, 100), ('shoe', 1, 100), ('shoe', 2, 100), ('shoe', 4, 100),
        ('book', 5, 10), ('book', 6, 5),
    ])
    rows = sorted(db.execute(query))
    assert rows == [('book', 5, 10), ('book', 6, 5),
                    ('shoe', 1, 100), ('shoe', 2, 100), ('shoe', 3, 100)], rows
    db.execute('DELETE FROM product_sales')
    assert not list(db.execute(query))
print('PASS: top three per category, stable ties, small category, empty input')
