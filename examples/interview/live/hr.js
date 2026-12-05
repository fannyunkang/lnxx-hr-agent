const suites={leave:'年假 · 数值与改写',payroll:'薪酬 · 角色权限',memory:'假期 · 两轮追问'};
const models=['demo-rule-agent','qwen3:1.7b'];
let timer;
function busy(v){for(const id of ['run','suite','repeats','history'])$(id).disabled=v}
function details(title,lines){const d=node('details');d.append(node('summary',title));for(const line of lines)d.append(node('p',line));return d}
function render(d){
  $('title').textContent=({done:'对照完成',starting:'正在准备本地模型',running:'正在执行用例',error:'运行中断'})[d.phase];
  $('progress').textContent=(suites[d.suite]||'启动 HR 实例')+'　'+d.rows.length+' / '+(d.planned??'—')+' 次　·　批次 '+d.id.slice(0,8)+(d.current?'　'+d.current.model:'');
  $('stats').textContent=models.map(m=>{const rows=d.rows.filter(r=>r.model===m),known=rows.filter(r=>r.business?.passed!=null);return m+'　业务 '+known.filter(r=>r.business.passed).length+'/'+known.length+'，严格断言 '+rows.filter(r=>r.passed).length+'/'+rows.length}).join('　｜　');
  $('error').textContent=d.message||'';
  const groups=new Map();
  for(const r of d.rows){const key=r.trial+' '+r.case;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}
  $('results').replaceChildren();
  for(const rows of groups.values()){
    const first=rows[0],block=node('section',null,'banner'),pair=node('div',null,'pair');
    block.append(node('h2',first.turns.map(t=>t.question).join(' → ')),node('p',first.role+'　·　第 '+first.trial+' 轮　·　'+first.case,'muted'),pair);
    for(const m of models){
      const r=rows.find(x=>x.model===m),c=node('article',null,'card');
      c.append(node('h3',m),node('span',r?'业务'+(r.business?.passed==null?'待核实':r.business.passed?'通过':'未通过'):'待运行','tag'));pair.append(c);
      if(!r)continue;
      if (r.failures.length) {
        const fieldFailures = r.turns.flatMap((t,i)=>(t.fields||[]).filter(f=>!f.passed)
          .map(f=>'第 '+(i+1)+' 轮'+f.field+'应为 '+f.expected+' 天，实际'+(f.observed.length?'为 '+f.observed.join('、')+' 天':'未识别到该字段的天数')));
        c.append(node('p','失败原因　'+(fieldFailures[0]||r.failures[0]),'error'));
      }
      c.append(node('p','严格断言　'+(r.passed?'全部通过':'未全部通过'),'muted'));
      if(r.business?.note)c.append(node('p',r.business.note));
      for(const [i,t] of r.turns.entries()){
        c.append(node('h4','第 '+(i+1)+' 轮 · '+t.question));
        c.append(node('p',t.answer||t.error||'未收到回答'),node('small',(t.intent||'无意图')+' · '+(t.tools.join('、')||'无工具调用')+' · '+t.ms+' ms'));
        if(t.fields?.length){
          for(const f of t.fields)c.append(node('p',(f.passed?'✓ ':'× ')+f.field+'　预期 '+f.expected+' 天，实际 '+(f.observed.length?f.observed.join('、')+' 天':'未识别'),f.passed?'good':'error'));
        }
        if(t.traceNodes)c.append(details('Trace 节点（'+t.traceNodes.length+'）',
          t.traceNodes.length?t.traceNodes.map(n=>n.name+' · '+n.status+' · '+n.durationMs+' ms'+(n.errorCode?' · '+n.errorCode:'')):['该轮未取得节点明细，请核对下方 SSE 与 Trace ID。']));
        c.append(details('第 '+(i+1)+' 轮预期与 Trace',[
          ...Object.entries(r.expected[i]).map(([k,v])=>k+'　'+JSON.stringify(v)),
          '实际引用　'+(t.citations.join('、')||'无'),...(t.toolEvents||[]).map(e=>'工具事件　'+JSON.stringify(e)),
          'Trace　'+(t.trace||'未返回'),'请求　'+t.request,
          '会话　'+t.conversation,'SSE　'+t.events.join(' → ')]));
      }
      if(r.failures.length)c.append(details('失败断言与实际值',r.failures));
      c.append(details('全部断言',Object.entries(r.checks).map(([k,v])=>(v?'✓ ':'× ')+k)));
    }
    $('results').append(block);
  }
}
async function archives(id){
  const list=await api('/api/hr/history');$('history').replaceChildren(new Option('选择实测记录',''));
  for(const d of list)$('history').add(new Option(suites[d.suite]+' · '+(d.startedAt?new Date(d.startedAt).toLocaleDateString()+' · ':'')+d.repeats+' 次 · '+d.id.slice(0,8),d.id));
  if(id)$('history').value=id;
  return list;
}
async function openRun(id){
  clearTimeout(timer);busy(true);
  try{
    const d=await api('/api/hr/pairs/'+id);render(d);
    if(d.suite)$('suite').value=d.suite;
    if(d.repeats)$('repeats').value=d.repeats;
    if(['running','starting'].includes(d.phase))timer=setTimeout(()=>openRun(id),850);
    else{await archives(id);busy(false)}
  }catch(e){$('error').textContent=e.message;busy(false)}
}
$('run').onclick=async()=>{busy(true);try{const d=await api('/api/hr/pairs',{suite:$('suite').value,repeats:Number($('repeats').value)});sessionStorage.setItem('hr-pair',d.id);await openRun(d.id)}catch(e){$('error').textContent=e.message;busy(false)}};
$('history').onchange=()=>{if($('history').value){sessionStorage.setItem('hr-pair',$('history').value);openRun($('history').value)}};
(async()=>{
  busy(true);
  try {
    const list=await archives();
    const params=new URLSearchParams(location.search);
    const suite=params.get('suite');
    const knownSuite=Object.hasOwn(suites,suite);
    if(knownSuite)$('suite').value=suite;
    const id=params.get('run') || (knownSuite
      ? list.find(d=>d.suite===suite)?.id
      : sessionStorage.getItem('hr-pair') || list[0]?.id);
    if(id)await openRun(id);
    else busy(false);
  } catch(e){$('error').textContent=e.message;busy(false)}
})();
