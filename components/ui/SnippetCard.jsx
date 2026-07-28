'use client';
// components/ui/SnippetCard.jsx
import { useState } from 'react';
import {
  FiStar,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiTag,
  FiX,
  FiClock,
  FiCode,
} from 'react-icons/fi';
import CodeBlock from './CodeBlock';
import styles from '@/styles/card.module.css';

export default function SnippetCard({
  snippet,
  onEdit,
  onDelete,
  onFavoriteToggle,
}) {
  const [deleting, setDeleting] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleDelete = async e => {
    e.stopPropagation();
    if (!confirm('Delete this snippet? This cannot be undone.')) return;
    setDeleting(true);
    await onDelete(snippet._id);
    setDeleting(false);
  };

  const handleEdit = e => {
    e.stopPropagation();
    onEdit(snippet);
  };

  const handleFavorite = e => {
    e.stopPropagation();
    onFavoriteToggle(snippet._id, !snippet.isFavorite);
  };

  const timeAgo = date => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <>
      {/* ── Card ── */}
      <div
        className={`${styles.card} ${deleting ? styles.deleting : ''} fade-in`}
        onClick={() => setExpanded(true)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && setExpanded(true)}
        aria-label={`View snippet: ${snippet.title}`}
      >
        {/* Top accent line */}
        <div className={styles.accentLine} />

        {/* Header */}
        <div className={styles.cardHeader}>
          <div className={styles.cardMeta}>
            {snippet.topic && (
              <span
                className={styles.topicBadge}
                style={{
                  borderColor: snippet.topic.color,
                  color: snippet.topic.color,
                }}
              >
                {snippet.topic.icon} {snippet.topic.name}
              </span>
            )}
            {snippet.isFavorite && (
              <span className={styles.favBadge}>
                <FiStar size={10} fill="currentColor" /> Favorite
              </span>
            )}
          </div>
          <span className={styles.langPill}>
            <FiCode size={11} />
            {snippet.language || 'bash'}
          </span>
        </div>

        {/* Title */}
        <h3 className={styles.cardTitle}>{snippet.title}</h3>

        {/* Description — fixed height slot */}
        <div className={styles.cardDescWrapper}>
          {snippet.description ? (
            <p className={styles.cardDesc}>{snippet.description}</p>
          ) : (
            <p className={styles.cardDescPlaceholder}>No description</p>
          )}
        </div>

        {/* Code preview */}
        <div className={styles.cardCode} onClick={e => e.stopPropagation()}>
          <CodeBlock code={snippet.code} language={snippet.language} preview />
        </div>

        {/* Tags */}
        <div className={styles.tagRow}>
          {snippet.tags?.length > 0 ? (
            <>
              <FiTag size={11} className={styles.tagIcon} />
              {snippet.tags.slice(0, 3).map(tag => (
                <span key={tag} className="badge">
                  {tag}
                </span>
              ))}
              {snippet.tags.length > 3 && (
                <span className={styles.moreTag}>
                  +{snippet.tags.length - 3}
                </span>
              )}
            </>
          ) : (
            <span className={styles.noTag}>No tags</span>
          )}
        </div>

        {/* Footer */}
        <div className={styles.cardFooter}>
          <span className={styles.timeAgo}>
            <FiClock size={11} />
            {timeAgo(snippet.createdAt)}
          </span>

          <div className={styles.actionBtns} onClick={e => e.stopPropagation()}>
            <button
              className={`${styles.actionBtn} ${styles.viewBtn}`}
              onClick={() => setExpanded(true)}
              title="View snippet"
              aria-label="View"
            >
              <FiEye size={14} />
              <span>View</span>
            </button>
            <button
              className={`${styles.actionBtn} ${styles.editBtn}`}
              onClick={handleEdit}
              title="Edit snippet"
              aria-label="Edit"
            >
              <FiEdit2 size={14} />
              <span>Edit</span>
            </button>
            <button
              className={`${styles.actionBtn} ${styles.deleteBtn}`}
              onClick={handleDelete}
              title="Delete snippet"
              disabled={deleting}
              aria-label="Delete"
            >
              <FiTrash2 size={14} />
              <span>{deleting ? '...' : 'Delete'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Expanded Modal ── */}
      {expanded && (
        <div
          className={styles.modalOverlay}
          onClick={() => setExpanded(false)}
          role="dialog"
          aria-modal="true"
          aria-label={snippet.title}
        >
          <div className={styles.modalCard} onClick={e => e.stopPropagation()}>
            {/* Modal Header */}
            <div className={styles.modalHeader}>
              <div className={styles.modalMeta}>
                {snippet.topic && (
                  <span
                    className={styles.topicBadge}
                    style={{
                      borderColor: snippet.topic.color,
                      color: snippet.topic.color,
                    }}
                  >
                    {snippet.topic.icon} {snippet.topic.name}
                  </span>
                )}
                {snippet.isFavorite && (
                  <span className={styles.favBadge}>
                    <FiStar size={10} fill="currentColor" /> Favorite
                  </span>
                )}
                <span className={styles.langPill}>
                  <FiCode size={11} />
                  {snippet.language || 'bash'}
                </span>
              </div>
              <div className={styles.modalHeaderRight}>
                <button
                  className={`${styles.actionBtn} ${snippet.isFavorite ? styles.favActiveBtn : styles.viewBtn}`}
                  onClick={handleFavorite}
                  title={
                    snippet.isFavorite
                      ? 'Remove from favorites'
                      : 'Add to favorites'
                  }
                >
                  <FiStar
                    size={14}
                    fill={snippet.isFavorite ? 'currentColor' : 'none'}
                  />
                  <span>{snippet.isFavorite ? 'Unfav' : 'Fav'}</span>
                </button>
                <button
                  className={`${styles.actionBtn} ${styles.editBtn}`}
                  onClick={e => {
                    handleEdit(e);
                    setExpanded(false);
                  }}
                  title="Edit snippet"
                >
                  <FiEdit2 size={14} />
                  <span>Edit</span>
                </button>
                <button
                  className={`${styles.actionBtn} ${styles.deleteBtn}`}
                  onClick={e => {
                    handleDelete(e);
                    setExpanded(false);
                  }}
                  title="Delete snippet"
                >
                  <FiTrash2 size={14} />
                  <span>Delete</span>
                </button>
                <button
                  className={styles.closeBtn}
                  onClick={() => setExpanded(false)}
                  aria-label="Close"
                >
                  <FiX size={18} />
                </button>
              </div>
            </div>

            {/* Title */}
            <h2 className={styles.modalTitle}>{snippet.title}</h2>

            {/* Description */}
            {snippet.description && (
              <p className={styles.modalDesc}>{snippet.description}</p>
            )}

            {/* Full Code */}
            <div className={styles.modalCode}>
              <CodeBlock code={snippet.code} language={snippet.language} />
            </div>

            {/* Tags */}
            {snippet.tags?.length > 0 && (
              <div className={styles.tagRow} style={{ marginTop: 4 }}>
                <FiTag size={12} className={styles.tagIcon} />
                {snippet.tags.map(tag => (
                  <span key={tag} className="badge">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className={styles.modalFooter}>
              <span className={styles.timeAgo}>
                <FiClock size={12} />
                {timeAgo(snippet.createdAt)}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
