export const roots=['census.gov','bls.gov','ons.gov.uk','worldbank.org','ec.europa.eu','who.int','example.com'];
export function percentage(value){
  if(!/^-?(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(value))throw Error('Enter a percentage with up to two decimal places.');
  const decimals=(value.split('.')[1]||'').length;
  const bps=Number(value.replace('.',''))*10**(2-decimals);
  if(!Number.isSafeInteger(bps)||Math.abs(bps)>1e9)throw Error('Percentage is outside the supported range.');
  return {claimed_bps:bps,decimals};
}
export function validateSource(value){
  const u=new URL(value);
  if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||!roots.some(h=>u.hostname===h||u.hostname.endsWith('.'+h)))throw Error('Use an HTTPS HTML report from a supported source, without fragments, ports or credentials.');
  return u.href;
}
export function requestFrom(form){
  const req=Object.fromEntries(new FormData(form));
  const parsed=percentage(req.percentage); delete req.percentage;
  if(req.claim.trim().length<10)throw Error('Describe the complete claim, including the percentage.');
  req.source_url=validateSource(req.source_url);
  return {...req,...parsed};
}
export const labels={SUPPORTED:'Supported',DEFINITION_MISMATCH:'Definition mismatch',CALCULATION_MISMATCH:'Calculation mismatch',INSUFFICIENT_EVIDENCE:'Insufficient evidence'};
export function formatPercent(bps,decimals){return (Number(bps)/100).toLocaleString(undefined,{minimumFractionDigits:decimals??0,maximumFractionDigits:decimals??2})+'%';}
export function auditTransactionSucceeded(tx){
  const status=tx.statusName||String(tx.status);
  const result=tx.result_name||tx.resultName;
  const agrees=result==='MAJORITY_AGREE'||Number(tx.result)===1||tx.lifecycle?.outcome==='accepted';
  const dissent=tx.lifecycle?.outcome&&tx.lifecycle.outcome!=='accepted';
  return ['ACCEPTED','FINALIZED'].includes(status)&&tx.txExecutionResultName==='FINISHED_WITH_RETURN'&&agrees&&!dissent;
}
export async function trackTransaction(client,hash,onState,{attempts=100,delay=8000,pause=ms=>new Promise(r=>setTimeout(r,ms)),successful}={}){
  for(let i=0;i<attempts;i++){
    const tx=await client.getTransaction({hash});
    const status=tx.statusName||String(tx.status);
    onState(status,tx);
    if(['FINALIZED','ACCEPTED','UNDETERMINED','CANCELED','CANCELLED','REJECTED'].includes(status)){
      if(!successful(tx))throw Object.assign(Error('Transaction execution failed: '+status+' / '+(tx.txExecutionResultName||'unknown result')+' / '+(tx.result_name||tx.resultName||tx.lifecycle?.outcome||'no accepted consensus')),{terminal:true});
      return tx;
    }
    await pause(delay);
  }
  throw Error('Still pending. Resume tracking this transaction; do not submit a duplicate.');
}
