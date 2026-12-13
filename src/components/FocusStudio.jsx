import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Plus, Trash2 } from 'lucide-react';

const PRESETS = [
  { label: 'Focus 25m', seconds: 25 * 60 },
  { label: 'Short break 5m', seconds: 5 * 60 },
  { label: 'Long break 15m', seconds: 15 * 60 },
];

export default function FocusStudio({ notes, onAddNote, onDeleteNote }) {
  const [selectedSeconds, setSelectedSeconds] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');

  const applyPreset = (secsVal) => {
    setRunning(false);
    setSelectedSeconds(secsVal);
    setRemaining(secsVal);
  };

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) {
      setError('Enter both a title and a note before saving.');
      return;
    }
    setError('');
    onAddNote({
      id: 'note-' + Date.now(),
      title: noteTitle.trim(),
      body: noteBody.trim(),
      createdAt: 'Saved locally',
    });
    setNoteTitle('');
    setNoteBody('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-head">
        <div>
          <h2 className="section-title">Focus Timer &amp; Study Notes</h2>
          <p className="post-time" style={{ marginTop: '0.25rem' }}>
            Personal study workspace for CY-202. Saved in your browser.
          </p>
        </div>
      </div>

      {/* Timer */}
      <div className="surface-card card-pad">
        <div className="chip-row" style={{ marginBottom: '0.75rem' }}>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="filter-chip"
              aria-pressed={selectedSeconds === p.seconds}
              onClick={() => applyPreset(p.seconds)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <p className="timer-face" aria-live="polite">
          {mins}:{secs}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.75rem' }}>
          <button type="button" className="btn-primary" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {running ? 'Pause timer' : remaining === 0 ? 'Restart session' : 'Start focus'}
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              setRunning(false);
              setRemaining(selectedSeconds);
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            Reset
          </button>
        </div>
        {remaining === 0 && (
          <div className="success-banner" style={{ marginTop: '0.9rem' }} role="status">
            Session complete. Take a short break before your next block.
          </div>
        )}
      </div>

      {/* Personal Notes */}
      <div className="surface-card card-pad">
        <h3 style={{ margin: '0 0 0.85rem', fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>
          Personal revision cards
        </h3>
        <form onSubmit={handleSaveNote} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }} noValidate>
          <div>
            <label htmlFor="note-title" className="field-label">Topic</label>
            <input
              id="note-title"
              className="input"
              placeholder="e.g., Reciprocity condition"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="note-body" className="field-label">Summary</label>
            <textarea
              id="note-body"
              className="textarea"
              style={{ minHeight: '84px' }}
              placeholder="Write a concise formula or reminder..."
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
            />
          </div>
          {error && <p className="field-error" role="alert">{error}</p>}
          <div>
            <button type="submit" className="btn-primary">
              <Plus size={16} aria-hidden="true" />
              Save revision card
            </button>
          </div>
        </form>

        <div style={{ marginTop: '1.25rem', display: 'grid', gap: '0.75rem' }}>
          {notes.length === 0 ? (
            <p className="post-time">No revision cards saved yet. Add your first formula note above.</p>
          ) : (
            notes.map((n) => (
              <div key={n.id} className="todo-item" style={{ alignItems: 'flex-start' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: '0.94rem' }}>{n.title}</p>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{n.body}</p>
                  <p className="post-time" style={{ marginTop: '0.25rem' }}>{n.createdAt}</p>
                </div>
                <button
                  type="button"
                  className="btn-ghost"
                  aria-label={`Delete note ${n.title}`}
                  onClick={() => onDeleteNote(n.id)}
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
