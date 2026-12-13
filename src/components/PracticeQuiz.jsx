import React, { useState } from 'react';
import { PRACTICE_QUIZ } from '../data/courseData.js';
import { RotateCcw } from 'lucide-react';

export default function PracticeQuiz() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const score = PRACTICE_QUIZ.reduce((acc, q) => {
    return acc + (answers[q.id] === q.answerIndex ? 1 : 0);
  }, 0);

  const allAnswered = PRACTICE_QUIZ.every((q) => typeof answers[q.id] === 'number');

  const reset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="section-head">
        <div>
          <h2 className="section-title">Quizzes &amp; Practice</h2>
          <p className="post-time" style={{ marginTop: '0.25rem' }}>
            No official instructor quizzes are released yet. Use the ungraded self-study check below for Two-Port Networks.
          </p>
        </div>
        <span className="mono-tag">Self-study</span>
      </div>

      <div className="surface-card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: '1.3rem' }}>
        {PRACTICE_QUIZ.map((q, idx) => (
          <fieldset key={q.id} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: '0.6rem', color: 'var(--ink-primary)' }}>
              {idx + 1}. {q.question}
            </legend>
            <div style={{ display: 'grid', gap: '0.45rem' }}>
              {q.options.map((opt, oi) => {
                const checked = answers[q.id] === oi;
                const isCorrect = submitted && oi === q.answerIndex;
                const isWrong = submitted && checked && oi !== q.answerIndex;
                return (
                  <label
                    key={opt}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '0.65rem 0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${isCorrect ? 'var(--emerald)' : isWrong ? 'var(--danger)' : checked ? 'var(--accent-gold)' : 'var(--border)'}`,
                      background: isCorrect ? 'var(--emerald-soft)' : isWrong ? 'var(--danger-soft)' : 'var(--bg-canvas)',
                      fontSize: '0.9rem',
                    }}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={checked}
                      disabled={submitted}
                      onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                    />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
            {submitted && (
              <p className="post-time" style={{ marginTop: '0.45rem', color: 'var(--ink-secondary)' }}>
                {q.explanation}
              </p>
            )}
          </fieldset>
        ))}

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
          {!submitted ? (
            <button
              type="button"
              className="btn-primary"
              disabled={!allAnswered}
              onClick={() => setSubmitted(true)}
            >
              Check answers
            </button>
          ) : (
            <>
              <div className="success-banner" role="status">
                Score: {score} / {PRACTICE_QUIZ.length} (self-study only, not recorded as a course grade)
              </div>
              <button type="button" className="btn-outline" onClick={reset}>
                <RotateCcw size={15} aria-hidden="true" />
                Retry practice
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
