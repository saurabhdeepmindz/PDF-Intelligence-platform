/* Project parts shared by the console wireframes (sample data is illustrative). */
(function () {
const {useWF, Ic, Btn} = window;
function Modal({title, children, actions, width = 520}) {
  const {size} = useWF();
  return <div style={{position: 'absolute', inset: 0, background: 'rgba(33,33,33,.45)', zIndex: 30, display: 'flex', alignItems: size === 'mobile' ? 'flex-end' : 'flex-start', justifyContent: 'center', paddingTop: size === 'mobile' ? 0 : 80}}>
    <div role="dialog" style={{background: 'var(--wf-surface)', width: size === 'mobile' ? '100%' : width, maxWidth: '100%', border: '1px solid var(--wf-border-strong)', boxShadow: '0 12px 16px rgba(33,33,33,.2)'}}>
      <header style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid var(--wf-border)'}}>
        <h3 style={{margin: 0, font: '700 18px var(--wf-font-display)', color: 'var(--wf-heading)'}}>{title}</h3><Ic name="x" size={18}/></header>
      <div style={{padding: 18}}>{children}</div>
      <footer style={{display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '12px 18px', borderTop: '1px solid var(--wf-border)', flexWrap: 'wrap'}}>{actions}</footer></div></div>;
}
function Field({label, value, hint, mark, ph, mono, select}) {
  return <label style={{display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12}}>
    <span style={{fontSize: 13, color: 'var(--wf-muted)'}}>{label}{mark}</span>
    <span style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 40, padding: '0 10px', border: '1px solid var(--wf-border-strong)', borderRadius: 'var(--wf-radius-field)', background: 'var(--wf-surface)',
      fontSize: 14, color: value ? 'var(--wf-ink)' : 'var(--wf-muted)', fontFamily: mono ? 'var(--wf-font-mono)' : undefined}}>{value || ph}{select && <Ic name="chevron-down" size={15} color="var(--wf-muted)"/>}</span>
    {hint && <span style={{fontSize: 12.5, color: 'var(--wf-muted)'}}>{hint}</span>}</label>;
}
const TENANTS = [
  {key: 't1', name: 'KCHSL (first tenant)', id: 'tnt_8f3a21', status: 'active', plan: 'Standard', tier: 'Shared', region: 'India', ws: 4, docs: '2,418'},
  {key: 't2', name: 'Deepmindz Demo', id: 'tnt_1c77e0', status: 'active', plan: 'Trial', tier: 'Shared', region: 'India', ws: 1, docs: '312'},
  {key: 't3', name: 'Riverside Societies Federation', id: 'tnt_52ab94', status: 'onboarding', plan: 'Standard', tier: 'Dedicated', region: 'India', ws: 0, docs: '0'},
  {key: 't4', name: 'Hillview Co-operative', id: 'tnt_90d4c3', status: 'suspended', plan: 'Standard', tier: 'Shared', region: 'India', ws: 2, docs: '1,044'}];
function Toggle({on, label, hint, mark}) {
  return <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0'}}>
    <span role="switch" aria-checked={!!on} style={{width: 38, height: 22, borderRadius: 11, background: on ? 'var(--wf-primary)' : 'var(--wf-border-strong)', position: 'relative', flex: 'none'}}>
      <i style={{position: 'absolute', top: 2, left: on ? 18 : 2, width: 18, height: 18, borderRadius: '50%', background: '#fff'}}/></span>
    <span style={{fontSize: 14}}>{label}{mark}{hint && <span style={{display: 'block', fontSize: 12.5, color: 'var(--wf-muted)'}}>{hint}</span>}</span></div>;
}
function Radio({on, title, text}) {
  return <div style={{flex: 1, minWidth: 200, border: '1.5px solid ' + (on ? 'var(--wf-primary)' : 'var(--wf-border)'), background: on ? 'var(--wf-accent-tint)' : 'var(--wf-surface)', padding: 14}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: 'var(--wf-heading)'}}><i style={{width: 16, height: 16, borderRadius: '50%', border: '2px solid var(--wf-primary)', background: on ? 'var(--wf-primary)' : '#fff', boxShadow: on ? 'inset 0 0 0 3px #fff' : 'none'}}/>{title}</div>
    <div style={{fontSize: 13, color: 'var(--wf-muted)', marginTop: 6, lineHeight: 1.5}}>{text}</div></div>;
}
const Def = () => <span style={{marginLeft: 8, padding: '1px 8px', background: 'var(--wf-sunken)', border: '1px solid var(--wf-border)', borderRadius: 999, fontSize: 11.5, color: 'var(--wf-muted)'}}>Platform default</span>;
window.WfShared = {Modal, Field, TENANTS, Toggle, Radio, Def};
})();
