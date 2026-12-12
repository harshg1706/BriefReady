import { useState } from 'react';
import { Pencil, Trash2, Check, X } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import './RequirementCard.css';

export function RequirementCard({ item, onSave, onRequestDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description || '');

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(item.id, { title: title.trim(), description: description.trim() });
    setEditing(false);
  };

  const handleCancel = () => {
    setTitle(item.title);
    setDescription(item.description || '');
    setEditing(false);
  };

  return (
    <article className="req-card">
      {editing ? (
        <form className="req-card__edit-form" onSubmit={handleSave}>
          <label className="sr-only" htmlFor={`edit-title-${item.id}`}>
            Requirement title
          </label>
          <input
            id={`edit-title-${item.id}`}
            type="text"
            className="req-card__input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <label className="sr-only" htmlFor={`edit-desc-${item.id}`}>
            Requirement description
          </label>
          <textarea
            id={`edit-desc-${item.id}`}
            rows={2}
            className="req-card__textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="req-card__actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleCancel}>
              <X size={14} /> Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              <Check size={14} /> Save
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="req-card__top">
            <h4 className="req-card__title">{item.title}</h4>
            <StatusBadge
              status={item.status}
              customLabel={item.answeredByClient ? 'Answered by client' : undefined}
            />
          </div>

          {item.description && <p className="req-card__desc">{item.description}</p>}

          {item.sourceQuote && (
            <div className="req-card__quote">
              <strong>Original wording:</strong> “{item.sourceQuote}”
            </div>
          )}

          {item.reason && (
            <div className="req-card__quote">
              <strong>Why unclear:</strong> {item.reason}
            </div>
          )}

          {item.why && (
            <div className="req-card__quote">
              <strong>Why needed:</strong> {item.why}
            </div>
          )}

          <div className="req-card__actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setEditing(true)}
              aria-label={`Edit ${item.title}`}
            >
              <Pencil size={14} /> Edit
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onRequestDelete(item)}
              aria-label={`Delete ${item.title}`}
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </>
      )}
    </article>
  );
}
