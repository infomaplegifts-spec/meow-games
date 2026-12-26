"""Exact finite-window streak probabilities, assuming independent draws with replacement."""
import csv, json
from pathlib import Path
base=Path(__file__).resolve().parent
def at_least_one(p, k, rounds):
    # Unabsorbed probability mass by trailing streak length.
    live=[1.0]+[0.0]*(k-1)
    for _ in range(rounds):
        live=[(1-p)*sum(live)]+[p*x for x in live[:-1]]
    return max(0.0,1-sum(live))
entries=list(csv.DictReader((base/'distribution.csv').read_text().splitlines()))
zero=sum(float(e['probability']) for e in entries if float(e['multiplier'])==0)
loss=sum(float(e['probability']) for e in entries if float(e['multiplier'])<1)
results={k:{'per_round':v, 'first_10':v**10, 'one_run_10_in_100':at_least_one(v,10,100), 'one_run_15_in_100':at_least_one(v,15,100)} for k,v in [('zero',zero),('net_loss',loss)]}
assert abs(at_least_one(.5,2,3)-.375)<1e-12
(base/'streaks.json').write_text(json.dumps(results,indent=2))
print(results)
