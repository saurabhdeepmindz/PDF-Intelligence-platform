(function () {
const {AppShell, Btn, Note, Mark, Ask, Ic, useWF} = window;
const {Field} = window.WfShared;
function Screen({wf, role}) {
  const {size, state} = useWF();
  const m = size === 'mobile';
  return <div style={{minHeight: m ? 760 : 720, display: 'grid', gridTemplateColumns: m ? '1fr' : size === 'tablet' ? '1fr 1fr' : '1.1fr 1fr', background: 'var(--wf-page)'}}>
    {!m && <aside style={{background: 'var(--wf-nav-bg)', color: 'var(--wf-nav-ink)', padding: '48px 44px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}><Ic name="file-search" size={26}/><b style={{font: '700 20px var(--wf-font-display)'}}>PDF Intelligence</b></div>
      <div><h2 style={{font: '700 32px/1.2 var(--wf-font-display)', margin: '0 0 12px'}}>Administration console</h2>
        <p style={{opacity: .8, fontSize: 15, lineHeight: 1.6, maxWidth: 420}}>Manage tenants, users, processing, AI models and usage of the platform.</p></div>
      <small style={{opacity: .6}}>Prepared by Deepmindz presales</small></aside>}
    <main style={{display: 'flex', alignItems: 'center', justifyContent: 'center', padding: m ? 18 : 40}}>
      <div style={{width: '100%', maxWidth: 400, background: 'var(--wf-surface)', border: '1px solid var(--wf-border)', padding: m ? 20 : 28}}>
        <h1 style={{margin: '0 0 4px', font: '700 24px var(--wf-font-display)', color: 'var(--wf-heading)'}}>Sign in</h1>
        <p style={{margin: '0 0 16px', color: 'var(--wf-muted)', fontSize: 14}}>Use your organisation's sign-in. <Mark n={1}/></p>
        {state === 'error' && <Note tone="bad">We could not sign you in. Your organisation's sign-in service did not confirm your identity. <Mark n={4}/></Note>}
        {state === 'locked' && <Note tone="warn">This account has no access to the console. Ask a tenant administrator to give you a role. <Mark n={5}/></Note>}
        <Field label="Work e-mail" value="meera.shah@society.example" mark={<Mark n={2}/>}/>
        <Ask id="CQ-01"><Btn variant="primary" block icon="log-in">Continue with organisation sign-in</Btn></Ask>
        <p style={{marginTop: 16, fontSize: 12.5, color: 'var(--wf-muted)'}}>Every sign-in is recorded with the user, the method and the result. <Mark n={3}/></p>
      </div></main></div>;
}
WFScreen('WF-01', Screen);
})();
