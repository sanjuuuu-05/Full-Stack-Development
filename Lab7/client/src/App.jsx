import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api'
import { emptyForm, dupKey, hasLocation, validate, formatDate } from './options'
import useFlip from './hooks/useFlip'
import Header from './components/Header'
import StatsBar from './components/StatsBar'
import DefectForm from './components/DefectForm'
import DefectCard from './components/DefectCard'
import Collapse from './components/Collapse'
import Modal from './components/Modal'
import Toasts from './components/Toasts'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let toastId = 0

export default function App() {
  const [all, setAll] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [intro, setIntro] = useState(true)
  const [offline, setOffline] = useState(false)
  const [busyCount, setBusyCount] = useState(0)

  const [form, setForm] = useState(emptyForm())
  const [errors, setErrors] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)

  const [query, setQuery] = useState('')
  const [found, setFound] = useState(null)

  const [toasts, setToasts] = useState([])
  const [dialog, setDialog] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [leavingId, setLeavingId] = useState(null)
  const [highlightId, setHighlightId] = useState(null)

  const listRef = useRef(null)
  const formRef = useRef(null)
  useFlip(listRef)

  /* ---------- helpers ---------- */
  const track = useCallback(async (fn) => {
    setBusyCount((c) => c + 1)
    try {
      return await fn()
    } finally {
      setBusyCount((c) => c - 1)
    }
  }, [])

  const toast = useCallback((message, type = 'ok') => {
    setToasts((t) => [...t, { id: ++toastId, message, type }])
  }, [])
  const removeToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const openDialog = (d) => {
    setDialog(d)
    setDialogOpen(true)
  }
  const closeDialog = useCallback(() => setDialogOpen(false), [])

  const flash = (id) => {
    setHighlightId(id)
    setTimeout(() => document.getElementById(`defect-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120)
    setTimeout(() => setHighlightId(null), 2000)
  }

  const fail = (e) => {
    if (e.status === undefined) {
      setOffline(true)
      toast("Can't reach the server", 'error')
    } else toast(e.message, 'error')
  }

  /* ---------- READ ---------- */
  const load = useCallback(async () => {
    try {
      setAll(await track(api.list))
      setOffline(false)
    } catch (e) {
      if (e.status === undefined) setOffline(true)
      else toast(e.message, 'error')
    } finally {
      setLoaded(true)
    }
  }, [track, toast])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (!loaded) return
    const t = setTimeout(() => setIntro(false), 1200)
    return () => clearTimeout(t)
  }, [loaded])

  /* ---------- SEARCH (GET /defects/search/:term) ---------- */
  useEffect(() => {
    const term = query.trim()
    if (!term) {
      setFound(null)
      return
    }
    let live = true
    const t = setTimeout(async () => {
      try {
        const rows = await track(() => api.search(term))
        if (live) setFound(rows)
      } catch {
        /* keep the previous results */
      }
    }, 250)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [query, all, track])

  const list = query.trim() ? found ?? all : all

  /* ---------- form ---------- */
  const setField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }))
    if (errors[name]) {
      setErrors((e) => {
        const c = { ...e }
        delete c[name]
        return c
      })
    }
  }

  const resetForm = () => {
    setForm(emptyForm())
    setErrors({})
    setEditingId(null)
  }

  // Early warning while typing; the server makes the final call on submit
  const duplicateHint = useMemo(() => {
    if (form.status === 'Resolved' || !hasLocation(form)) return null
    const key = dupKey(form)
    return all.find((d) => d.id !== editingId && d.status !== 'Resolved' && dupKey(d) === key) || null
  }, [all, form, editingId])

  /* ---------- CREATE / UPDATE ---------- */
  const submit = async (force = false) => {
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length) return
    const payload = { ...form, km: Number(form.km) }
    setSaving(true)
    try {
      const saved = editingId
        ? await track(() => api.update(editingId, payload, force))
        : await track(() => api.create(payload, force))
      toast(editingId ? 'Defect updated' : 'Defect saved')
      resetForm()
      await load()
      flash(saved.id)
    } catch (e) {
      if (e.status === 409) openDialog({ type: 'duplicate', duplicate: e.data.duplicate })
      else fail(e)
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (d) => {
    setForm({
      inspector: d.inspector,
      section: d.section,
      km: String(d.km),
      reportedOn: d.reportedOn,
      defectType: d.defectType,
      severity: d.severity,
      status: d.status,
      note: d.note || '',
    })
    setErrors({})
    setEditingId(d.id)
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const advance = async (d) => {
    const next = d.status === 'Open' ? 'In Progress' : d.status === 'In Progress' ? 'Resolved' : 'Open'
    try {
      await track(() => api.update(d.id, { status: next }))
      toast(`Marked ${next.toLowerCase()}`)
      await load()
    } catch (e) {
      fail(e)
    }
  }

  /* ---------- DELETE ---------- */
  const confirmDelete = async () => {
    const d = dialog.defect
    closeDialog()
    setLeavingId(d.id)
    try {
      await Promise.all([track(() => api.remove(d.id)), wait(300)])
      if (editingId === d.id) resetForm()
      toast('Defect deleted')
      await load()
    } catch (e) {
      fail(e)
    } finally {
      setLeavingId(null)
    }
  }

  /* ---------- duplicate dialog actions ---------- */
  const editExisting = () => {
    const d = dialog.duplicate
    closeDialog()
    startEdit(d)
  }
  const saveAnyway = () => {
    closeDialog()
    submit(true)
  }

  /* ---------- render ---------- */
  return (
    <>
      <Header busy={busyCount > 0} />

      <main className="shell">
        <Collapse open={offline}>
          <div className="banner" role="alert">
            <span>Can't reach the server. Start MongoDB, then run npm run server (port 3001).</span>
            <button type="button" className="btn ghost" onClick={load}>
              Try again
            </button>
          </div>
        </Collapse>

        <StatsBar defects={all} />

        <div className="layout">
          <aside className="panel" ref={formRef}>
            <DefectForm
              form={form}
              errors={errors}
              editing={editingId !== null}
              saving={saving}
              duplicateHint={duplicateHint}
              onChange={setField}
              onSubmit={submit}
              onCancel={resetForm}
              onViewDuplicate={flash}
            />
          </aside>

          <section className="results">
            <div className="toolbar">
              <input
                type="search"
                className="search"
                placeholder="Search inspector, section, defect or note"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search defects"
              />
              <span className="count">{list.length} shown</span>
            </div>

            {!loaded && (
              <div className="cards" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="card skeleton" />
                ))}
              </div>
            )}

            <div className="cards" ref={listRef}>
              {list.map((d, i) => (
                <DefectCard
                  key={d.id}
                  defect={d}
                  delay={intro ? Math.min(i, 8) * 50 : 0}
                  leaving={leavingId === d.id}
                  highlight={highlightId === d.id}
                  onEdit={startEdit}
                  onDelete={(defect) => openDialog({ type: 'delete', defect })}
                  onAdvance={advance}
                />
              ))}
            </div>

            <Collapse open={loaded && list.length === 0}>
              <p className="empty">
                {query.trim() ? `No defects match "${query.trim()}". Clear the search or file a new report.` : 'No defects reported yet. File the first report from the form.'}
              </p>
            </Collapse>
          </section>
        </div>
      </main>

      <Modal open={dialogOpen} onClose={closeDialog} label={dialog?.type === 'delete' ? 'Delete defect' : 'Duplicate defect'}>
        {dialog?.type === 'delete' && (
          <>
            <h2>Delete this defect?</h2>
            <p>
              {dialog.defect.defectType} at {dialog.defect.section}, km {dialog.defect.km} will be removed from the database. This cannot be undone.
            </p>
            <div className="sheet-actions">
              <button type="button" className="btn ghost" onClick={closeDialog}>
                Cancel
              </button>
              <button type="button" className="btn danger-solid" onClick={confirmDelete} autoFocus>
                Delete defect
              </button>
            </div>
          </>
        )}

        {dialog?.type === 'duplicate' && (
          <>
            <h2>This defect is already reported</h2>
            <p>An unresolved report for the same defect type, section and kilometre exists.</p>
            <div className={`dup-card sev-${dialog.duplicate.severity.toLowerCase()}`}>
              <strong>{dialog.duplicate.defectType}</strong>
              <span>
                {dialog.duplicate.section}, km {dialog.duplicate.km}
              </span>
              <span>
                {dialog.duplicate.severity} severity, {dialog.duplicate.status.toLowerCase()}
              </span>
              <span>
                {dialog.duplicate.inspector}, {formatDate(dialog.duplicate.reportedOn)}
              </span>
            </div>
            <div className="sheet-actions stack">
              <button type="button" className="btn primary" onClick={editExisting} autoFocus>
                Edit the existing report
              </button>
              <button type="button" className="btn ghost" onClick={saveAnyway}>
                Save as a separate report
              </button>
              <button type="button" className="btn ghost" onClick={closeDialog}>
                Keep editing
              </button>
            </div>
          </>
        )}
      </Modal>

      <Toasts items={toasts} onDone={removeToast} />
    </>
  )
}
