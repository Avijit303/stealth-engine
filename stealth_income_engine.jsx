import { useEffect, useMemo, useState } from "react";
import {
  CURRENCIES,
  createInitialDashboardState,
  getCurrentMonth,
  loadDashboardState,
  summarizeEntries,
  summarizeWorkItems,
  toCsv,
  STORAGE_KEY,
  USE_CASES,
} from "./src/dashboard.js";

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
};

const formatMoney = (amount, currency) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);

function App() {
  const [initial] = useState(() => loadDashboardState());
  const [data, setData] = useState(initial.data);
  const [storageError, setStorageError] = useState(initial.error);
  const [persistEnabled, setPersistEnabled] = useState(!initial.error);
  const [entryType, setEntryType] = useState("income");
  const [form, setForm] = useState({
    amount: "",
    client: "",
    description: "",
    date: today(),
  });
  const [formError, setFormError] = useState("");
  const [workForm, setWorkForm] = useState({
    title: "",
    client: "",
    expectedAmount: "",
    dueDate: today(),
  });
  const [workError, setWorkError] = useState("");

  useEffect(() => {
    if (!persistEnabled) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageError("");
    } catch {
      setStorageError("Your browser could not save changes. Export a CSV backup before leaving.");
    }
  }, [data, persistEnabled]);

  const month = getCurrentMonth();
  const currentDay = today();
  const summary = useMemo(
    () => summarizeEntries(data.entries, month, data.currency),
    [data.entries, month, data.currency],
  );
  const useCase = USE_CASES.find((item) => item.id === data.useCaseId) ?? USE_CASES[0];
  const completedCount = data.completedTasks.filter((taskId) => taskId.startsWith(`${useCase.id}-`)).length;
  const totalSteps = useCase.phases.reduce((total, phase) => total + phase.steps.length, 0);
  const workSummary = useMemo(
    () => summarizeWorkItems(data.workItems, useCase.id, data.currency, currentDay),
    [data.workItems, useCase.id, data.currency, currentDay],
  );
  const visibleWorkItems = data.workItems.filter((item) => (
    item.useCaseId === useCase.id && item.currency === data.currency
  ));
  const progress = totalSteps ? Math.round((completedCount / totalSteps) * 100) : 0;
  const goalProgress = data.monthlyGoal > 0
    ? Math.max(0, Math.min(100, Math.round((summary.net / data.monthlyGoal) * 100)))
    : 0;

  const updateData = (updater) => {
    setPersistEnabled(true);
    setData(updater);
  };

  const toggleTask = (taskId) => {
    updateData((previous) => ({
      ...previous,
      completedTasks: previous.completedTasks.includes(taskId)
        ? previous.completedTasks.filter((id) => id !== taskId)
        : [...previous.completedTasks, taskId],
    }));
  };

  const addEntry = (event) => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(Math.round(amount * 100))) {
      setFormError("Enter an amount greater than zero.");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Add a short description so you can identify this transaction later.");
      return;
    }

    updateData((previous) => ({
      ...previous,
      entries: [
        {
          id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
          type: entryType,
          amount: Math.round(amount * 100) / 100,
          currency: previous.currency,
          useCaseId: previous.useCaseId,
          client: form.client.trim(),
          description: form.description.trim(),
          date: form.date,
        },
        ...previous.entries,
      ],
    }));
    setForm({ amount: "", client: "", description: "", date: today() });
    setFormError("");
  };

  const removeEntry = (entryId) => {
    updateData((previous) => ({
      ...previous,
      entries: previous.entries.filter((entry) => entry.id !== entryId),
    }));
  };

  const updateGoal = (event) => {
    const monthlyGoal = Number(event.target.value);
    if (Number.isFinite(monthlyGoal) && monthlyGoal >= 0) {
      updateData((previous) => ({ ...previous, monthlyGoal }));
    }
  };

  const addWorkItem = (event) => {
    event.preventDefault();
    const expectedAmount = workForm.expectedAmount === "" ? 0 : Number(workForm.expectedAmount);
    if (!Number.isFinite(expectedAmount) || expectedAmount < 0 || !Number.isSafeInteger(Math.round(expectedAmount * 100))) {
      setWorkError("Enter a valid non-negative amount.");
      return;
    }
    if (!workForm.title.trim()) {
      setWorkError(`Add a short name for this ${useCase.workItemLabel.toLowerCase()}.`);
      return;
    }

    updateData((previous) => ({
      ...previous,
      workItems: [
        {
          id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
          useCaseId: previous.useCaseId,
          title: workForm.title.trim(),
          client: workForm.client.trim(),
          expectedAmount: Math.round(expectedAmount * 100) / 100,
          currency: previous.currency,
          dueDate: workForm.dueDate,
          status: "new",
        },
        ...previous.workItems,
      ],
    }));
    setWorkForm({ title: "", client: "", expectedAmount: "", dueDate: today() });
    setWorkError("");
  };

  const updateWorkItem = (workItemId, status) => {
    updateData((previous) => ({
      ...previous,
      workItems: previous.workItems.map((item) => (
        item.id === workItemId ? { ...item, status } : item
      )),
    }));
  };

  const removeWorkItem = (workItemId) => {
    updateData((previous) => ({
      ...previous,
      workItems: previous.workItems.filter((item) => item.id !== workItemId),
    }));
  };

  const exportCsv = () => {
    const blob = new Blob([toCsv(data.entries, data.workItems)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `stealth-engine-ledger-${today()}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const resetData = () => {
    if (!window.confirm("Delete this browser's saved checklist, work board, and transaction history? This cannot be undone.")) {
      return;
    }
    updateData(createInitialDashboardState());
    setFormError("");
  };

  return (
    <div className="app-shell">
      <style>{styles}</style>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Stealth Engine home">
          <span className="brand-mark" aria-hidden="true">SE</span>
          <span><strong>STEALTH ENGINE</strong><small>SOLO BUSINESS WORKSPACE</small></span>
        </a>
        <span className="privacy-badge"><span /> LOCAL-FIRST · NO ACCOUNT REQUIRED</span>
      </header>

      <main id="top" className="main-content">
        <section className="intro">
          <div className="eyebrow">PRACTICAL SMALL-BUSINESS OPERATIONS</div>
          <h1>Run the work.<br /><span>Track what actually happens.</span></h1>
          <p>Organize your next steps and track money received and spent. Results depend on your work and customers; this dashboard does not predict or guarantee income.</p>
        </section>

        {storageError && <div className="notice" role="status">{storageError}</div>}

        <section className="summary-grid" aria-label="This month's cash flow">
          <article className="summary-card">
            <span className="summary-label">RECEIVED THIS MONTH</span>
            <strong>{formatMoney(summary.income, data.currency)}</strong>
            <small>Payments recorded in {data.currency}</small>
          </article>
          <article className="summary-card">
            <span className="summary-label">BUSINESS COSTS</span>
            <strong>{formatMoney(summary.expenses, data.currency)}</strong>
            <small>Expenses recorded this month</small>
          </article>
          <article className="summary-card highlight">
            <span className="summary-label">NET CASH FLOW</span>
            <strong>{formatMoney(summary.net, data.currency)}</strong>
            <small>Received minus recorded costs</small>
          </article>
          <article className="summary-card">
            <span className="summary-label">WORKFLOW CHECKLIST</span>
            <strong>{completedCount}<small className="inline-total"> / {totalSteps}</small></strong>
            <small>{progress}% of steps complete</small>
          </article>
        </section>

        <section className="goal-panel" aria-label="Monthly net income goal">
          <div className="goal-copy">
            <span className="summary-label">PERSONAL MONTHLY NET GOAL</span>
            <div className="goal-value">{formatMoney(summary.net, data.currency)} <span>of</span> {formatMoney(data.monthlyGoal, data.currency)}</div>
          </div>
          <div className="goal-controls">
            <label htmlFor="currency">Currency</label>
            <select id="currency" value={data.currency} onChange={(event) => updateData((previous) => ({ ...previous, currency: event.target.value }))}>
              {CURRENCIES.map((currency) => <option key={currency} value={currency}>{currency}</option>)}
            </select>
            <label htmlFor="goal">Monthly goal</label>
            <input id="goal" type="number" min="0" step="any" value={data.monthlyGoal} onChange={updateGoal} />
          </div>
          <div className="progress-track" role="progressbar" aria-label="Monthly net goal progress" aria-valuenow={goalProgress} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${goalProgress}%` }} />
          </div>
          <small className="muted">Goal is for planning only. Totals include this month’s transactions in the selected currency.</small>
        </section>

        <section className="use-case-section" aria-labelledby="use-case-heading">
          <div className="section-heading">
            <div><div className="eyebrow">PRACTICAL STARTER WORKFLOWS</div><h2 id="use-case-heading">What kind of work do you do?</h2></div>
          </div>
          <p className="section-note">Choose an example to tailor the checklist and transaction prompts. Switching examples keeps your existing ledger and saves each checklist separately.</p>
          <div className="use-case-grid" role="group" aria-label="Choose a business example">
            {USE_CASES.map((item) => (
              <button
                type="button"
                key={item.id}
                className={useCase.id === item.id ? "use-case-card selected" : "use-case-card"}
                aria-pressed={useCase.id === item.id}
                onClick={() => updateData((previous) => ({ ...previous, useCaseId: item.id }))}
              >
                <strong>{item.name}</strong>
                <span>{item.summary}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="section-heading">
          <div><div className="eyebrow">YOUR NEXT ACTIONS</div><h2>{useCase.name}: a practical workflow</h2></div>
          <span className="progress-pill">{progress}% COMPLETE</span>
        </div>

        <section className="phase-grid" aria-label={`${useCase.name} workflow checklist`}>
          {useCase.phases.map((phase, phaseIndex) => (
            <article className="phase-card" key={phase.name}>
              <div className="phase-number">0{phaseIndex + 1}</div>
              <h3>{phase.name}</h3>
              <p>{phase.description}</p>
              <ul>
                {phase.steps.map((step, stepIndex) => {
                  const taskId = `${useCase.id}-${phaseIndex}-${stepIndex}`;
                  const checked = data.completedTasks.includes(taskId);
                  return (
                    <li key={taskId}>
                      <label className={checked ? "task checked" : "task"}>
                        <input type="checkbox" checked={checked} onChange={() => toggleTask(taskId)} />
                        <span>{step}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </section>

        <section className="work-section" aria-labelledby="work-heading">
          <div className="section-heading">
            <div><div className="eyebrow">JOBS, ORDERS, OR APPOINTMENTS</div><h2 id="work-heading">{useCase.name} work board</h2></div>
            <div className="work-summary">
              <span>{workSummary.openCount} open</span>
              <span>{workSummary.overdueCount} overdue</span>
              <span>{formatMoney(workSummary.openValue, data.currency)} open estimates · not revenue</span>
            </div>
          </div>
          <p className="section-note">Items shown for the selected workflow and currency. Use this board for requests and agreed work. Estimated values are not revenue; record money in the ledger only after it arrives. Completed work may still be unpaid.</p>

          <form className="entry-form work-form" onSubmit={addWorkItem}>
            <div className="form-grid">
              <label>{useCase.workItemLabel} or request<input required value={workForm.title} onChange={(event) => setWorkForm((previous) => ({ ...previous, title: event.target.value }))} placeholder={useCase.descriptionHint} /></label>
              <label>Due date<input required type="date" value={workForm.dueDate} onChange={(event) => setWorkForm((previous) => ({ ...previous, dueDate: event.target.value }))} /></label>
              <label>{useCase.counterpartyLabel} <span className="optional">(optional)</span><input value={workForm.client} onChange={(event) => setWorkForm((previous) => ({ ...previous, client: event.target.value }))} placeholder="Use a privacy-safe reference" /></label>
              <label>Estimated / agreed amount ({data.currency}) <span className="optional">(optional)</span><input type="number" min="0" step="0.01" value={workForm.expectedAmount} onChange={(event) => setWorkForm((previous) => ({ ...previous, expectedAmount: event.target.value }))} placeholder="Not received revenue" /></label>
            </div>
            {workError && <p className="form-error" role="alert">{workError}</p>}
            <button className="button primary" type="submit">Add to work board</button>
          </form>

          <div className="work-list" aria-live="polite">
            {visibleWorkItems.length === 0 ? (
              <div className="empty-work">No {useCase.workItemLabel.toLowerCase()}s for this workflow and currency yet. Add one above to track its due date and status.</div>
            ) : visibleWorkItems.map((item) => {
              const isOverdue = item.status !== "completed" && item.dueDate < currentDay;
              return (
              <article className={isOverdue ? "work-card overdue" : "work-card"} key={item.id}>
                <div className="work-card-main">
                  <strong>{item.title}</strong>
                  <span>{item.client || "No customer reference"} · Due {item.dueDate}{isOverdue ? " · OVERDUE" : ""}</span>
                </div>
                <strong className="work-value">{item.expectedAmount > 0 ? formatMoney(item.expectedAmount, item.currency) : "Value not set"}</strong>
                <label className="status-control">
                  <span className="sr-only">Status for {item.title}</span>
                  <select value={item.status} onChange={(event) => updateWorkItem(item.id, event.target.value)}>
                    <option value="new">New request</option>
                    <option value="scheduled">Booked / accepted</option>
                    <option value="in_progress">In progress</option>
                    <option value="completed">Work completed</option>
                  </select>
                </label>
                <button className="remove-button" type="button" onClick={() => removeWorkItem(item.id)} aria-label={`Remove ${item.title}`}>Remove</button>
              </article>
            );
            })}
          </div>
        </section>

        <section className="ledger-section">
          <div className="section-heading">
            <div><div className="eyebrow">CASH-FLOW LEDGER</div><h2>Record real transactions</h2></div>
            <button type="button" className="button secondary" onClick={exportCsv} disabled={!data.entries.length && !data.workItems.length}>Export CSV</button>
          </div>
          <p className="section-note">Record payments after they arrive and costs after they’re paid. Data stays in this browser; this app does not connect to your bank, payment provider, or customers.</p>

          <form className="entry-form" onSubmit={addEntry}>
            <div className="type-toggle" role="group" aria-label="Transaction type">
              <button type="button" className={entryType === "income" ? "selected income" : ""} onClick={() => setEntryType("income")}>Payment received</button>
              <button type="button" className={entryType === "expense" ? "selected expense" : ""} onClick={() => setEntryType("expense")}>Cost paid</button>
            </div>
            <p className="case-hint">{entryType === "income" ? useCase.incomeHint : useCase.costHint}</p>
            <div className="form-grid">
              <label>Amount ({data.currency})<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm((previous) => ({ ...previous, amount: event.target.value }))} placeholder="0.00" /></label>
              <label>Date<input required type="date" value={form.date} onChange={(event) => setForm((previous) => ({ ...previous, date: event.target.value }))} /></label>
              <label>{useCase.counterpartyLabel} <span className="optional">(optional)</span><input value={form.client} onChange={(event) => setForm((previous) => ({ ...previous, client: event.target.value }))} placeholder="Use a privacy-safe reference" /></label>
              <label>Description<input required value={form.description} onChange={(event) => setForm((previous) => ({ ...previous, description: event.target.value }))} placeholder={useCase.descriptionHint} /></label>
            </div>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <button className="button primary" type="submit">Add transaction</button>
          </form>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Type</th><th>Use case</th><th>Customer / reference</th><th>Description</th><th className="amount-cell">Amount</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {data.entries.length === 0 ? (
                  <tr><td className="empty-state" colSpan="7">No transactions yet. Add a received payment or paid expense to start your ledger.</td></tr>
                ) : data.entries.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.date}</td>
                    <td><span className={`type-tag ${entry.type}`}>{entry.type === "income" ? "Received" : "Cost"}</span></td>
                    <td>{USE_CASES.find((item) => item.id === entry.useCaseId)?.name ?? "Other"}</td>
                    <td>{entry.client || "—"}</td>
                    <td>{entry.description}</td>
                    <td className={`amount-cell ${entry.type}`}>{entry.type === "expense" ? "−" : "+"}{formatMoney(entry.amount, entry.currency)}</td>
                    <td><button className="remove-button" type="button" onClick={() => removeEntry(entry.id)} aria-label={`Delete ${entry.description}`}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="privacy-actions">
            <span>Saved in this browser only. Export a CSV backup if you need one.</span>
            <button type="button" className="text-button" onClick={resetData}>Clear local data</button>
          </div>
        </section>

        <footer className="footer">
          <span>STEALTH ENGINE · LOCAL-FIRST SMALL-BUSINESS TRACKER</span>
          <span>Planning tool only · No guaranteed earnings</span>
        </footer>
      </main>
    </div>
  );
}

export default App;

const styles = `
  :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #080b0f; color: #e8edf2; font-synthesis: none; text-rendering: optimizeLegibility; }
  * { box-sizing: border-box; }
  body { margin: 0; min-width: 320px; }
  button, input, select { font: inherit; }
  button:focus-visible, input:focus-visible, select:focus-visible, a:focus-visible { outline: 2px solid #68e0b0; outline-offset: 3px; }
  .app-shell { min-height: 100vh; background: radial-gradient(ellipse at 50% -30%, #12302a 0, transparent 48%), #080b0f; }
  .topbar { height: 72px; padding: 0 max(24px, calc((100vw - 1180px) / 2)); border-bottom: 1px solid #1c252d; display: flex; justify-content: space-between; align-items: center; gap: 20px; background: rgba(8,11,15,.9); }
  .brand { display: flex; gap: 11px; align-items: center; color: inherit; text-decoration: none; }
  .brand-mark { width: 36px; height: 36px; display: grid; place-items: center; background: #9af4c5; color: #10251c; font-size: 13px; font-weight: 850; border-radius: 9px; }
  .brand strong, .brand small { display: block; letter-spacing: .1em; }
  .brand strong { font-size: 12px; }
  .brand small { margin-top: 4px; color: #718079; font-size: 9px; }
  .privacy-badge, .progress-pill { border: 1px solid #28483a; border-radius: 20px; padding: 8px 11px; color: #9af4c5; font-size: 9px; letter-spacing: .1em; white-space: nowrap; }
  .privacy-badge span { display: inline-block; width: 6px; height: 6px; margin-right: 6px; border-radius: 50%; background: #70dea8; vertical-align: 1px; }
  .main-content { max-width: 1180px; margin: 0 auto; padding: 54px 24px 24px; }
  .intro { max-width: 760px; margin-bottom: 36px; }
  .eyebrow, .summary-label { color: #78cfaa; font-size: 10px; font-weight: 700; letter-spacing: .14em; }
  h1 { margin: 14px 0; font-size: clamp(32px, 5vw, 55px); line-height: 1.08; letter-spacing: -.045em; }
  h1 span { color: #8c9a95; }
  .intro p, .section-note { max-width: 680px; color: #91a09a; font-size: 14px; line-height: 1.7; }
  .notice { margin-bottom: 18px; border: 1px solid #765f28; border-radius: 9px; padding: 13px 16px; color: #f2cf7d; background: #211d12; font-size: 13px; }
  .summary-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
  .summary-card, .goal-panel, .phase-card, .entry-form { border: 1px solid #202b32; border-radius: 12px; background: linear-gradient(145deg, #10171b, #0d1216); }
  .summary-card { min-height: 119px; padding: 18px; }
  .summary-card strong { display: block; margin-top: 12px; font-size: 24px; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
  .summary-card small { display: block; margin-top: 6px; color: #798680; font-size: 11px; }
  .summary-card .inline-total { display: inline; color: #718079; font-size: 15px; }
  .summary-card.highlight { border-color: #315343; background: linear-gradient(145deg, #12241d, #0d1713); }
  .summary-card.highlight strong { color: #a4f0c7; }
  .goal-panel { display: grid; grid-template-columns: 1fr auto; gap: 18px 24px; align-items: center; margin-top: 14px; padding: 20px; }
  .goal-value { margin-top: 9px; font-size: 18px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .goal-value span { margin: 0 5px; color: #718079; font-size: 12px; font-weight: 400; }
  .goal-controls { display: flex; align-items: center; gap: 8px; }
  .goal-controls label { color: #8b9992; font-size: 11px; }
  .goal-controls select, .goal-controls input { width: 100px; border: 1px solid #29363e; border-radius: 7px; padding: 8px; background: #0a0f12; color: #e8edf2; }
  .goal-controls select { width: 82px; }
  .progress-track { height: 6px; overflow: hidden; border-radius: 6px; background: #202a2d; grid-column: 1 / -1; }
  .progress-track span { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #54bc8b, #a4f0c7); transition: width .25s ease; }
  .muted { grid-column: 1 / -1; color: #75827d; font-size: 11px; }
  .section-heading { display: flex; justify-content: space-between; align-items: end; gap: 16px; margin: 48px 0 18px; }
  h2 { margin: 7px 0 0; font-size: 24px; letter-spacing: -.035em; }
  .progress-pill { font-size: 9px; }
  .use-case-section { margin-top: 42px; }
  .use-case-section .section-heading { margin-top: 0; }
  .use-case-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .use-case-card { min-height: 116px; display: flex; flex-direction: column; align-items: flex-start; gap: 8px; padding: 16px; border: 1px solid #202b32; border-radius: 10px; color: #e8edf2; background: #10171b; text-align: left; cursor: pointer; transition: border-color .15s, background .15s, transform .15s; }
  .use-case-card:hover { border-color: #537764; transform: translateY(-2px); }
  .use-case-card.selected { border-color: #63b888; background: linear-gradient(145deg, #14251c, #10171b); box-shadow: inset 3px 0 #83dfad; }
  .use-case-card strong { font-size: 13px; }
  .use-case-card span { color: #89968f; font-size: 11px; line-height: 1.55; }
  .phase-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 13px; }
  .phase-card { padding: 21px; }
  .phase-number { color: #8ce2b7; font-size: 10px; font-weight: 700; letter-spacing: .1em; }
  h3 { margin: 11px 0 7px; font-size: 17px; }
  .phase-card > p { min-height: 42px; margin: 0; color: #89968f; font-size: 12px; line-height: 1.6; }
  .phase-card ul { display: grid; gap: 13px; margin: 20px 0 0; padding: 17px 0 0; border-top: 1px solid #202b32; list-style: none; }
  .task { display: flex; align-items: flex-start; gap: 10px; color: #d3dad6; font-size: 12px; line-height: 1.55; cursor: pointer; }
  .task input { width: 16px; height: 16px; margin: 1px 0 0; accent-color: #83dfad; flex: 0 0 auto; }
  .task.checked span { color: #718079; text-decoration: line-through; }
  .ledger-section { margin-top: 52px; }
  .work-section { margin-top: 48px; }
  .work-section .section-heading { align-items: center; }
  .work-summary { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 7px; }
  .work-summary span { border: 1px solid #29363e; border-radius: 20px; padding: 7px 10px; color: #a7b3ac; background: #10171b; font-size: 10px; white-space: nowrap; }
  .work-summary span:nth-child(2) { color: #edb096; }
  .work-form { margin-bottom: 12px; }
  .work-form .form-grid { margin-top: 0; }
  .work-list { display: grid; gap: 9px; }
  .work-card { display: grid; grid-template-columns: minmax(160px, 1fr) auto auto auto; align-items: center; gap: 14px; padding: 14px 16px; border: 1px solid #202b32; border-radius: 10px; background: #10171b; }
  .work-card.overdue { border-color: #704537; background: linear-gradient(110deg, #211713, #10171b); }
  .work-card.overdue .work-card-main > span { color: #e6a18f; }
  .work-card-main { display: grid; gap: 5px; min-width: 0; }
  .work-card-main strong { overflow: hidden; color: #e2e9e4; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
  .work-card-main span { color: #829088; font-size: 10px; }
  .work-value { color: #b7c8bd; font-size: 11px; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .status-control select { max-width: 155px; border: 1px solid #29363e; border-radius: 7px; padding: 8px; color: #d6dfd9; background: #0a0f12; font-size: 10px; }
  .empty-work { border: 1px dashed #29363e; border-radius: 10px; padding: 22px; color: #849189; text-align: center; font-size: 12px; }
  .ledger-section .section-heading { margin-top: 0; }
  .section-note { margin: -5px 0 18px; font-size: 12px; }
  .button { border: 1px solid transparent; border-radius: 7px; padding: 10px 14px; font-size: 12px; font-weight: 650; cursor: pointer; transition: background .15s, border-color .15s; }
  .button:disabled { opacity: .45; cursor: not-allowed; }
  .button.primary { color: #10251c; background: #9af4c5; }
  .button.primary:hover:not(:disabled) { background: #c0ffdb; }
  .button.secondary { border-color: #2a393f; color: #d8e0db; background: #12191d; }
  .button.secondary:hover:not(:disabled) { border-color: #547b68; }
  .entry-form { padding: 20px; }
  .type-toggle { display: flex; width: fit-content; gap: 5px; padding: 4px; border: 1px solid #27333a; border-radius: 8px; background: #0a0f12; }
  .type-toggle button { border: 0; border-radius: 6px; padding: 8px 12px; color: #929e98; background: transparent; font-size: 11px; cursor: pointer; }
  .type-toggle button.selected.income { color: #a4f0c7; background: #173124; }
  .type-toggle button.selected.expense { color: #f2bfac; background: #35211d; }
  .case-hint { margin: 10px 0 0; color: #819087; font-size: 11px; }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 18px 0; }
  .form-grid label { display: grid; gap: 7px; color: #b6c0bb; font-size: 11px; }
  .optional { color: #77847e; font-weight: 400; }
  .form-grid input { width: 100%; min-width: 0; border: 1px solid #29363e; border-radius: 7px; padding: 10px 11px; color: #e8edf2; background: #0a0f12; font-size: 12px; }
  .form-grid input::placeholder { color: #59645f; }
  .form-error { margin: -5px 0 12px; color: #ffad9a; font-size: 12px; }
  .table-wrap { margin-top: 16px; overflow-x: auto; border: 1px solid #202b32; border-radius: 10px; }
  table { width: 100%; border-collapse: collapse; text-align: left; font-size: 12px; }
  th, td { padding: 12px 14px; border-bottom: 1px solid #1d272d; white-space: nowrap; }
  th { color: #7f8d86; background: #10171b; font-size: 9px; letter-spacing: .09em; text-transform: uppercase; }
  td { color: #c4cdc8; }
  tbody tr:last-child td { border-bottom: 0; }
  .amount-cell { text-align: right; font-variant-numeric: tabular-nums; }
  .amount-cell.income { color: #9be2b8; }
  .amount-cell.expense { color: #e6a18f; }
  .type-tag { border-radius: 12px; padding: 4px 7px; font-size: 10px; }
  .type-tag.income { color: #9be2b8; background: #173124; }
  .type-tag.expense { color: #e6a18f; background: #35211d; }
  .empty-state { padding: 25px; color: #7f8d86; text-align: center; }
  .remove-button, .text-button { padding: 4px; border: 0; color: #9aa8a1; background: transparent; font-size: 10px; cursor: pointer; }
  .remove-button:hover, .text-button:hover { color: #ffad9a; text-decoration: underline; }
  .privacy-actions { display: flex; justify-content: space-between; gap: 12px; margin-top: 12px; color: #74817b; font-size: 10px; }
  .footer { display: flex; justify-content: space-between; gap: 12px; margin-top: 52px; padding-top: 17px; border-top: 1px solid #1d272d; color: #718079; font-size: 9px; letter-spacing: .06em; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; clip-path: inset(50%); }
  @media (max-width: 800px) { .summary-grid { grid-template-columns: repeat(2, 1fr); } .phase-grid { grid-template-columns: 1fr; } .use-case-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .phase-card > p { min-height: auto; } .work-card { grid-template-columns: minmax(140px, 1fr) auto; } .work-section .section-heading { align-items: flex-start; flex-direction: column; } .work-summary { justify-content: flex-start; } }
  @media (max-width: 600px) {
    .topbar { height: 64px; padding: 0 15px; } .privacy-badge { font-size: 0; } .privacy-badge span { margin: 0; }
    .main-content { padding: 38px 15px 20px; } .summary-grid { gap: 8px; } .summary-card { min-height: 108px; padding: 13px; } .summary-card strong { font-size: 19px; }
    .use-case-grid { grid-template-columns: 1fr; } .use-case-card { min-height: 0; }
    .goal-panel { grid-template-columns: 1fr; gap: 13px; padding: 15px; } .goal-controls { flex-wrap: wrap; } .goal-controls label:not(:first-child) { margin-left: 8px; }
    .section-heading { margin-top: 38px; } h2 { font-size: 21px; } .form-grid { grid-template-columns: 1fr; gap: 12px; }
    .work-card { grid-template-columns: 1fr auto; gap: 10px; } .work-card-main { grid-column: 1 / -1; } .status-control select { max-width: 100%; }
    .privacy-actions, .footer { align-items: flex-start; flex-direction: column; } .footer { margin-top: 38px; }
  }
`;
