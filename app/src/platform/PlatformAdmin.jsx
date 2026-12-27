import { useCallback, useEffect, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { getCurrentUser, loginAdminAccount, logoutAccount, readSession } from '../lib/platformAuth'
import { QUESTION_LIBRARY } from '../data/questionLibrary'
import {
  isPlatformAdmin,
  loadPlatformAdminOverview,
  loadPlatformAdminResponses,
  archivePlatformExperience,
  savePlatformQuestion,
  deletePlatformQuestion,
  savePlatformSettings,
  seedPlatformQuestionLibrary,
  reviewPlatformReport,
  reviewQuestionSuggestion,
  setCustomerAccountStatus,
} from './platformAdminApi'
import './platformAdmin.css'

const ADMIN_TABS = [
  ['overview', 'Overview'],
  ['users', 'Accounts'],
  ['experiences', 'Experiences'],
  ['responses', 'Responses'],
  ['questions', 'Question review'],
  ['library', 'Question library'],
  ['reports', 'Reports'],
  ['settings', 'Settings'],
]

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString()
}

function AdminLogin({ onLogin, error, busy }) {
  const [showPassword, setShowPassword] = useState(false)
  return (
    <main className="platform-admin-shell">
      <section className="platform-admin-login">
        <span className="platform-kicker">PLATFORM OWNER ACCESS</span>
        <h1>Control<br /><em>room.</em></h1>
        <p>Sign in with the designated platform-owner account. Customer accounts cannot access this area.</p>
        <form onSubmit={onLogin}>
          <label>Email<input type="email" name="email" autoComplete="username" required /></label>
          <label>Password<div className="account-password-field"><input type={showPassword ? "text" : "password"} name="password" autoComplete="current-password" required /><button className="password-visibility-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}<span>{showPassword ? "Hide" : "Show"}</span></button></div></label>
          {error && <p className="account-notice account-error" role="alert">{error}</p>}
          <button className="platform-button" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Open administrator dashboard'}</button>
        </form>
      </section>
    </main>
  )
}

function EmptyTable({ children = 'Nothing to review yet.' }) {
  return <div className="platform-admin-empty">{children}</div>
}

