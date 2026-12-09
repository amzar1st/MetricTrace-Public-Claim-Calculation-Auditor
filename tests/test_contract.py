import json
import secrets
import pytest
from gltest.direct import VMContext, deploy_contract, create_address

URL='https://www.bls.gov/news.release/test.htm'
TEXT='The relevant population is all workers during 2024. The total number was 200 workers in 2024. The subset number was 50 workers in 2024.'

def request(**kw):
    return dict(audit_key=secrets.token_hex(16),claim='In 2024, 25% of all workers were in the subset.',source_url=URL,kind='PERCENTAGE',claimed_bps=2500,decimals=0,period='2024',population='all workers',metric='subset share of total workers',parent_id='',challenge_reason='',**kw)

def evidence(**kw):
    d=dict(evidence_complete=True,definition_match=True,a='50',b='200',quote_a='The subset number was 50 workers in 2024.',quote_b='The total number was 200 workers in 2024.',definition_quote='',rationale='Same population and period; subset divided by total.')
    d.update(kw);return d

@pytest.fixture
def setup():
    vm=VMContext()
    with vm.activate():
        vm.sender=create_address('alice')
        c=deploy_contract('contracts/metric_trace.py',vm)
        yield vm,c

def run(setup,ev=None,req=None):
    vm,c=setup
    vm.mock_web(URL,{'status':200,'body':TEXT})
    # gltest 0.17 decodes JSON once; the pinned runner expects JSON text on its wire.
    vm.mock_llm('.*',json.dumps(json.dumps(ev or evidence())))
    c.audit(json.dumps(req or request()))
    return json.loads(c.get_record(str(c.get_count())))

def test_supported(setup):
    r=run(setup);assert r['outcome']=='SUPPORTED';assert r['calculation']['calculated_bps']==2500

@pytest.mark.parametrize('ev,outcome',[
    ({'a':'60','quote_a':'The subset number was 60 workers in 2024.'},'INSUFFICIENT_EVIDENCE'),
    ({'a':'5'},'INSUFFICIENT_EVIDENCE'),
    ({'b':'0'},'INSUFFICIENT_EVIDENCE'),
    ({'definition_match':False,'definition_quote':'The relevant population is all workers during 2024.'},'DEFINITION_MISMATCH'),
    ({'definition_match':False,'definition_quote':'Invented conflicting definition'},'INSUFFICIENT_EVIDENCE'),
    ({'evidence_complete':False},'INSUFFICIENT_EVIDENCE'),
    ({'a':'5e1'},'INSUFFICIENT_EVIDENCE'),
])
def test_evidence_guard(setup,ev,outcome):
    assert run(setup,evidence(**ev))['outcome']==outcome

def test_calculation_mismatch(setup):
    req=request();req['claimed_bps']=3000
    assert run(setup,req=req)['outcome']=='CALCULATION_MISMATCH'

def test_growth(setup):
    req=request();req.update(kind='GROWTH',claimed_bps=-7500)
    assert run(setup,req=req)['outcome']=='SUPPORTED'

def test_challenge_immutable(setup):
    before=run(setup);req=request();req.update(parent_id='1',challenge_reason='Please review the denominator again.')
    run(setup,req=req);vm,c=setup
    assert json.loads(c.get_record('1'))==before
    req['claimed_bps']=3000
    req['audit_key']=secrets.token_hex(16)
    with pytest.raises(Exception,match='preserve'):
        c.audit(json.dumps(req))

@pytest.mark.parametrize('field,value',[('source_url','http://127.0.0.1'),('source_url','https://bls.gov.evil.com/a'),('source_url','https://user@bls.gov/a'),('claimed_bps',True),('decimals',3),('claim','short'),('period',''),('parent_id','999')])
def test_bad_inputs(setup,field,value):
    vm,c=setup;req=request();req[field]=value
    with pytest.raises(Exception):c.audit(json.dumps(req))
    assert c.get_count()==0

def test_arithmetic_boundaries(setup):
    import sys
    mod=sys.modules['_contract_metric_trace']
    assert mod.fixed('1,234.000001')==1234000001
    assert mod.calculation('PERCENTAGE',1,3,3300,0)['matches']
    assert not mod.calculation('PERCENTAGE',1,3,3300,2)['matches']
    assert mod.calculation('GROWTH',1,4,-7500,0)['matches']
    for val in ['1e3','1,00','01','NaN','1.0000001','1.']:
        with pytest.raises(Exception):mod.fixed(val)


def test_comma_format_normalization(setup):
    vm,c=setup
    text='The total number was 77,540 workers in 2022. The final number was 80,610 workers in 2023.'
    vm.mock_web(URL,{'status':200,'body':text})
    ev=evidence(a='80610',b='77540',quote_a='The final number was 80,610 workers in 2023.',quote_b='The total number was 77,540 workers in 2022.')
    vm.mock_llm('.*',json.dumps(json.dumps(ev)))
    req=request();req.update(kind='GROWTH',claimed_bps=400,decimals=1)
    c.audit(json.dumps(req))
    assert json.loads(c.get_record('1'))['outcome']=='SUPPORTED'


def test_irrelevant_fields_are_canonicalized(setup):
    import sys
    mod=sys.modules['_contract_metric_trace']
    ev=mod.normalize_evidence(evidence(definition_match=False))
    assert ev['evidence_complete'] is False
    assert all(ev[k]=='' for k in ('a','b','quote_a','quote_b'))
    assert mod.grounded_number('5','The total measured quantity was 50 units.') is False
    assert mod.grounded_number('100','The total measured quantity was 1,00 units.') is False
