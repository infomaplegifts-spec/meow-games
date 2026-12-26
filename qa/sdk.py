"""Optional adapter. Run in the pinned math-sdk environment from the studio root.
Give the path of a local, trusted SDK checkout as the first argument.
"""
import json, sys, subprocess
from pathlib import Path
revision="d2c07b3bed8091e4c13eda3dbd1a99bc4269132a"
sdk=Path(sys.argv[1]).resolve()
if subprocess.check_output(['git','-C',str(sdk),'rev-parse','HEAD'],text=True).strip()!=revision:
    raise SystemExit("Check SDK revision. Expected "+revision)
sys.path.insert(0,str(sdk))
import utils.rgs_verification as verify
dist, values, weight, lo, hi=verify.verify_lookup_format('math/lookUpTable_base_0.csv')
actual, count=verify.verify_books_and_payout_mults('math/books_base.jsonl.zst')
verify.compare_payout_values(actual,values)
stats=verify.get_lut_statistics('base',dist,1,values,weight,lo,hi,len(actual))
stats.name='base'
verify.verify_studio_limits([stats])
results=dict(sdk_revision=revision,events=count,submission=verify.verify_submission_limits([stats]),
    risk=verify.get_risk_failures(stats),measures={k:v for k,v in vars(stats).items() if type(v) not in (dict,list) and len(str(v))<100})
Path('qa/sdk-recheck.json').write_text(json.dumps(results,indent=2))
assert not results['submission'] and not results['risk']
