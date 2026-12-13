import React, { useState } from 'react';
import { Plus, Trash2, CheckSquare, Square } from 'lucide-react';

export default function TodoWorkspace({ todos, onAddTodo, onToggleTodo, onDeleteTodo }) {
  const [text, setText] = useState('');
  const [due, setDue] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Enter a task before adding it to your list.');
      return;
    }
    setError('');
    onAddTodo({
      id: 'todo-' + Date.now(),
      text: text.trim(),
      due: due || 'No due date',
      done: false,
    });
    setText('');
    setDue('');
  };

  const completed = todos.filter((t) => t.done).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-head">
        <div>
          <h2 className="section-title">Assignments &amp; Personal To-do</h2>
          <p className="post-time" style={{ marginTop: '0.25rem' }}>
            Zero official instructor assignments exported yet. Track your own revision tasks locally below.
          </p>
        </div>
        <span className="section-meta">{completed} / {todos.length} done</span>
      </div>

      <div className="surface-card card-pad">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }} noValidate>
          <div className="row-flex">
            <div style={{ flex: 2 }}>
              <label htmlFor="todo-text" className="sr-only">Study task</label>
              <input
                id="todo-text"
                className="input"
                placeholder="Add a revision task (e.g., review Two-Port Networks slides)..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label htmlFor="todo-due" className="sr-only">Due date</label>
              <input
                id="todo-due"
                type="date"
                className="input"
                value={due}
                onChange={(e) => setDue(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary">
              <Plus size={16} aria-hidden="true" />
              Add task
            </button>
          </div>
          {error && <p className="field-error" role="alert">{error}</p>}
        </form>

        <div style={{ marginTop: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {todos.length === 0 ? (
            <p className="post-time" style={{ paddingBlock: '0.5rem' }}>
              Your personal checklist is empty. Add a study task above to track progress locally.
            </p>
          ) : (
            todos.map((item) => (
              <div key={item.id} className="todo-item">
                <button
                  type="button"
                  className="todo-check"
                  style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left', color: 'inherit', fontFamily: 'inherit' }}
                  aria-pressed={item.done}
                  onClick={() => onToggleTodo(item.id)}
                >
                  {item.done ? (
                    <CheckSquare size={18} color="var(--emerald)" aria-hidden="true" />
                  ) : (
                    <Square size={18} color="var(--ink-muted)" aria-hidden="true" />
                  )}
                  <span style={{ minWidth: 0 }}>
                    <span className={item.done ? 'todo-text--done' : ''} style={{ display: 'block', fontWeight: 600, fontSize: '0.92rem' }}>
                      {item.text}
                    </span>
                    <span className="post-time">{item.due}</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  aria-label={`Delete task ${item.text}`}
                  onClick={() => onDeleteTodo(item.id)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
