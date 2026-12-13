(function () {
const {AppShell, Btn, Panel, Pill, Note, Mark, Ask, Tabs, DataTable, Select, Input, Drawer, RowMenu, useWF, useStore, WFGo, wfToast, wfConfirm, flash, takeFlash} = window;
const {useState} = React;
const {TENANTS} = window.WfShared;
const PLANS0 = [['Trial', 'Ingestion, text recognition', '200', '5,000', 1], ['Standard', 'Ingestion, text recognition, AI structuring', '5,000', '150,000', 2], ['Enterprise', 'All modules', 'Agreed', 'Agreed', 0]].map((p, i) => ({key: 'p' + i, name: p[0], modules: p[1], docs: p[2], pages: p[3], tenants: p[4]}));
const num = s => Number(String(s).replace(/,/g, ''));
const fmt = n => Number(n).toLocaleString('en-US');
const LIM = [['docs', 'Documents per month'], ['pages', 'Pages per month'], ['ai', 'AI allowance (%)']];
const nowT = () => { const d = new Date(); return 'Today ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function Screen({wf, role}) {
  const {size, state} = useWF();
  const [tab, setTab] = useState(state === 'tenant' ? 'tenant' : 'plans');
  const [plans, setPlans] = useStore('plans', PLANS0);
  const [ov, setOv] = useStore('tenantLimits', {});
  const [aud, setAud] = useStore('auditNew', []);
  const [tk, setTk] = useState('t1');
  const [draft, setDraft] = useState({});
  const [pd, setPd] = useState(null);       // plan drawer: {key|null, name, modules, docs, pages, when}
  const [pe, setPe] = useState({});
  const [ld, setLd] = useState(null);       // limit drawer: {id, warn, stop}
  const [le, setLe] = useState({});
  const hi = React.useRef(takeFlash()).current;
  const log = (action, item) => setAud([{w: nowT(), who: 'Platform administrator', a: action, i: item, r: 'Done', t: 'Platform'}].concat(aud));
  const tenant = TENANTS.find(t => t.key === tk);
  const plan = plans.find(p => p.name === tenant.plan) || plans[0];
  const maxOf = id => id === 'ai' ? 100 : (plan[id] === 'Agreed' ? Infinity : num(plan[id]));
  const base = id => { const stop = maxOf(id); const s = stop === Infinity ? (id === 'docs' ? 10000 : 300000) : stop; return {warn: Math.round(s * 0.8), stop: s}; };
  const cur = id => (draft[id] || (ov[tk] && ov[tk][id]) || base(id));
  const dcount = Object.keys(draft).length;
  const used = {docs: num(tenant.docs), pages: Math.round(num(tenant.docs) * 25.3), ai: 38};
  const switchTenant = k => { if (dcount) wfToast('warn', 'Unsaved limit changes were discarded.'); setDraft({}); setTk(k); };

  const openPlan = p => { setPe({}); setPd(p ? {key: p.key, name: p.name, modules: p.modules, docs: p.docs, pages: p.pages, when: 'At once'} : {key: null, name: '', modules: '', docs: '', pages: '', when: 'At the start of the next period'}); };
  const setP = (k, v) => { setPd({...pd, [k]: v}); setPe({...pe, [k]: ''}); };
  const savePlan = async () => {
    const e = {}; const isN = v => v === 'Agreed' || (/^[\d,]+$/.test(String(v).trim()) && num(v) > 0);
    if (!pd.name.trim()) e.name = 'Enter the plan name.'; else if (plans.some(p => p.key !== pd.key && p.name.toLowerCase() === pd.name.trim().toLowerCase())) e.name = 'A plan with this name exists.';
    if (!pd.modules.trim()) e.modules = 'Name at least one module.';
    if (!isN(pd.docs)) e.docs = 'Enter a whole number above zero, or Agreed.';
    if (!isN(pd.pages)) e.pages = 'Enter a whole number above zero, or Agreed.';
    if (!e.docs && !e.pages && pd.docs !== 'Agreed' && pd.pages !== 'Agreed' && num(pd.pages) < num(pd.docs)) e.pages = 'Pages per month cannot be fewer than documents per month.';
    setPe(e); if (Object.keys(e).length) return;
    const old = plans.find(p => p.key === pd.key);
    if (old) {
      const ok = await wfConfirm({title: 'Change the ' + old.name + ' plan?', body: old.tenants + ' tenant(s) are on this plan. The change applies ' + pd.when.toLowerCase() + '. A tenant whose use is above the new limits is told which limit was reached.', ok: 'Change plan'});
      if (!ok) return;
    }
    const key = pd.key || 'p' + (plans.length + 1);
    const row = {key, name: pd.name.trim(), modules: pd.modules.trim(), docs: pd.docs.trim(), pages: pd.pages.trim(), tenants: old ? old.tenants : 0};
    setPlans(old ? plans.map(p => p.key === key ? row : p) : plans.concat([row]));
    setAud([{w: nowT(), who: 'Platform administrator', a: old ? 'Changed a plan' : 'Created a plan', i: row.name + (old ? ', applies ' + pd.when.toLowerCase() : ''), r: 'Done', t: 'Platform'}].concat(aud));
    flash(key); setPd(null); wfToast('ok', 'The ' + row.name + ' plan is saved. The change is recorded in the audit trail.');
  };
  const openLim = id => { const c = cur(id); setLe({}); setLd({id, warn: String(c.warn), stop: String(c.stop)}); };
  const applyLim = () => {
    const e = {}; const w = num(ld.warn), s = num(ld.stop), mx = maxOf(ld.id);
    if (!/^[\d,]+$/.test(ld.warn.trim()) || !w) e.warn = 'Enter a whole number above zero.';
    if (!/^[\d,]+$/.test(ld.stop.trim()) || !s) e.stop = 'Enter a whole number above zero.';
    if (!e.warn && !e.stop && w >= s) e.warn = 'The warning level must be lower than the stop level.';
    if (!e.stop && s > mx) e.stop = 'The ' + plan.name + ' plan allows at most ' + fmt(mx) + '. A higher limit needs a higher plan.';
    setLe(e); if (Object.keys(e).length) return;
    setDraft({...draft, [ld.id]: {warn: w, stop: s}}); setLd(null); wfToast('info', 'Change kept. Select Save to apply it to ' + tenant.name + '.');
  };
  const saveAll = async () => {
    if (!dcount) return wfToast('info', 'There are no changes to save.');
    const ok = await wfConfirm({title: 'Save the limits of ' + tenant.name + '?', body: dcount + ' limit(s) change. The tenant sees the new warning and stop levels at once.', ok: 'Save limits'});
    if (!ok) return;
    setOv({...ov, [tk]: {...(ov[tk] || {}), ...draft}});
    setAud([{w: nowT(), who: 'Platform administrator', a: 'Changed a limit', i: LIM.filter(l => draft[l[0]]).map(l => l[1]).join(', '), r: 'Done', t: tenant.name}].concat(aud));
    setDraft({}); wfToast('ok', 'Limits of ' + tenant.name + ' saved. The change is recorded in the audit trail.');
  };

  const pRows = plans.map(p => ({key: p.key, n: <b>{p.name}</b>, m: p.modules, d: p.docs, pg: p.pages, t: p.tenants, sort: {n: p.name},
    act: <span style={{display: 'inline-flex', gap: 6}}><Btn small onClick={() => openPlan(p)}>Edit</Btn><RowMenu items={[{label: 'Show its tenants', icon: 'building-2', onClick: () => WFGo('WF-04')}]}/></span>}));
  const lRows = LIM.map(l => { const c = cur(l[0]); const pct = Math.min(100, Math.round(used[l[0]] / c.stop * 100)); const ch = !!draft[l[0]];
    return {key: l[0], n: <b>{l[1]}{ch && <Pill tone="warn" dot={false}>Changed</Pill>}</b>, u: <><span>{l[0] === 'ai' ? used.ai + '%' : fmt(used[l[0]])}</span><div style={{height: 6, background: 'var(--wf-sunken)', border: '1px solid var(--wf-border)', marginTop: 4}}><div style={{width: pct + '%', height: '100%', background: pct >= c.warn / c.stop * 100 ? 'var(--wf-warn)' : 'var(--wf-primary)'}}/></div></>,
      s: fmt(c.warn), h: fmt(c.stop), act: <Btn small onClick={() => openLim(l[0])}>Edit</Btn>}; });
  const T = {Trial: 'neutral'};
  return <AppShell title="Plans and Quotas" subtitle="What each plan includes, and the limits that apply to each tenant" active="WF-15" actions={tab === 'plans' ? <Ask id="CQ-13"><Btn variant="primary" icon="plus" onClick={() => openPlan(null)}>New plan</Btn></Ask> : <Btn variant="primary" icon="save" onClick={saveAll}>Save{dcount ? ' (' + dcount + ')' : ''}</Btn>}>
    <Tabs tabs={[{id: 'plans', label: 'Plans', mark: <Mark n={1}/>}, {id: 'tenant', label: 'Limits of a tenant', mark: <Mark n={3}/>}]} value={tab} onChange={setTab}/>
    {tab === 'plans' && <><Panel pad={false}><DataTable flash={hi} columns={[{key: 'n', label: 'Plan', sortable: true}, {key: 'm', label: <>Modules on <Mark n={2}/></>, hide: 'mobile'}, {key: 'd', label: 'Documents / month', align: 'right'}, {key: 'pg', label: 'Pages / month', align: 'right', hide: 'tablet'}, {key: 't', label: 'Tenants', align: 'right', hide: 'tablet'}, {key: 'act', label: ''}]} rows={pRows} cardTitle="n" cardSub="m"/></Panel>
      <Note>A request for a feature not in the tenant's plan is refused with a message naming the plan needed. A plan change can apply at once or at the start of the next period. <Mark n={5}/> Sample figures are illustrative.</Note></>}
    {tab === 'tenant' && <><Panel title={tenant.name} sub={plan.name + ' plan'} right={<Select value={tk} options={TENANTS.map(t => ({value: t.key, label: t.name}))} onChange={switchTenant}/>}/>
      <Panel pad={false} title="Limits and use"><DataTable columns={[{key: 'n', label: 'Limit'}, {key: 'u', label: 'Used this month'}, {key: 's', label: <>Warn at <Mark n={4}/></>, align: 'right'}, {key: 'h', label: 'Stop at', align: 'right'}, {key: 'act', label: ''}]} rows={lRows} cardTitle="n"/></Panel>
      <Note>A job accepted before a hard limit is reached is allowed to finish. The tenant is told which limit was reached and how to raise it. The most a limit can be set to is what the plan allows.</Note></>}
    <Drawer open={!!pd} title={pd && pd.key ? 'Edit plan' : 'New plan'} sub="Modules and monthly volume of a plan" onClose={() => setPd(null)} footer={<><Btn onClick={() => setPd(null)}>Cancel</Btn><Btn variant="primary" onClick={savePlan}>Save plan</Btn></>}>
      {pd && <><Input label="Plan name" value={pd.name} onChange={v => setP('name', v)} error={pe.name} required/>
        <Input label="Modules on" value={pd.modules} onChange={v => setP('modules', v)} error={pe.modules} required placeholder="For example: Ingestion, text recognition"/>
        <Input label="Documents per month" value={pd.docs} onChange={v => setP('docs', v)} error={pe.docs} required hint="A number, or Agreed for a negotiated volume"/>
        <Input label="Pages per month" value={pd.pages} onChange={v => setP('pages', v)} error={pe.pages} required/>
        <Select label="When it applies" value={pd.when} options={['At once', 'At the start of the next period']} onChange={v => setP('when', v)}/></>}
    </Drawer>
    <Drawer open={!!ld} title={ld ? 'Edit limit: ' + LIM.find(l => l[0] === ld.id)[1] : ''} sub={tenant.name} onClose={() => setLd(null)} footer={<><Btn onClick={() => setLd(null)}>Cancel</Btn><Btn variant="primary" onClick={applyLim}>Keep change</Btn></>}>
      {ld && <><Note>The {plan.name} plan allows at most {maxOf(ld.id) === Infinity ? 'an agreed volume' : fmt(maxOf(ld.id))}.</Note>
        <Input label="Warn at" value={ld.warn} onChange={v => { setLd({...ld, warn: v}); setLe({...le, warn: ''}); }} error={le.warn} required/>
        <Input label="Stop at" value={ld.stop} onChange={v => { setLd({...ld, stop: v}); setLe({...le, stop: ''}); }} error={le.stop} required/></>}
    </Drawer>
  </AppShell>;
}
WFScreen('WF-15', Screen);
})();
