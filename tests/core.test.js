import {test} from 'node:test';
import assert from 'node:assert/strict';
import {percentage,validateSource,trackTransaction,auditTransactionSucceeded,formatPercent} from '../src/core.js';
test('percentages preserve stated precision and negative growth',()=>{
  assert.deepEqual(percentage('4.0'),{claimed_bps:400,decimals:1});
  assert.deepEqual(percentage('-7.25'),{claimed_bps:-725,decimals:2});
  for(const v of ['1e3','NaN','4.001','',' 4','01'])assert.throws(()=>percentage(v));
});
test('only supported HTTPS report URLs are accepted',()=>{
  assert.equal(validateSource('https://www.bls.gov/a'),'https://www.bls.gov/a');
  for(const v of ['http://bls.gov','https://bls.gov.evil.org','https://user@bls.gov/a','https://127.0.0.1','https://bls.gov:8080/a','https://bls.gov/a#frag'])assert.throws(()=>validateSource(v));
});
const ok=tx=>['ACCEPTED','FINALIZED'].includes(tx.statusName)&&tx.txExecutionResultName==='FINISHED_WITH_RETURN';
test('pending becomes successful only with a successful execution result',async()=>{
  const states=[];const queue=[{statusName:'PENDING'},{statusName:'PROPOSING'},{statusName:'ACCEPTED',txExecutionResultName:'FINISHED_WITH_RETURN'}];
  await trackTransaction({getTransaction:async()=>queue.shift()},'0xhash',s=>states.push(s),{pause:async()=>{},successful:ok});
  assert.deepEqual(states,['PENDING','PROPOSING','ACCEPTED']);
});
test('accepted revert is a terminal failure',async()=>{
  await assert.rejects(trackTransaction({getTransaction:async()=>({statusName:'ACCEPTED',txExecutionResultName:'ROLLBACK'})},'hash',()=>{},{successful:ok}),e=>e.terminal===true);
});
test('pending timeout remains resumable and never submits again',async()=>{
  let reads=0;await assert.rejects(trackTransaction({getTransaction:async()=>{reads++;return {statusName:'PENDING'};}},'hash',()=>{},{attempts:2,pause:async()=>{},successful:ok}),/Resume tracking/);assert.equal(reads,2);
});
test('network errors propagate without a terminal failure claim',async()=>{
  await assert.rejects(trackTransaction({getTransaction:async()=>{throw Error('offline');}},'hash',()=>{},{successful:ok}),/offline/);
});

test('finalization with majority disagreement is never a successful audit',()=>{
  const tx={statusName:'FINALIZED',txExecutionResultName:'FINISHED_WITH_RETURN',result:2,result_name:'MAJORITY_DISAGREE',lifecycle:{state:'finalized',outcome:'undetermined'}};
  assert.equal(auditTransactionSucceeded(tx),false);
  assert.equal(auditTransactionSucceeded({...tx,result:1,result_name:'MAJORITY_AGREE',lifecycle:{outcome:'accepted'}}),true);
  assert.equal(auditTransactionSucceeded({statusName:'FINALIZED',txExecutionResultName:'FINISHED_WITH_RETURN'}),false);
  assert.equal(formatPercent(400,1),'4.0%');
});
