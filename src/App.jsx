import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

const todayLabel = () =>
  new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

export default function App() {
  const [todos, setTodos] = useState([])
  const [task, setTask] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)



  useEffect(() => {
  fetchTodos()

  const channel = supabase
    .channel('todos-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'todos' },
      (payload) => {
        if (payload.eventType === 'INSERT') {
          setTodos((prev) => [...prev, payload.new])
        }
        if (payload.eventType === 'UPDATE') {
          setTodos((prev) =>
            prev.map((t) => (t.id === payload.new.id ? payload.new : t))
          )
        }
        if (payload.eventType === 'DELETE') {
          setTodos((prev) => prev.filter((t) => t.id !== payload.old.id))
        }
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel) // cleanup when component unmounts
  }
  }, [])


  async function fetchTodos() {
    setLoading(true)
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('inserted_at', { ascending: true })

    if (error) setError(error.message)
    else setTodos(data)
    setLoading(false)
  }

  async function addTodo(e) {
    e.preventDefault()
    const value = task.trim()
    if (!value) return

    setSaving(true)
    const { data, error } = await supabase
      .from('todos')
      .insert({ task: value })
      .select()
      .single()

    if (error) {
      setError(error.message)
    } else {
      setTodos((prev) => [...prev, data])
      setTask('')
    }
    setSaving(false)
  }

  async function toggleTodo(todo) {
    const { data, error } = await supabase
      .from('todos')
      .update({ is_complete: !todo.is_complete })
      .eq('id', todo.id)
      .select()
      .single()

    if (error) setError(error.message)
    else setTodos((prev) => prev.map((t) => (t.id === todo.id ? data : t)))
  }

  async function deleteTodo(id) {
    const { error } = await supabase.from('todos').delete().eq('id', id)
    if (error) setError(error.message)
    else setTodos((prev) => prev.filter((t) => t.id !== id))
  }

  const remaining = todos.filter((t) => !t.is_complete).length

  return (
    <>

      <header className="ledger-header">
        <h1 className="ledger-title">The Day's Ledger</h1>
        <span className="ledger-date">{todayLabel()}</span>
      </header>

      <div className="ledger-count">
        {loading
          ? 'reading the book…'
          : `${remaining} open · ${todos.length - remaining} settled`}
      </div>

      

      <form className="entry-form" onSubmit={addTodo}>
        <input
          type="text"
          placeholder="Enter a new line…"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          disabled={saving}
        />
        <button type="submit" disabled={saving || !task.trim()}>
          Record
        </button>
      </form>

      {!loading && todos.length === 0 && (
        <p className="empty-state">The book is empty. Add the first line above.</p>
      )}

      <ul className="entries">
        {todos.map((todo, i) => (
          <li key={todo.id} className={`entry ${todo.is_complete ? 'done' : ''}`}>
            <span className="entry-num">{String(i + 1).padStart(2, '0')}</span>
            <button
              className={`entry-check ${todo.is_complete ? 'checked' : ''}`}
              onClick={() => toggleTodo(todo)}
              aria-label={todo.is_complete ? 'Mark as open' : 'Mark as settled'}
            />
            <span className="entry-task">{todo.task}</span>
            {todo.is_complete ? (
              <span className="entry-stamp">Settled</span>
            ) : (
              <button
                className="entry-delete"
                onClick={() => deleteTodo(todo.id)}
                aria-label="Delete entry"
              >
                ✕
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}