export default function PlatformAdmin() {
  useEffect(() => {
    if (window.localStorage.getItem('connection-theory-palette') === 'classic') document.documentElement.dataset.palette = 'classic'
  }, [])
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [loginBusy, setLoginBusy] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [overview, setOverview] = useState(null)
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedAccountId, setSelectedAccountId] = useState('')
  const [accountSearch, setAccountSearch] = useState('')
  const [busyAction, setBusyAction] = useState('')
  const [questionForm, setQuestionForm] = useState({ id: '', prompt: '', category: 'communication', options: ['', '', '', ''], optionIds: [] })
  const [showQuestionForm, setShowQuestionForm] = useState(false)
  const [settingsDraft, setSettingsDraft] = useState({ allowRegistrations: true, maintenanceMode: false, platformNotice: '' })

  useEffect(() => {
    let active = true
    getCurrentUser(readSession()).then((current) => {
      if (active) setUser(current)
    }).finally(() => {
      if (active) setAuthLoading(false)
    })
    return () => { active = false }
  }, [])

  const refresh = useCallback(async () => {
    const session = readSession()
    if (!session?.access_token) return
    setLoading(true)
    setError('')
    try {
      let [data, responseData] = await Promise.all([loadPlatformAdminOverview(session.access_token), loadPlatformAdminResponses(session.access_token)])
      setResponses(Array.isArray(responseData) ? responseData : [])
      if (!data.questionLibraryInitialized) {
        await seedPlatformQuestionLibrary(QUESTION_LIBRARY, session.access_token)
        data = await loadPlatformAdminOverview(session.access_token)
      }
      setOverview(data)
      setSettingsDraft({ allowRegistrations: true, maintenanceMode: false, platformNotice: '', ...(data.settings || {}) })
    } catch (reason) {
      setError(reason.message || 'Could not load platform data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user && isPlatformAdmin(user)) refresh()
  }, [user, refresh])

  async function handleLogin(event) {
    event.preventDefault()
    setLoginBusy(true)
    setLoginError('')
    const form = new FormData(event.currentTarget)
    try {
      await loginAdminAccount({ email: form.get('email'), password: form.get('password') })
      const current = await getCurrentUser(readSession())
      if (!isPlatformAdmin(current)) {
        await logoutAccount()
        throw new Error('This account does not have platform-owner permissions.')
      }
      setUser(current)
    } catch (reason) {
      setLoginError(reason.message || 'Unable to sign in.')
    } finally {
      setLoginBusy(false)
    }
  }

  async function runAdminAction(actionKey, action) {
    const session = readSession()
    if (!session?.access_token) {
      setError('Your administrator session has expired. Please sign in again.')
      return false
    }
    setBusyAction(actionKey)
    setError('')
    setNotice('')
    try {
      await action(session.access_token)
      setNotice('The administrator change was saved.')
      await refresh()
      return true
    } catch (reason) {
      setError(reason.message || 'The change could not be saved.')
      return false
    } finally {
      setBusyAction('')
    }
  }

  async function saveQuestion(event) {
    event.preventDefault()
    const prompt = questionForm.prompt.trim()
    const options = questionForm.options.map((option) => option.trim())
    if (!prompt || options.some((option) => !option)) {
      setError('Add a question and all four answer options.')
      return
    }
    const id = questionForm.id || `admin-q-${window.crypto?.randomUUID?.() || Date.now()}`
    const saved = await runAdminAction(id, (token) => savePlatformQuestion({ ...questionForm, id, prompt, options: options.map((text, index) => ({ id: questionForm.optionIds[index] || `${id}-${index + 1}`, text })) }, token))
    if (!saved) return
    setQuestionForm({ id: '', prompt: '', category: 'communication', options: ['', '', '', ''], optionIds: [] })
    setShowQuestionForm(false)
  }

  async function saveSettings(event) {
    event.preventDefault()
    await runAdminAction('platform-settings', (token) => savePlatformSettings(settingsDraft, token))
  }

  async function handleSignOut() {
    await logoutAccount()
    setUser(null)
    setOverview(null)
  }

  if (authLoading) return <main className="platform-admin-shell"><p>Checking administrator access…</p></main>
  if (!user) return <AdminLogin onLogin={handleLogin} error={loginError} busy={loginBusy} />
  if (!isPlatformAdmin(user)) {
    return (
      <main className="platform-admin-shell">
        <section className="platform-admin-login">
          <span className="platform-kicker">ACCESS RESTRICTED</span>
          <h1>This area is<br /><em>private.</em></h1>
          <p>Your account is not authorised to manage the platform.</p>
          <button className="platform-button" onClick={handleSignOut}>Sign out</button>
        </section>
      </main>
    )
  }

  const stats = overview?.stats || {}
  const customers = overview?.users || []
  const experiences = overview?.experiences || []
  const selectedAccount = customers.find((customer) => customer.id === selectedAccountId)
  const accountExperiences = experiences.filter((item) => item.ownerId === selectedAccountId && item.status === 'published')
  const filteredCustomers = customers.filter((customer) => `${customer.fullName || ''} ${customer.email || ''}`.toLowerCase().includes(accountSearch.toLowerCase()))
  const experienceUrl = (token) => `${window.location.origin}/experience/${encodeURIComponent(token)}`
  async function copyExperienceUrl(token) {
    try { await navigator.clipboard.writeText(experienceUrl(token)); setNotice('Experience link copied.') }
    catch { setError('Could not copy the link. Open the experience link and copy it from the address bar.') }
  }
  const suggestions = overview?.questionSuggestions || []
  const reports = overview?.reports || []

  return (
    <main className="platform-admin-shell">
      <aside className="platform-admin-sidebar">
        <a href="/platform" className="platform-brand"><span className="brand-mark">c</span> Connection Theory</a>
        <span className="platform-admin-sidebar-label">PLATFORM CONTROL</span>
        <nav>{ADMIN_TABS.map(([id, label]) => <button key={id} className={activeTab === id ? 'is-active' : ''} onClick={() => setActiveTab(id)}>{label}</button>)}</nav>
        <div className="platform-admin-sidebar-bottom"><strong>{user.user_metadata?.full_name || 'Platform owner'}</strong><small>{user.email}</small><button onClick={handleSignOut}>Sign out</button></div>
      </aside>
      <section className="platform-admin-main">
        <header className="platform-admin-topbar"><span>Platform / {ADMIN_TABS.find(([id]) => id === activeTab)?.[1]}</span><button className="platform-admin-refresh" onClick={refresh} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh data'}</button></header>
        <div className="platform-admin-content">
          <span className="platform-kicker">PLATFORM ADMINISTRATION</span>
          <h1>{activeTab === 'overview' ? 'Platform overview' : ADMIN_TABS.find(([id]) => id === activeTab)?.[1]}</h1>
          {error && <p className="account-notice account-error" role="alert">{error}</p>}
          {notice && <p className="account-notice" role="status">{notice}</p>}
          {!overview && !loading && !error && <p className="prototype-note">Platform administration data will appear when the Supabase database setup is complete.</p>}

          {activeTab === 'overview' && overview && (
            <div className="platform-admin-stat-grid">
              {[
                ['Customers', stats.users],
                ['Experiences', stats.experiences],
                ['Responses', stats.responses],
                ['Question suggestions', stats.pendingQuestions],
                ['Open reports', stats.openReports],
              ].map(([label, value]) => <article key={label}><strong>{value ?? 0}</strong><span>{label}</span></article>)}
            </div>
          )}

          {activeTab === 'users' && overview && (
            <section className="platform-admin-accounts">
              {selectedAccount ? (
                <>
                  <div className="platform-admin-account-detail-heading">
                    <button className="platform-admin-back" onClick={() => setSelectedAccountId('')}>← All accounts</button>
                    <span className="platform-kicker">ACCOUNT PROFILE</span>
                    <h2>{selectedAccount.fullName || 'Unnamed account'}</h2>
                    <p>{selectedAccount.email}</p>
                  </div>
                  <div className="platform-admin-account-metrics">
                    <article><strong>{selectedAccount.publishedExperienceCount ?? accountExperiences.length}</strong><span>Published experiences</span></article>
                    <article><strong>{selectedAccount.experienceCount ?? 0}</strong><span>Total experiences</span></article>
                    <article><strong>{selectedAccount.suspended ? 'Suspended' : 'Active'}</strong><span>Account status</span></article>
                    <article><strong>{formatDate(selectedAccount.createdAt)}</strong><span>Joined</span></article>
                  </div>
                  <div className="platform-admin-section-heading"><div><span className="platform-kicker">PUBLISHED UNDER THIS ACCOUNT</span><h3>Experience links</h3></div><span>{accountExperiences.length} published</span></div>
                  <div className="platform-admin-experience-links">
                    {accountExperiences.map((item) => (
                      <article key={item.id}>
                        <div className="platform-admin-experience-link-copy"><span className="platform-kicker">LIVE EXPERIENCE</span><h4>{item.title || 'Untitled experience'}</h4><small>Published {formatDate(item.publishedAt || item.createdAt)} · {item.responseCount ?? 0} responses</small><a href={experienceUrl(item.publicToken)} target="_blank" rel="noreferrer">{experienceUrl(item.publicToken)}</a></div>
                        <div className="platform-admin-link-actions"><button onClick={() => copyExperienceUrl(item.publicToken)}>Copy link</button><a href={experienceUrl(item.publicToken)} target="_blank" rel="noreferrer">Open experience ↗</a></div>
                      </article>
                    ))}
                    {accountExperiences.length === 0 && <EmptyTable>This account has no published experiences yet.</EmptyTable>}
                  </div>
                  <div className="platform-admin-account-footer">
                    <span>Account created {formatDate(selectedAccount.createdAt)}</span>
                    <button className={!selectedAccount.suspended ? 'is-danger' : 'is-secondary'} disabled={busyAction === selectedAccount.id} onClick={() => runAdminAction(selectedAccount.id, (token) => setCustomerAccountStatus(selectedAccount.id, !selectedAccount.suspended, token))}>{selectedAccount.suspended ? 'Restore account' : 'Suspend account'}</button>
                  </div>
                </>
              ) : (
                <>
                  <div className="platform-admin-accounts-toolbar">
                    <div><span className="platform-kicker">CUSTOMER DIRECTORY</span><h2>All accounts</h2><p>Open an account to inspect its published experiences and shareable links.</p></div>
                    <label className="platform-admin-account-search"><span>Search accounts</span><input value={accountSearch} onChange={(event) => setAccountSearch(event.target.value)} placeholder="Name or email address" /></label>
                  </div>
                  <div className="platform-admin-table-wrap"><table><thead><tr><th>Account</th><th>Joined</th><th>Published</th><th>Total experiences</th><th>Status</th><th>Manage</th></tr></thead><tbody>
                    {filteredCustomers.map((customer) => <tr key={customer.id}><td><strong>{customer.fullName || 'Unnamed account'}</strong><small>{customer.email}</small></td><td>{formatDate(customer.createdAt)}</td><td><strong>{customer.publishedExperienceCount ?? 0}</strong></td><td>{customer.experienceCount ?? 0}</td><td><span className={customer.suspended ? 'platform-admin-status is-suspended' : 'platform-admin-status'}>{customer.suspended ? 'Suspended' : 'Active'}</span></td><td><button className="is-primary" onClick={() => setSelectedAccountId(customer.id)}>View account</button></td></tr>)}
                  </tbody></table>{filteredCustomers.length === 0 && <EmptyTable>No matching accounts found.</EmptyTable>}</div>
                </>
              )}
            </section>
          )}

          {activeTab === 'experiences' && overview && (
            <div className="platform-admin-table-wrap"><table><thead><tr><th>Experience</th><th>Owner</th><th>Created</th><th>Status</th><th>Responses</th><th>Public link</th><th>Action</th></tr></thead><tbody>
              {experiences.map((item) => <tr key={item.id}><td><strong>{item.title}</strong></td><td>{item.ownerEmail}</td><td>{formatDate(item.createdAt)}</td><td>{item.status}</td><td>{item.responseCount ?? 0}</td><td>{item.status === 'published' && item.publicToken ? <div className="platform-admin-inline-link"><a className="platform-admin-url-text" href={experienceUrl(item.publicToken)} target="_blank" rel="noreferrer">{experienceUrl(item.publicToken)}</a><button onClick={() => copyExperienceUrl(item.publicToken)}>Copy</button></div> : '—'}</td><td>{item.status !== 'archived' && <button className="is-danger" disabled={busyAction === item.id} onClick={() => runAdminAction(item.id, (token) => archivePlatformExperience(item.id, token))}>Archive</button>}</td></tr>)}
            </tbody></table>{experiences.length === 0 && <EmptyTable>No experiences found.</EmptyTable>}</div>
          )}

          {activeTab === 'responses' && overview && (
            <div className="platform-admin-table-wrap">
              <table>
                <thead><tr><th>Experience</th><th>Owner</th><th>Participant</th><th>Submitted</th><th>Answers</th></tr></thead>
                <tbody>
                  {responses.map((response) => (
                    <tr key={response.id}>
                      <td><strong>{response.experienceTitle || 'Untitled experience'}</strong><small>{response.experienceMode || 'individual'}</small></td>
                      <td>{response.ownerEmail || 'Unknown owner'}</td>
                      <td>{response.respondentName || 'Individual respondent'}</td>
                      <td>{formatDate(response.submittedAt)}</td>
                      <td>
                        <details className="platform-admin-response-details">
                          <summary>View {Object.keys(response.answers || {}).length} answers</summary>
                          <ol>{(response.questions || []).map((question) => {
                            const answerId = response.answers?.[question.id]
                            const selected = (question.options || []).find((option) => option.id === answerId)
                            return <li key={question.id}><strong>{question.prompt}</strong><span>{selected?.text || 'No recorded answer'}</span></li>
                          })}</ol>
                          {response.finalResponse && <small>Closing response: {response.finalResponse}</small>}
                        </details>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {responses.length === 0 && <EmptyTable>No participant responses have been submitted yet.</EmptyTable>}
            </div>
          )}

          {activeTab === 'questions' && overview && (
            <div className="platform-admin-review-list">
              {suggestions.map((item) => <article key={item.id}><div><span className="platform-kicker">QUESTION SUGGESTION · {item.status}</span><h2>{item.prompt}</h2><p>Submitted by {item.ownerEmail || 'a customer'} · {formatDate(item.createdAt)}</p><ul>{(item.options || []).map((option) => <li key={option.id || option}>{option.text || option}</li>)}</ul></div>{item.status === 'pending' && <div><button className="is-primary" disabled={busyAction === item.id} onClick={() => runAdminAction(item.id, (token) => reviewQuestionSuggestion(item.id, 'approved', token))}>Approve</button><button className="is-danger" disabled={busyAction === item.id} onClick={() => runAdminAction(item.id, (token) => reviewQuestionSuggestion(item.id, 'rejected', token))}>Reject</button></div>}</article>)}
              {suggestions.length === 0 && <EmptyTable>No question suggestions to review.</EmptyTable>}
            </div>
          )}

          {activeTab === 'library' && overview && (
            <section className="platform-admin-library">
              <div className="platform-admin-library-heading"><p>Questions available to customers when they build an experience.</p><button className="platform-button platform-button--small" onClick={() => { setQuestionForm({ id: '', prompt: '', category: 'communication', options: ['', '', '', ''], optionIds: [] }); setShowQuestionForm((value) => !value) }}>{showQuestionForm ? 'Close form' : 'Add shared question'}</button></div>
              {showQuestionForm && <form className="platform-admin-question-form" onSubmit={saveQuestion}>
                <label>Question prompt<textarea value={questionForm.prompt} onChange={(event) => setQuestionForm((current) => ({ ...current, prompt: event.target.value }))} required /></label>
                <label>Category<select value={questionForm.category} onChange={(event) => setQuestionForm((current) => ({ ...current, category: event.target.value }))}><option value="communication">Communication</option><option value="values">Values & expectations</option><option value="personality">Personality</option><option value="lifestyle">Lifestyle</option><option value="interests">Interests & humour</option></select></label>
                <div className="platform-admin-question-options">{questionForm.options.map((option, index) => <label key={index}>Option {index + 1}<input value={option} onChange={(event) => setQuestionForm((current) => ({ ...current, options: current.options.map((item, itemIndex) => itemIndex === index ? event.target.value : item) }))} required /></label>)}</div>
                <button className="platform-button platform-button--small" type="submit" disabled={Boolean(busyAction)}>{busyAction ? 'Saving…' : 'Save shared question'}</button>
              </form>}
              <div className="platform-admin-question-list">
                {(overview.questionLibrary || []).map((question) => <article key={question.id}><div><span className="platform-kicker">{question.category}</span><h2>{question.prompt}</h2><ul>{(question.options || []).map((option) => <li key={option.id}>{option.text}</li>)}</ul></div><div><button onClick={() => { setQuestionForm({ id: question.id, prompt: question.prompt, category: question.category, options: (question.options || []).map((option) => option.text), optionIds: (question.options || []).map((option) => option.id) }); setShowQuestionForm(true) }}>Edit</button><button className="is-danger" disabled={busyAction === question.id} onClick={() => runAdminAction(question.id, (token) => deletePlatformQuestion(question.id, token))}>Remove</button></div></article>)}
                {(!overview.questionLibrary || overview.questionLibrary.length === 0) && <EmptyTable>No shared questions are configured yet.</EmptyTable>}
              </div>
            </section>
          )}

          {activeTab === 'settings' && overview && (
            <form className="platform-admin-settings" onSubmit={saveSettings}>
              <label><span><strong>Allow new registrations</strong><small>Customers can create new platform accounts.</small></span><input type="checkbox" checked={Boolean(settingsDraft.allowRegistrations)} onChange={(event) => setSettingsDraft((current) => ({ ...current, allowRegistrations: event.target.checked }))} /></label>
              <label><span><strong>Maintenance mode</strong><small>Display a maintenance notice and pause new experience publishing.</small></span><input type="checkbox" checked={Boolean(settingsDraft.maintenanceMode)} onChange={(event) => setSettingsDraft((current) => ({ ...current, maintenanceMode: event.target.checked }))} /></label>
              <label className="platform-admin-notice-field">Platform notice<textarea value={settingsDraft.platformNotice || ''} onChange={(event) => setSettingsDraft((current) => ({ ...current, platformNotice: event.target.value }))} maxLength={300} placeholder="Optional notice shown to customers." /></label>
              <button className="platform-button platform-button--small" type="submit" disabled={busyAction === 'platform-settings'}>Save platform settings</button>
            </form>
          )}

          {activeTab === 'reports' && overview && (
            <div className="platform-admin-review-list">
              {reports.map((report) => <article key={report.id}><div><span className="platform-kicker">REPORT · {report.status}</span><h2>{report.reason}</h2><p>{report.details || 'No additional details supplied.'}</p><small>Submitted by {report.reporterEmail || 'a customer'} · {formatDate(report.createdAt)}</small></div>{report.status === 'open' && <button disabled={busyAction === report.id} onClick={() => runAdminAction(report.id, (token) => reviewPlatformReport(report.id, 'resolved', token))}>Mark resolved</button>}</article>)}
              {reports.length === 0 && <EmptyTable>No reports to review.</EmptyTable>}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
