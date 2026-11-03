// Data layer: uses JSON Server when reachable, otherwise falls back to Local Storage
// (so the app still works on GitHub Pages, where no server can run).
import seed from '../db.json'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/defects'
const KEY = 'trackguard-defects'

let mode = 'server' // 'server' | 'local'
export const getMode = () => mode

function readLocal() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {}
  return seed.defects
}

function writeLocal(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch (e) {}
}

const json = { 'Content-Type': 'application/json' }

// READ
export async function listDefects() {
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 2500)
    const res = await fetch(API_URL, { signal: ctrl.signal })
    clearTimeout(timer)
    if (!res.ok) throw new Error('bad response')
    mode = 'server'
    return await res.json()
  } catch (e) {
    mode = 'local'
    return readLocal()
  }
}

// CREATE
export async function createDefect(data) {
  if (mode === 'server') {
    const res = await fetch(API_URL, { method: 'POST', headers: json, body: JSON.stringify(data) })
    return res.json()
  }
  const list = readLocal()
  const id = list.reduce((m, d) => Math.max(m, Number(d.id)), 0) + 1
  const created = { ...data, id }
  writeLocal([...list, created])
  return created
}

// UPDATE
export async function updateDefect(id, data) {
  if (mode === 'server') {
    const res = await fetch(API_URL + '/' + id, { method: 'PUT', headers: json, body: JSON.stringify(data) })
    return res.json()
  }
  const updated = { ...data, id }
  writeLocal(readLocal().map((d) => (d.id === id ? updated : d)))
  return updated
}

// DELETE
export async function deleteDefect(id) {
  if (mode === 'server') {
    await fetch(API_URL + '/' + id, { method: 'DELETE' })
    return
  }
  writeLocal(readLocal().filter((d) => d.id !== id))
}
