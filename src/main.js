import {createAccount,createClient} from 'genlayer-js';
import {studionet} from 'genlayer-js/chains';
import {generatePrivateKey} from 'viem/accounts';
import {requestFrom,labels,formatPercent,trackTransaction,auditTransactionSucceeded} from './core.js';
import './style.css';
const $=s=>document.querySelector(s);
const storageKey=name=>`metrictrace.${config?.chainId}.${config?.contractAddress?.toLowerCase()}.${name}`;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
let config,client,account,selected,activeHash,busy=false;
let page=0;
const readClient=createClient({chain:studionet});
const example={claim:'US real median household income increased by 4.0% from 2022 to 2023.',source_url:'https://www.census.gov/library/publications/2024/demo/p60-282.html',kind:'GROWTH',percentage:'4.0',period:'2022 to 2023',population:'United States households',metric:'Real median household income, both years expressed in 2023 inflation-adjusted US dollars'};
$('#app').innerHTML=`
<header><a class="brand" href="/"><img src="/logo.svg" alt="" width="34" height="34">MetricTrace<span class="beta">STUDIONET</span></a><nav aria-label="Main navigation"><button class="nav active" data-view="audit">Audit a claim</button><button class="nav" data-view="records">Evidence records</button><button class="nav" data-view="method">Methodology</button></nav><button id="account" class="outline">Use browser test account</button></header>
<main><section class="view" id="audit-view"><div class="hero"><div><p class="eyebrow">PUBLIC CLAIM CALCULATION AUDITOR</p><h1>A real source.<br>A reliable <em>claim?</em></h1><p class="intro">Follow the numbers from headline to source. Check the definition, reconstruct the calculation, and leave an evidence trail anyone can inspect.</p><div class="pills"><span>Source-grounded</span><span>Exact arithmetic</span><span>Validator consensus</span></div></div><aside class="hero-note"><span class="smallcaps">THE GAP WE CHECK</span><p>“Up by 25%”</p><div class="mini-equation"><span>125 − 100</span><hr><span>100</span></div><span class="times">× 100 = <strong>25%</strong></span><div class="note-bottom">The arithmetic is only half the story.<br>Same period? Same population? Same definition?</div></aside></div>
<div class="workspace"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">NEW AUDIT</span><h2>Put a statistic to the test.</h2></div><button class="text-button" id="example">Load Census example</button></div>
<form id="audit-form"><label>The public claim<textarea required name="claim" maxlength="1000" minlength="10" rows="3" placeholder="State the claim, including its percentage and who or what it describes."></textarea></label><label>Cited HTML report<input required type="url" name="source_url" placeholder="https://www.census.gov/…"><small>Supported: Census, BLS, ONS, World Bank, European Commission, WHO. Example.com is available for missing-evidence tests.</small></label><div class="grid two"><label>Calculation<select name="kind"><option value="GROWTH">Growth · (final − baseline) / baseline</option><option value="PERCENTAGE">Percentage · subset / total</option></select></label><label>Claimed percentage<input required name="percentage" inputmode="decimal" placeholder="e.g. 4.0"><small>Preserve the claim's decimal precision.</small></label></div><div class="section-rule">DEFINE WHAT THE CLAIM MEANS</div><div class="grid two"><label>Period<input required maxlength="240" name="period" placeholder="e.g. 2022 to 2023"></label><label>Population<input required maxlength="240" name="population" placeholder="e.g. US households"></label></div><label>Metric, units and denominator<input required maxlength="240" name="metric" placeholder="e.g. real median income, constant dollars; 2022 baseline"></label><div id="challenge-fields" hidden><label>Challenging record<input name="parent_id" readonly></label><label>Reason for challenge<textarea maxlength="1000" name="challenge_reason" rows="2"></textarea></label><button type="button" class="text-button" id="cancel-challenge">Cancel challenge</button></div><div class="submit-row"><button class="primary" type="submit" id="submit">Prepare Studio transaction</button><span>Public evidence. Development network.<br>No MetaMask required.</span></div></form><section id="studio-request" hidden><h3>Send with Studio’s built-in wallet</h3><p>Open the contract in Studio, select <strong>audit</strong>, paste the request below into <strong>request_json</strong>, and send. Then paste its transaction hash in the tracker.</p><textarea id="request-json" rows="6" readonly aria-label="Studio request JSON"></textarea><div class="record-actions"><button id="copy-request" class="outline">Copy request JSON</button><a id="open-studio" class="primary" target="_blank" rel="noopener">Open contract in Studio</a></div></section></section>
<aside class="side"><section class="panel status-panel"><span class="eyebrow">NETWORK & TRANSACTION</span><h3 id="network-status">Checking Studionet…</h3><p id="connection-detail">Reading deployment configuration.</p><div id="account-detail"></div><div id="tx-status" role="status" aria-live="polite">No transaction submitted.</div><div id="tx-link"></div><form id="track-form"><label>Studio transaction hash<input id="studio-hash" pattern="0x[0-9a-fA-F]{64}" placeholder="0x…" required></label><button class="outline" type="submit">Track Studio transaction</button></form><button class="outline" id="resume" hidden>Resume tracking</button><a id="contract-link" target="_blank" rel="noopener">View contract in Studio</a></section><section class="panel outcomes"><span class="eyebrow">FOUR POSSIBLE FINDINGS</span><div><i class="dot green"></i><strong>Supported</strong><p>Definitions and calculation agree.</p></div><div><i class="dot amber"></i><strong>Definition mismatch</strong><p>A documented scope or meaning differs.</p></div><div><i class="dot red"></i><strong>Calculation mismatch</strong><p>The grounded numbers don't add up.</p></div><div><i class="dot gray"></i><strong>Insufficient evidence</strong><p>The report cannot establish the result.</p></div></section></aside></div><section id="latest" hidden class="panel record-detail"></section></section>
<section class="view" id="records-view" hidden><div class="page-heading"><p class="eyebrow">THE PUBLIC EVIDENCE TRAIL</p><h1>Every finding,<br><em>open to scrutiny.</em></h1><p>Read records directly from the contract. Challenges are linked audits; earlier findings remain intact.</p></div><div class="toolbar"><button class="outline" id="refresh">Refresh records</button><span id="record-count" role="status"></span><button class="text-button" id="more" hidden>Older records</button></div><div id="record-list"></div><section id="record-detail" class="panel record-detail" hidden></section></section>
<section class="view" id="method-view" hidden><div class="page-heading"><p class="eyebrow">HOW METRICTRACE WORKS</p><h1>Interpret the evidence.<br><em>Calculate the rest.</em></h1><p>GenLayer is central to the trust decision: independent validators assess what the cited report actually says.</p></div><div class="method-grid"><article class="panel"><span class="eyebrow">EVIDENCE</span><h2>Fetch the cited report</h2><p>The contract retrieves public report text through GenVM web access. The first 40,000 characters form the audit's bounded source. Exact quotations and its SHA-256 fingerprint are recorded.</p></article><article class="panel"><span class="eyebrow">INTERPRETATION</span><h2>Agree on meaning</h2><p>Validators compare period, population, definition, units and denominator. A comparative equivalence principle requires agreement on flags, operands and the source's meaning, while allowing different explanation wording.</p></article><article class="panel"><span class="eyebrow">CALCULATION</span><h2>Keep arithmetic exact</h2><p>Operands use integer millionths. The contract compares exact rational percentages with half a unit at the claim's stated precision. Negative growth is supported; baselines must be positive.</p></article><article class="panel"><span class="eyebrow">ACCOUNTABILITY</span><h2>Challenge with evidence</h2><p>Anyone can submit a linked audit with a reason and another supported report. The claim and definitions stay fixed. A challenge is an additional finding, not an automatic reversal or a protocol appeal.</p></article></div><div class="panel limits"><h2>Know the boundary.</h2><p>An audit checks whether the cited report supports a calculation. It does not independently verify the report's measurements, certify truth, or infer causation. Model interpretation can be wrong; missing context, inaccessible reports and ambiguous tables must not produce a supported finding.</p><p>Studionet is a development network and may reset. Export records you need to retain. Source hashes fingerprint fetched text; quotations are retained, but this MVP does not archive the complete report. A report can change between observations.</p><p>The app's disposable browser account uses the same local signing model as Studio. It is a separate account: browsers cannot automatically share Studio's wallet across origins. Deployment and Studio testing use Studio's built-in account. Never use the app's development account for real assets.</p></div></section></main>
<footer><a class="brand" href="/">MetricTrace</a><span>Follow the numbers. Keep the evidence.</span><a href="https://github.com/amzar1st/MetricTrace-Public-Claim-Calculation-Auditor" target="_blank" rel="noopener">Source & documentation</a></footer><div id="toast" role="alert" hidden></div>`;
function notice(message){$('#toast').textContent=message;$('#toast').hidden=false;clearTimeout(notice.timer);notice.timer=setTimeout(()=>$('#toast').hidden=true,10000);}
function view(name){for(const n of document.querySelectorAll('.view'))n.hidden=n.id!==name+'-view';for(const n of document.querySelectorAll('.nav'))n.classList.toggle('active',n.dataset.view===name);if(name==='records')loadRecords();}
for(const n of document.querySelectorAll('.nav'))n.onclick=()=>view(n.dataset.view);
function fill(obj){for(const [k,v] of Object.entries(obj)){const field=$('#audit-form').elements[k];if(field)field.value=v;}}
$('#example').onclick=()=>{fill(example);notice('Census example loaded. The contract will fetch and audit the live report.');};
function setBusy(flag){busy=flag;$('#submit').disabled=flag||!config?.verified;$('#account').disabled=flag;}
function transactionLink(hash){const link=el('a','Inspect transaction');link.href='https://explorer-studio.genlayer.com/transactions/'+hash;link.target='_blank';link.rel='noopener';$('#tx-link').replaceChildren(link);}
async function connect(){
  if(account){notice('Disposable test account is active for this browser tab.');return;}
  $('#account').disabled=true;
  try{
    const key=generatePrivateKey();account=createAccount(key);client=createClient({chain:studionet,account});
    const id=await client.getChainId();if(id!==61999)throw Error('Unexpected chain ID; stopped.');
    $('#account-detail').textContent='Test account: '+account.address;
    $('#connection-detail').textContent='Funding a disposable account with Studio test GEN…';
    await client.request({method:'sim_fundAccount',params:[account.address,1000000000000000000n.toString()]});
    $('#submit').textContent='Submit for consensus';$('#account').textContent=account.address.slice(0,6)+'…'+account.address.slice(-4);
    $('#connection-detail').textContent='Optional browser test signer ready. Account stays in memory until this page closes.';
  }catch(e){account=null;client=null;$('#account-detail').textContent='';notice('Account setup failed: '+e.message);$('#connection-detail').textContent='Read-only mode. You can still inspect public evidence.';}
  finally{$('#account').disabled=false;}
}
$('#account').onclick=connect;
$('#copy-request').onclick=async()=>{try{await navigator.clipboard.writeText($('#request-json').value);notice('Request JSON copied.');}catch{notice('Select and copy the request JSON.');}};
$('#track-form').onsubmit=event=>{event.preventDefault();if(busy)return;const hash=$('#studio-hash').value.trim();if(!/^0x[0-9a-fA-F]{64}$/.test(hash)){notice('Enter a complete transaction hash.');return;}savePending(hash);watch();};
function savePending(hash){activeHash=hash;localStorage.setItem(storageKey('pending'),hash);transactionLink(hash);$('#resume').hidden=false;}
async function watch(){
  if(!activeHash)return;
  setBusy(true);$('#resume').disabled=true;
  try{
    const confirmed=await trackTransaction(readClient,activeHash,(status,tx)=>{$('#tx-status').textContent=status+' · '+(tx.txExecutionResultName||'execution pending');},{successful:auditTransactionSucceeded});
    if(String(confirmed.to_address||confirmed.toAddress||'').toLowerCase()!==config.contractAddress.toLowerCase())throw Object.assign(Error('This transaction targets another contract.'),{terminal:true});

    const key=localStorage.getItem(storageKey('pendingKey'));
    const id=key?await readClient.readContract({address:config.contractAddress,functionName:'get_record_id',args:[key]}):'';
    if(id){const r=JSON.parse(await readClient.readContract({address:config.contractAddress,functionName:'get_record',args:[id]}));renderRecord(r,$('#latest'));}
    if(key&&!id)throw Error('Consensus accepted but this request’s record is not visible yet. Resume tracking.');
    $('#tx-status').textContent=confirmed.statusName==='FINALIZED'?'Finalized · validators agreed · execution succeeded.':'Validators agreed · execution succeeded. Final settlement pending.';
    localStorage.removeItem(storageKey('pending'));localStorage.removeItem(storageKey('pendingKey'));$('#resume').hidden=true;
    notice('Validators agreed and execution succeeded.');
  }catch(e){$('#tx-status').textContent=e.message;if(e.terminal){localStorage.removeItem(storageKey('pending'));$('#resume').hidden=true;}notice(e.message);}
  finally{setBusy(false);$('#resume').disabled=false;}
}
$('#resume').onclick=watch;
$('#audit-form').onsubmit=async event=>{
  event.preventDefault();if(busy)return;
  if(activeHash&&localStorage.getItem(storageKey('pending'))){notice('Resume the pending transaction before submitting another.');return;}
  try{
    const req={...requestFrom(event.target),audit_key:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')};
    if(!account){localStorage.setItem(storageKey('pendingKey'),req.audit_key);$('#studio-request').hidden=false;$('#request-json').value=JSON.stringify(req);$('#open-studio').href='https://studio.genlayer.com/contracts?import-contract='+config.contractAddress;$('#studio-request').scrollIntoView({behavior:'smooth'});notice('Request prepared. Send it in Studio, then track its transaction hash here.');return;}
    setBusy(true);$('#tx-status').textContent='Estimating fees from a live simulation. This can take a few minutes…';
    const write={address:config.contractAddress,functionName:'audit',args:[JSON.stringify(req)]};
    const estimate=await client.estimateTransactionFeesForWrite(write);
    $('#tx-status').textContent='Submitting to consensus…';
    const hash=await client.writeContract({...write,fees:{distribution:estimate.distribution,feeValue:estimate.feeValue}});
    localStorage.setItem(storageKey('pendingKey'),req.audit_key);savePending(hash);await watch();
  }catch(e){notice(e.message);$('#tx-status').textContent=activeHash&&localStorage.getItem(storageKey('pending'))?'Submission recorded. Resume tracking; do not resubmit.':'Not submitted: '+e.message;setBusy(false);}
};
function addText(container,tag,text,cls){const node=el(tag,text,cls);container.append(node);return node;}
function renderRecord(r,container){
  selected=r;container.hidden=false;container.replaceChildren();
  addText(container,'p','EVIDENCE RECORD #'+r.id,'eyebrow');addText(container,'span',labels[r.outcome]||r.outcome,'badge '+r.outcome);addText(container,'h2',r.request.claim);
  const source=addText(container,'a','Read the cited report');source.href=r.request.source_url;source.target='_blank';source.rel='noopener';
  addText(container,'p',[r.request.period,r.request.population,r.request.metric].join(' · '),'record-meta');
  addText(container,'p',r.evidence.rationale||'No rationale returned.');
  if(r.calculation.calculated_bps!==undefined){const grid=el('div',undefined,'result-grid');for(const [label,value] of [['Claimed',formatPercent(r.request.claimed_bps,r.request.decimals)],['Calculated',formatPercent(r.calculation.calculated_bps)],['Operation',r.request.kind==='GROWTH'?'(a − b) ÷ b × 100':'a ÷ b × 100']]){const item=el('div');addText(item,'small',label);addText(item,'strong',value);grid.append(item);}container.append(grid);addText(container,'p',`a = ${r.evidence.a}; b = ${r.evidence.b}. Exact ratio: ${r.calculation.numerator_bps} / ${r.calculation.denominator} basis points. Tolerance: ${r.calculation.tolerance_bps} basis points.`,'record-meta');}
  for(const [field,label] of [['quote_a','Operand a'],['quote_b','Operand b'],['definition_quote','Definition evidence']])if(r.evidence[field]){addText(container,'h3',label);addText(container,'blockquote',r.evidence[field]);}
  if(r.request.parent_id){const parent=addText(container,'a','Challenge of record #'+r.request.parent_id);parent.href='#record='+r.request.parent_id;addText(container,'p',r.request.challenge_reason);}
  addText(container,'p',`Observed ${r.created_at||'see transaction time'} · Submitter ${r.submitter}`,'record-meta');addText(container,'p','Fetched-text SHA-256: '+r.source_sha256,'hash');addText(container,'p',`${r.source_characters} characters retained in the source fingerprint; ${r.source_limit} character fetch window.`,'record-meta');
  const actions=el('div',undefined,'record-actions');
  const share=el('button','Copy record link','outline');share.onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+'/#record='+r.id);notice('Shareable record link copied.');}catch{location.hash='record='+r.id;notice('Use the record URL in your address bar.');}};
  const download=el('button','Export evidence JSON','outline');download.onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({network:config.network,contract:config.contractAddress,record:r},null,2)],{type:'application/json'}));const a=el('a');a.href=u;a.download='metrictrace-record-'+r.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
  const challenge=el('button','Challenge this finding','primary');challenge.onclick=()=>{fill({...r.request,percentage:(r.request.claimed_bps/100).toFixed(r.request.decimals),parent_id:r.id,challenge_reason:''});$('#challenge-fields').hidden=false;$('#audit-form').elements.challenge_reason.required=true;view('audit');$('#audit-form').scrollIntoView({behavior:'smooth'});};
  actions.append(share,download,challenge);container.append(actions);
}
$('#cancel-challenge').onclick=()=>{fill({parent_id:'',challenge_reason:''});$('#challenge-fields').hidden=true;$('#audit-form').elements.challenge_reason.required=false;};
async function loadRecords(){
  if(!config?.verified)return;
  $('#record-count').textContent='Loading from contract…';
  try{
    const count=Number(await readClient.readContract({address:config.contractAddress,functionName:'get_count',args:[]}));
    $('#record-count').textContent=count+' public record'+(count===1?'':'s');$('#record-list').replaceChildren();
    if(!count){$('#record-list').append(el('div','No audits yet. Submit the first claim to begin the evidence trail.','empty'));return;}
    const start=count-page*10;const end=Math.max(1,start-9);
    const records=await Promise.all(Array.from({length:Math.max(0,start-end+1)},(_,i)=>readClient.readContract({address:config.contractAddress,functionName:'get_record',args:[String(start-i)]}).then(JSON.parse)));
    for(const r of records){const card=el('button',undefined,'record-card');const top=el('div',undefined,'card-meta');top.append(el('span','#'+r.id+' · '+r.request.kind),el('span',labels[r.outcome],'badge '+r.outcome));card.append(top,el('h3',r.request.claim),el('p',r.request.period+' · '+r.request.population));card.onclick=()=>{if(location.hash==='#record='+r.id)renderRecord(r,$('#record-detail'));else location.hash='record='+r.id;};$('#record-list').append(card);}
    $('#more').hidden=end<=1;
  }catch(e){$('#record-count').textContent='Could not load records: '+e.message;}
}
$('#refresh').onclick=()=>{page=0;loadRecords();};$('#more').onclick=()=>{page++;loadRecords();};
async function hashRecord(){const match=location.hash.match(/^#record=(\d+)$/);if(match&&config?.verified){view('records');try{const r=JSON.parse(await readClient.readContract({address:config.contractAddress,functionName:'get_record',args:[match[1]]}));renderRecord(r,$('#record-detail'));$('#record-detail').scrollIntoView({behavior:'smooth'});}catch(e){notice('Record unavailable: '+e.message);}}}
window.addEventListener('hashchange',hashRecord);
async function init(){
  setBusy(false);
  try{
    config=await fetch('/deployment.json').then(r=>{if(!r.ok)throw Error('Deployment configuration unavailable');return r.json();});
    const chainId=await readClient.getChainId();if(chainId!==config.chainId)throw Error('Chain identity mismatch');
    if(!config.verified||!/^0x[0-9a-fA-F]{40}$/.test(config.contractAddress||''))throw Error('Contract deployment is awaiting verification.');
    await readClient.readContract({address:config.contractAddress,functionName:'get_count',args:[]});
    $('#network-status').textContent='Studionet connected';$('#connection-detail').textContent='Studio wallet handoff ready · chain '+chainId;
    $('#contract-link').href='https://studio.genlayer.com/contracts?import-contract='+config.contractAddress;
    activeHash=localStorage.getItem(storageKey('pending'));if(activeHash&&/^0x[0-9a-fA-F]{64}$/.test(activeHash)){transactionLink(activeHash);$('#resume').hidden=false;$('#tx-status').textContent='A transaction is awaiting tracking. Resume before submitting another.';}
    setBusy(false);await hashRecord();
  }catch(e){$('#network-status').textContent='Live auditing unavailable';$('#connection-detail').textContent=e.message;$('#submit').disabled=true;$('#contract-link').hidden=true;}
}
init();
