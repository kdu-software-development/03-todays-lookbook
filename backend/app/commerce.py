"""Public listed-price snapshots. Expired/missing/out-of-stock offers fail closed."""
import json
from .clothing_catalog import read_catalog
from datetime import datetime, timezone
from pathlib import Path
CATALOG = json.loads((Path(__file__).parent / 'data' / 'shopping.json').read_text(encoding='utf-8'))

def price_summary(item_ids, budget='any', now=None):
    now = now or datetime.now(timezone.utc)
    fresh = datetime.fromisoformat(CATALOG['checkedAt']) <= now < datetime.fromisoformat(CATALOG['validUntil'])
    rows = []
    for item_id in dict.fromkeys(item_ids):
        offers = [p for p in CATALOG['products'] if item_id in p['itemIds'] and p['listed'] and fresh]
        offer = min(offers, key=lambda p: p['amount']) if offers else None
        rows.append(dict(itemId=item_id, productId=offer['id'] if offer else None, amount=offer['amount'] if offer else None))
    complete = bool(rows) and all(row['amount'] is not None for row in rows)
    subtotal = sum(row['amount'] or 0 for row in rows)
    return dict(status='COMPLETE' if complete else 'PARTIAL' if subtotal else 'UNVERIFIED', subtotal=subtotal,
                total=subtotal if complete else None, covered=sum(row['amount'] is not None for row in rows), count=len(rows),
                withinBudget=(subtotal <= int(budget)) if complete and budget != 'any' else None,
                scope='CLOTHING_ITEMS', relationship='ALTERNATIVE', checkedAt=CATALOG['checkedAt'], validUntil=CATALOG['validUntil'], items=rows)

def candidate_prices(candidate, budget='any', now=None):
    return price_summary(list(dict.fromkeys(i['id'] for i in candidate['items'])), budget, now)


EXACT_CATALOG = read_catalog()
def exact_candidate_prices(candidate, budget='any', now=None):
    now = now or datetime.now(timezone.utc)
    item_ids = list(dict.fromkeys(i['id'] for i in candidate['items']))
    rows = []
    products = read_catalog()['products']
    for item_id in item_ids:
        offers = [p for p in products if item_id in p['itemIds'] and p['listed'] and datetime.fromisoformat(p['checkedAt']) <= now < datetime.fromisoformat(p['validUntil'])]
        offer = min(offers, key=lambda p:p['amount']) if offers else None
        rows.append(dict(itemId=item_id,productId=offer['id'] if offer else None,amount=offer['amount'] if offer else None))
    complete = bool(rows) and all(r['amount'] is not None for r in rows)
    subtotal = sum(r['amount'] or 0 for r in rows)
    return dict(status='COMPLETE' if complete else 'PARTIAL' if subtotal else 'UNVERIFIED',subtotal=subtotal,total=subtotal if complete else None,covered=sum(r['amount'] is not None for r in rows),count=len(rows),withinBudget=subtotal<=int(budget) if complete and budget!='any' else None,scope='CLOTHING_ITEMS',relationship='EXACT_STYLE',items=rows)
