import {createClient} from 'genlayer-js';
import {studionet} from 'genlayer-js/chains';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {auditTransactionSucceeded} from '../src/core.js';
const client=createClient({chain:studionet});
const config=JSON.parse(readFileSync('public/deployment.json','utf8'));
const address=config.contractAddress;
const raw=await client.request({method:'sim_getTransactionsForAddress',params:[address]});
const transactions=[];
for(const item of raw){
  const t=await client.getTransaction({hash:item.hash});
  transactions.push({hash:t.hash,from:t.from_address,to:t.to_address,status:t.statusName,execution:t.txExecutionResultName,result:t.result,resultName:t.result_name,lifecycle:t.lifecycle,acceptedExecution:auditTransactionSucceeded(t),createdAt:t.created_at,leaderOnly:t.leader_only,validators:t.num_of_initial_validators,fees:t.fees});
}
const count=Number(await client.readContract({address,functionName:'get_count',args:[],transactionHashVariant:'latest-final'}));
const records=[];
for(let i=1;i<=count;i++){
  const record=JSON.parse(await client.readContract({address,functionName:'get_record',args:[String(i)],transactionHashVariant:'latest-final'}));
  records.push({id:record.id,outcome:record.outcome,key:record.request.audit_key,parent:record.request.parent_id});
  writeFileSync(`docs/record-${i}.json`,JSON.stringify(record,null,2)+'\n');
}
const code=await client.getContractCode(address),local=readFileSync('contracts/metric_trace.py','utf8');
const evidence={checkedAt:new Date().toISOString(),network:config.network,chainId:await client.getChainId(),contract:address,sourceMatches:code===local,sourceSha256:createHash('sha256').update(local).digest('hex'),transactions,records};
writeFileSync('docs/live-evidence.json',JSON.stringify(evidence,(_,v)=>typeof v==='bigint'?v.toString():v,2)+'\n');
console.log(JSON.stringify({sourceMatches:evidence.sourceMatches,transactions:transactions.map(t=>({hash:t.hash,status:t.status,result:t.resultName,accepted:t.acceptedExecution})),records},null,2));
