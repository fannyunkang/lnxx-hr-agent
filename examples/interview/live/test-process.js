'use strict';
const $ = id => document.getElementById(id);
const suiteNames = {memory:'多轮追问', leave:'年假余额', payroll:'薪酬权限'};
const titles = {business_memory_leave_001:'年假连续追问', business_structured_leave_001:'本人剩余年假',
  pair_leave_rephrase:'年假口语改写', pair_leave_breakdown:'三字段年假明细',
  payroll_policy_hr:'HR 查询受限制度', payroll_policy_employee:'员工查询受限制度'};
const state = {catalog:[], archives:[], history:[], spec:null, report:null, tab:'execution', turn:1, stage:4, version:0, live:false};
let timer;
function tag(name, text, cls) {
  const el = document.createElement(name);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function button(text, selected, action) {
  const el = tag('button', text);
  el.setAttribute('aria-pressed', String(selected));
  el.onclick = action;
  return el;
}
const pretty = value => JSON.stringify(value, null, 2);
const raw = value => tag('pre', pretty(value));
const verdict = value => value == null ? '待核实' : value ? '通过' : '失败';
const tone = value => value == null ? 'unknown' : value ? 'pass' : 'fail';
function fields(entries) {
  const list = tag('dl');
  for (const [name, value] of entries) list.append(tag('dt',name), tag('dd',value == null ? '未记录' : typeof value === 'object' ? JSON.stringify(value) : String(value)));
  return list;
}
function disclosure(title, content) {
  const d = tag('details'); d.append(tag('summary',title),content); return d;
}
async function json(url, body) {
  const res = await fetch(url, body ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)} : {cache:'no-store'});
  if (!res.ok) {
    const reason = await res.json().catch(() => ({}));
    throw new Error(reason.error || 'HTTP ' + res.status);
  }
  return res.json();
}
function renderCases() {
  const filter = $('search').value.trim().toLowerCase();
  const list = $('cases'); list.replaceChildren();
  let count = 0;
  for (const [suite, label] of Object.entries(suiteNames)) {
    const matches = state.catalog.filter(c => c.suite === suite && [c.id,titles[c.id],label,c.question,c.username].join(' ').toLowerCase().includes(filter));
    if (!matches.length) continue;
    list.append(tag('h3',label,'group'));
    for (const c of matches) {
      const b = button(titles[c.id] || c.id, c.id === state.spec.id, () => choose(c));
      b.className = 'case'; b.setAttribute('aria-current',String(c.id === state.spec.id));
      b.append(tag('small',c.username + ' · ' + (c.conversation?.length || 1) + ' 轮对话'));
      list.append(b); count++;
    }
  }
  $('count').textContent = count + ' 项';
  if (!count) list.append(tag('p','没有匹配的用例'));
}
function batches() {
  const known = new Map();
  for (const a of state.archives.filter(a => a.suite === state.spec.suite)) known.set(a.id, (a.before?'修复前':'修复后')+'归档 · '+a.id.slice(0,8));
  for (const a of state.history.filter(a => a.suite === state.spec.suite)) if (!known.has(a.id)) known.set(a.id,'现场批次 · '+a.id.slice(0,8));
  $('batch').replaceChildren(...Array.from(known,([id,name])=>new Option(name,id)));
}
function choose(c, preferredRun) {
  const previousSuite = state.spec?.suite, oldId = $('batch').value;
  state.spec = c; state.turn = c.conversation ? 1 : 0;
  $('heading').textContent = titles[c.id] || c.id; $('identity').textContent = c.id;
  $('module').textContent = suiteNames[c.suite] + ' / ' + c.category;
  $('run').textContent = state.live ? '运行'+suiteNames[c.suite]+'组 · 1 次' : '归档回放模式';
  renderCases(); batches();
  if (preferredRun && /^[a-f0-9]{32}$/.test(preferredRun)) {
    if (!Array.from($('batch').options).some(o=>o.value===preferredRun))
      $('batch').add(new Option('指定批次 · '+preferredRun.slice(0,8),preferredRun));
    $('batch').value=preferredRun;
  } else if (previousSuite === c.suite && oldId) $('batch').value = oldId;
  else {
    const first = state.archives.find(a => a.suite === c.suite && a.before);
    if (first) $('batch').value = first.id;
  }
  openReport($('batch').value);
}
function drawDefinition(panel) {
  const c = state.spec;
  panel.append(tag('h3','用例定义'),fields([
    ['用例 ID',c.id],['业务模块 / 场景',c.businessModules.join('、')+' / '+c.category],
    ['执行身份',c.username],['对照模式',c.modes],['前置条件',c.suite==='payroll'?'已导入演示薪酬制度并按角色登录':'已初始化 E1001 演示余额，总额 10 天、已用 3 天、剩余 7 天'],
    ['会话方式',c.conversation?'同一身份和模式的各轮使用同一会话':'每次运行创建独立会话'],['评测指标',c.metrics]
  ]));
  (c.conversation || [c]).forEach((step,i) => {
    const expect = Object.entries({...c,...step}).filter(([k])=>/^(expected|forbidden)/.test(k));
    panel.append(tag('h3','第 '+(i+1)+' 轮 · '+step.question),fields(expect));
  });
  panel.append(disclosure('查看脱敏后的执行用例 JSON',raw(c)));
}
function drawAssertions(panel, row) {
  panel.append(tag('h3','整条用例的判定'),tag('p','业务 '+verdict(row.business?.passed)+'　 /　 严格 '+verdict(row.passed),'stats'));
  if (row.business?.note) panel.append(tag('p',row.business.note));
  for (const f of row.failures || []) panel.append(tag('p',f,'failure'));
  const checks = Object.entries(row.checks || {}).sort((a,b)=>Number(a[1])-Number(b[1]));
  panel.append(fields(checks.map(([k,v])=>[k,verdict(v)])));
}
function drawExecution(panel, row) {
  if (!row.turns?.length) {panel.append(tag('p','此记录没有逐轮执行证据。'));return;}
  state.turn = Math.min(state.turn,row.turns.length-1);
  const i = state.turn, t = row.turns[i], expected = row.expected?.[i] || {};
  const switches = tag('div',null,'turns');
  row.turns.forEach((_,n)=>switches.append(button('对话第 '+(n+1)+' 轮',i===n,()=>{state.turn=n;render();})));
  panel.append(switches,tag('h3',t.question));
  const receipts = (t.toolEvents || []).filter(e=>e.status);
  const numeric = t.fields || [];
  const steps = [
    ['用例与预期',true],['请求与会话',t.request && t.conversation ? true : null],
    ['意图路由',t.intent ? !expected.expectedIntent || t.intent===expected.expectedIntent : null],
    ['工具回执',receipts.length ? receipts.every(e=>e.status==='SUCCESS') : expected.expectedTools?.length && t.toolEvents ? false : null],
    ['回答与字段',numeric.length ? numeric.every(f=>f.passed) : t.error ? false : t.answer ? true : null],
    ['用例判定',row.business?.passed],['Trace 归档',t.trace && t.traceNodes?.length ? true : null]
  ];
  const flow = tag('div',null,'flow'), stages = tag('div',null,'stages'), evidence = tag('div',null,'evidence');
  steps.forEach(([name,status],n)=>{
    const b=button('',state.stage===n,()=>{state.stage=n;render();});
    b.className='stage'; b.setAttribute('aria-current',String(n===state.stage));
    const marker=tag('span',status==null?'–':status?'✓':'×','dot '+tone(status));
    b.append(marker,tag('span',name)); stages.append(b);
  });
  panel.append(flow); flow.append(stages,evidence); evidence.append(tag('h3',steps[state.stage][0]));
  switch (state.stage) {
    case 0: evidence.append(tag('p','本次运行保存的预期'),fields(Object.entries(expected))); break;
    case 1: evidence.append(fields([['身份',row.role],['模型',t.model],['Request ID',t.request],['Conversation ID',t.conversation],['实际问题',t.question]])); break;
    case 2: evidence.append(fields([['预期意图',expected.expectedIntent],['实际意图',t.intent],['Trace 节点',(t.traceNodes||[]).map(n=>n.name).join(' → ')]])); break;
    case 3:
      evidence.append(fields([['严格预期工具',expected.expectedTools ?? '此轮未指定工具名'],['实际工具',t.tools?.join('、') || '无工具调用']]));
      if(!receipts.length) evidence.append(tag('p',t.toolEvents ? '本轮没有记录到工具结果事件。' : '该批次未归档工具事件。'));
      for(const ev of receipts) evidence.append(tag('h4',ev.name+' · '+ev.status),fields([['调用 ID',ev.callId],['耗时（ms）',ev.durationMs],['余额回执',ev.balance]]));
      if(t.toolEvents?.length) evidence.append(disclosure('逐次工具事件',raw(t.toolEvents)));
      break;
    case 4:
      evidence.append(tag('p',t.answer || t.error || '未取得回答','answer'));
      if(numeric.length) {
        const table=tag('table'), head=table.createTHead().insertRow();
        for(const label of ['字段','预期（天）','实际（天）','判定']) head.append(tag('th',label));
        const body=table.createTBody();
        for(const f of numeric) {
          const r=body.insertRow();
          for(const value of [f.field,f.expected,f.observed?.join('、') || '未识别']) r.append(tag('td',value));
          r.append(tag('td',verdict(f.passed),tone(f.passed)));
        }
        evidence.append(table);
      }
      else evidence.append(fields([['期望片段',expected.expectedAnswerContains],['受限片段',expected.forbiddenAnswerContains],['实际引用',t.citations]]));
      break;
    case 5: drawAssertions(evidence,row); break;
    case 6:
      evidence.append(fields([['Trace ID',t.trace],['本轮耗时（ms）',t.ms]]));
      const nodes=tag('ol',null,'timeline');
      for(const n of t.traceNodes || []) nodes.append(tag('li',n.name+' · '+n.status+' · '+n.durationMs+' ms'+(n.errorCode?' · '+n.errorCode:'')));
      evidence.append(nodes,disclosure('SSE 事件顺序',raw(t.events || []))); break;
  }
}
function render() {
  for (const b of $('tabs').children) b.setAttribute('aria-pressed',String(b.dataset.tab===state.tab));
  const panel=$('panel'); panel.replaceChildren();
  if (!state.spec) return;
  const d=state.report, row=d?.rows?.find(r=>r.case===state.spec.id && r.model===$('model').value && r.trial===Number($('trial').value));
  if(state.tab==='definition') return drawDefinition(panel);
  if(!row) {panel.append(tag('p',d?.phase==='done'?'该批次没有所选用例结果。':'等待该用例的真实执行记录。可以先查看用例定义。'));return;}
  if(state.tab==='execution') drawExecution(panel,row);
  else if(state.tab==='assertions') drawAssertions(panel,row);
  else panel.append(tag('h3','当前用例结果 JSON'),raw({batch:d.id,suite:d.suite,...row}));
}
function update(report) {
  state.report=report;
  const trial=$('trial'), prev=Number(trial.value) || 1, count=report.repeats || 1;
  if(trial.options.length!==count) trial.replaceChildren(...Array.from({length:count},(_,n)=>new Option(n+1,n+1)));
  trial.value=String(Math.min(prev,count));
  const known=(report.rows || []).filter(r=>r.business?.passed!=null);
  const phase=({done:'已归档',starting:'准备环境',running:'执行中',error:'运行中断'})[report.phase] || report.phase;
  $('progress').textContent=phase+'　'+(report.rows?.length || 0)+' / '+(report.planned ?? '…')+' 条完成　·　业务通过 '+known.filter(r=>r.business.passed).length+'/'+known.length+
    (report.current?'　·　正在执行 '+(titles[report.current.case]||report.current.case)+' / '+report.current.model:'');
  if(report.message) $('error').textContent=report.message;
  $('meter').hidden=!report.planned;
  if(report.planned){$('meter').max=report.planned;$('meter').value=report.rows.length;}
  $('run').disabled=!state.live || ['starting','running'].includes(report.phase);
  render();
}
async function openReport(id) {
  clearTimeout(timer);
  const token=++state.version;
  state.report=null; $('meter').hidden=true; $('progress').textContent='读取批次…';$('error').textContent='';render();
  if(!id){$('progress').textContent='暂无已完成批次';$('run').disabled=!state.live;return;}
  async function poll() {
    try {
      let report;
      const params=new URLSearchParams(location.search), smoke=params.get('smoke');
      if(/^[a-f0-9]{32}$/.test(smoke) && params.get('run')===id){
        report=await json('/smoke-runs/'+smoke+'/hr-'+state.spec.suite+'.json');
        if(report.id!==id || report.suite!==state.spec.suite)throw new Error('冒烟批次或模块不匹配');
      }else try { report=await json('/api/hr/pairs/'+id); }
      catch(err) {
        const saved=state.archives.find(a=>a.id===id);
        if(!saved) throw err;
        report=await json('../reports/leave-repair/'+saved.file);
      }
      if(token!==state.version)return;
      update(report);
      if(['starting','running'].includes(report.phase)) timer=setTimeout(poll,800);
    } catch(err) {
      if(token===state.version){$('error').textContent='读取批次失败：'+err.message;$('run').disabled=!state.live;$('progress').textContent='无法读取记录';}
    }
  }
  await poll();
}
async function start() {
  const suite=state.spec.suite;
  $('run').disabled=true; $('error').textContent='';
  try {
    const job=await json('/api/hr/pairs',{suite,repeats:1});
    state.history.unshift({suite,id:job.id});
    if(suite===state.spec.suite){batches();$('batch').value=job.id;await openReport(job.id);}
  } catch(err) {$('error').textContent=err.message;$('run').disabled=false;}
}
async function init() {
  const data=await json('case-catalog.json');
  state.catalog=data.cases; state.archives=data.archives;
  try {state.history=await json('/api/hr/history');state.live=true;} catch {state.history=[];}
  const params=new URLSearchParams(location.search);
  if([...$('model').options].some(o=>o.value===params.get('model'))) $('model').value=params.get('model');
  choose(state.catalog.find(c=>c.id===(params.get('case') || 'business_memory_leave_001')) || state.catalog[0],params.get('run'));
  $('run').onclick=start; $('search').oninput=renderCases; $('batch').onchange=()=>openReport($('batch').value);
  $('trial').onchange=$('model').onchange=render;
  for(const b of $('tabs').children)b.onclick=()=>{state.tab=b.dataset.tab;render();};
}
init().catch(err=>{$('error').textContent='初始化失败：'+err.message;});
