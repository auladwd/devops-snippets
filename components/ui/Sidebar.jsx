'use client';
// components/ui/Sidebar.jsx
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FiHome,
  FiStar,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiChevronRight,
  FiX,
  FiCheck,
} from 'react-icons/fi';
import styles from '@/styles/sidebar.module.css';

export default function Sidebar({
  topics,
  onAddTopic,
  onEditTopic,
  onDeleteTopic,
  mobileOpen,
  onMobileClose,
}) {
  const pathname = usePathname();
  const [addingTopic, setAddingTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicIcon, setNewTopicIcon] = useState('📁');
  const [submitting, setSubmitting] = useState(false);

  // Close drawer on route change
  useEffect(() => {
    onMobileClose?.();
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lock body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const ICONS = [
    '🐧',
    '🐳',
    '☸️',
    '🔄',
    '🌿',
    '☁️',
    '🌐',
    '🔒',
    '📊',
    '⚙️',
    '🚀',
    '🗄️',
    '🔧',
    '📁',
  ];

  const handleAddTopic = async e => {
    e.preventDefault();
    if (!newTopicName.trim()) return;
    setSubmitting(true);
    await onAddTopic({ name: newTopicName, icon: newTopicIcon });
    setNewTopicName('');
    setNewTopicIcon('📁');
    setAddingTopic(false);
    setSubmitting(false);
  };

  return (
    <>
      {/* Dim overlay — mobile only */}
      {mobileOpen && (
        <div
          className={styles.mobileOverlay}
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ''}`}
      >
        {/* Logo */}
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⚡</span>
          <div style={{ flex: 1 }}>
            <span className={styles.logoText}>DevOps</span>
            <span className={styles.logoSub}>Snippets</span>
          </div>
          <button
            className={styles.closeMobileBtn}
            onClick={onMobileClose}
            aria-label="Close sidebar"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className={styles.nav}>
          <Link
            href="/"
            className={`${styles.navItem} ${pathname === '/' ? styles.active : ''}`}
          >
            <FiHome size={16} />
            <span>All Snippets</span>
          </Link>
          <Link href="/?filter=favorite" className={styles.navItem}>
            <FiStar size={16} />
            <span>Favorites</span>
          </Link>

          {/* Topics section */}
          <div className={styles.sectionHeader}>
            <span>Topics</span>
            <button
              className={styles.addTopicBtn}
              onClick={() => setAddingTopic(v => !v)}
              title="Add new topic"
              aria-label="Add new topic"
            >
              <FiPlus size={14} />
            </button>
          </div>

          {/* Add topic form */}
          {addingTopic && (
            <form className={styles.addTopicForm} onSubmit={handleAddTopic}>
              <div className={styles.iconPicker}>
                {ICONS.map(icon => (
                  <button
                    key={icon}
                    type="button"
                    className={`${styles.iconBtn} ${newTopicIcon === icon ? styles.iconBtnActive : ''}`}
                    onClick={() => setNewTopicIcon(icon)}
                  >
                    {icon}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className={styles.topicInput}
                placeholder="Topic name..."
                value={newTopicName}
                onChange={e => setNewTopicName(e.target.value)}
                autoFocus
                maxLength={50}
              />
              <div className={styles.formBtns}>
                <button
                  type="submit"
                  className={styles.confirmBtn}
                  disabled={submitting}
                >
                  <FiCheck size={13} />
                </button>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={() => setAddingTopic(false)}
                >
                  <FiX size={13} />
                </button>
              </div>
            </form>
          )}

          {/* Topic list */}
          {topics.map(topic => (
            <TopicItem
              key={topic._id}
              topic={topic}
              isActive={pathname === `/topic/${topic.slug}`}
              onEdit={onEditTopic}
              onDelete={onDeleteTopic}
            />
          ))}

          {topics.length === 0 && !addingTopic && (
            <p className={styles.emptyTopics}>Use + to add your first topic</p>
          )}
        </nav>
      </aside>
    </>
  );
}

function TopicItem({ topic, isActive, onEdit, onDelete }) {
  const [hovering, setHovering] = useState(false);

  return (
    <div
      className={`${styles.topicItem} ${isActive ? styles.active : ''}`}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <Link href={`/topic/${topic.slug}`} className={styles.topicLink}>
        <span className={styles.topicIcon}>{topic.icon}</span>
        <span className={styles.topicName}>{topic.name}</span>
        {topic.snippetCount > 0 && (
          <span className={styles.topicCount}>{topic.snippetCount}</span>
        )}
        {!hovering && <FiChevronRight size={12} className={styles.chevron} />}
      </Link>
      {hovering && (
        <div className={styles.topicActions}>
          <button
            className={styles.topicActionBtn}
            onClick={() => onEdit(topic)}
            title="Edit topic"
          >
            <FiEdit2 size={11} />
          </button>
          <button
            className={`${styles.topicActionBtn} ${styles.topicDeleteBtn}`}
            onClick={() => onDelete(topic._id)}
            title="Delete topic"
          >
            <FiTrash2 size={11} />
          </button>
        </div>
      )}
    </div>
  );
}
