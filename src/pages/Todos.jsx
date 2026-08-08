import { useActionState, useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'

const todayLabel = () =>
  new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

export default function Todos() {
  const { user, signOut } = useAuth()
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchTodos()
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

  async function addTodoAction(prevState, formData) {
    const value = formData.get('task')?.toString().trim()
    if (!value) return null

    const { data, error } = await supabase
      .from('todos')
      .insert({ task: value, user_id: user.id })
      .select()
      .single()

    if (error) setError(error.message)
    else setTodos((prev) => [...prev, data])

    return null
  }

  const [, formAction, isPending] = useActionState(addTodoAction, null)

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
        
        <span>
          {loading ? 'reading the book…' : `${remaining} open · ${todos.length - remaining} settled`}
        </span>

        <span className="account-row">
          {user.email}
          <button className="signout-link" onClick={signOut}>
            sign out
          </button>
        </span>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <form className="entry-form" action={formAction}>
        <input
          type="text"
          name="task"
          placeholder="Enter a new line…"
          disabled={isPending}
        />
        <button type="submit" disabled={isPending}>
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