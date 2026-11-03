import { useState, useEffect } from 'react'
import Header from './components/Header.jsx'
import StatsBar from './components/StatsBar.jsx'
import DefectForm from './components/DefectForm.jsx'
import SearchBar from './components/SearchBar.jsx'
import DefectCard from './components/DefectCard.jsx'

// JSON Server runs on port 3001 (npm run server) and serves /defects from db.json
const API_URL = 'http://localhost:3001/defects'

const emptyForm = {
  inspector: '',
  section: '',
  km: '',
  reportedOn: new Date().toISOString().slice(0, 10),
  defectType: 'Crack',
  severity: 'Medium',
  status: 'Open',
  note: '',
}

function App() {
  const [defects, setDefects] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [serverError, setServerError] = useState(false)

  // READ: load every record once when the page opens
  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => setDefects(data))
      .catch(() => setServerError(true))
  }, [])

  // One handler for every input, select, radio and textarea (matched by its name)
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // CREATE or UPDATE, depending on whether we are editing
  async function handleSubmit(e) {
    e.preventDefault()

    if (!form.inspector.trim() || !form.section || !form.km || !form.note.trim()) {
      setMessage('Please fill in inspector, section, KM marker and note.')
      return
    }

    if (editingId === null) {
      // CREATE -> POST
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const created = await res.json()
      setDefects([...defects, created])
      setMessage('Report filed.')
    } else {
      // UPDATE -> PUT
      const res = await fetch(API_URL + '/' + editingId, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const updated = await res.json()
      setDefects(defects.map((d) => (d.id === editingId ? updated : d)))
      setMessage('Report updated.')
    }

    setForm(emptyForm)
    setEditingId(null)
  }

  // Load a record into the form so it can be edited
  function handleEdit(defect) {
    setForm({
      inspector: defect.inspector,
      section: defect.section,
      km: defect.km,
      reportedOn: defect.reportedOn,
      defectType: defect.defectType,
      severity: defect.severity,
      status: defect.status,
      note: defect.note,
    })
    setEditingId(defect.id)
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleCancel() {
    setForm(emptyForm)
    setEditingId(null)
    setMessage('')
  }

  // DELETE -> DELETE
  async function handleDelete(id) {
    if (!window.confirm('Delete this defect report?')) return
    await fetch(API_URL + '/' + id, { method: 'DELETE' })
    setDefects(defects.filter((d) => d.id !== id))
    if (editingId === id) handleCancel()
    setMessage('Report deleted.')
  }

  // SEARCH (bonus): filter the list as the user types
  const query = search.toLowerCase()
  const visibleDefects = defects.filter(
    (d) =>
      d.inspector.toLowerCase().includes(query) ||
      d.section.toLowerCase().includes(query) ||
      d.defectType.toLowerCase().includes(query) ||
      d.note.toLowerCase().includes(query)
  )

  const openCount = defects.filter((d) => d.status !== 'Resolved').length
  const highCount = defects.filter((d) => d.severity === 'High').length

  return (
    <div className="app">
      <Header />

      {serverError && (
        <div className="banner">
          Cannot reach JSON Server on port 3001. Start it with <code>npm run server</code> and refresh.
        </div>
      )}

      <StatsBar total={defects.length} open={openCount} high={highCount} />

      <main className="layout">
        <DefectForm
          form={form}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isEditing={editingId !== null}
          message={message}
        />

        <section className="list">
          <div className="list-head">
            <h2>Defect reports</h2>
            <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          {visibleDefects.length === 0 && <p className="empty">No reports match your search.</p>}

          <div className="cards">
            {visibleDefects.map((d) => (
              <DefectCard key={d.id} defect={d} onEdit={handleEdit} onDelete={handleDelete} />
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">&copy; 2026 TrackGuard AI · React + JSON Server</footer>
    </div>
  )
}

export default App
