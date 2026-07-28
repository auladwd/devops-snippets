'use client';
// components/ui/SnippetForm.jsx
import { useState, useEffect } from 'react';
import { FiX, FiSave, FiPlus } from 'react-icons/fi';
import styles from '@/styles/modal.module.css';

const LANGUAGES = [
  { value: 'bash', label: '🐚 Bash' },
  { value: 'shell', label: '🖥️ Shell' },
  { value: 'powershell', label: '💙 PowerShell' },
  { value: 'yaml', label: '📄 YAML' },
  { value: 'json', label: '📋 JSON' },
  { value: 'dockerfile', label: '🐳 Dockerfile' },
  { value: 'nginx', label: '🌐 Nginx' },
  { value: 'javascript', label: '⚡ JavaScript' },
  { value: 'python', label: '🐍 Python' },
  { value: 'xml', label: '📝 XML' },
  { value: 'toml', label: '⚙️ TOML' },
  { value: 'ini', label: '🔧 INI' },
  { value: 'sql', label: '🗄️ SQL' },
  { value: 'go', label: '🦫 Go' },
  { value: 'text', label: '📃 Text' },
];

const DEFAULT_FORM = {
  title: '',
  code: '',
  language: 'bash',
  description: '',
  topic: '',
  tags: '',
};

export default function SnippetForm({
  isOpen,
  onClose,
  onSubmit,
  topics,
  editData,
}) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const isEditing = !!editData;

  useEffect(() => {
    if (editData) {
      setForm({
        title: editData.title || '',
        code: editData.code || '',
        language: editData.language || 'bash',
        description: editData.description || '',
        topic: editData.topic?._id || editData.topic || '',
        tags: (editData.tags || []).join(', '),
      });
    } else {
      setForm(DEFAULT_FORM);
    }
  }, [editData, isOpen]);

  const handleChange = e => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title || !form.code || !form.topic) return;
    setSubmitting(true);
    const payload = {
      ...form,
      tags: form.tags
        ? form.tags
            .split(',')
            .map(t => t.trim())
            .filter(Boolean)
        : [],
    };
    await onSubmit(payload);
    setSubmitting(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>
            {isEditing ? '✏️ Edit Snippet' : '➕ New Snippet'}
          </h2>
          <button
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Form */}
        <form className={styles.form} onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              name="title"
              className="form-input"
              placeholder="e.g. Start a Docker container"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={150}
            />
          </div>

          {/* Topic + Language */}
          <div className={styles.twoCol}>
            <div className="form-group">
              <label className="form-label">Topic *</label>
              <select
                name="topic"
                className="form-select"
                value={form.topic}
                onChange={handleChange}
                required
              >
                <option value="">— Select a topic —</option>
                {topics.map(t => (
                  <option key={t._id} value={t._id}>
                    {t.icon} {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Language *</label>
              <select
                name="language"
                className="form-select"
                value={form.language}
                onChange={handleChange}
              >
                {LANGUAGES.map(l => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Code */}
          <div className="form-group">
            <label className="form-label">Code / Command *</label>
            <textarea
              name="code"
              className="form-textarea"
              placeholder="Paste your code or command here..."
              value={form.code}
              onChange={handleChange}
              required
              rows={8}
              style={{ minHeight: '180px' }}
              spellCheck={false}
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description (optional)</label>
            <textarea
              name="description"
              className="form-textarea"
              placeholder="Brief description of what this code does..."
              value={form.description}
              onChange={handleChange}
              rows={3}
              style={{ minHeight: '80px', fontFamily: 'Inter, sans-serif' }}
            />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              name="tags"
              className="form-input"
              placeholder="e.g. docker, container, networking"
              value={form.tags}
              onChange={handleChange}
            />
          </div>

          {/* Actions */}
          <div className={styles.formActions}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !form.title || !form.code || !form.topic}
            >
              {submitting ? (
                <span className={styles.spinner} />
              ) : isEditing ? (
                <>
                  <FiSave size={14} /> Save Changes
                </>
              ) : (
                <>
                  <FiPlus size={14} /> Add Snippet
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
