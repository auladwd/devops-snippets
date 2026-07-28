'use client';
// app/(dashboard)/topic/[slug]/page.jsx
import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { useDashboard } from '@/app/(dashboard)/layout';
import SnippetCard from '@/components/ui/SnippetCard';
import SnippetForm from '@/components/ui/SnippetForm';
import toast from 'react-hot-toast';

function SkeletonCard() {
  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div className="skeleton" style={{ height: 20, width: '60%' }} />
      <div className="skeleton" style={{ height: 14, width: '85%' }} />
      <div className="skeleton" style={{ height: 100, width: '100%' }} />
    </div>
  );
}

export default function TopicPage() {
  const { slug } = useParams();
  const { getAuthHeaders, getValidToken } = useAuth();
  const {
    topics,
    searchQuery,
    showSnippetForm,
    setShowSnippetForm,
    onTopicsChange,
  } = useDashboard();

  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editSnippet, setEditSnippet] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  const currentTopic = topics.find(t => t.slug === slug);

  const loadSnippets = useCallback(async () => {
    if (!currentTopic) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/snippets?topic=${currentTopic._id}`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (data.snippets) setSnippets(data.snippets);
    } catch {
      toast.error('Failed to load snippets');
    } finally {
      setLoading(false);
    }
  }, [currentTopic, getAuthHeaders]);

  useEffect(() => {
    loadSnippets();
  }, [loadSnippets]);

  useEffect(() => {
    if (showSnippetForm) {
      setEditSnippet(null);
      setFormOpen(true);
      setShowSnippetForm(false);
    }
  }, [showSnippetForm, setShowSnippetForm]);

  const handleSubmitSnippet = async formData => {
    const isEditing = !!editSnippet;
    try {
      const freshToken = await getValidToken();
      if (!freshToken) {
        toast.error('Session expired. Please sign in again.');
        return;
      }
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${freshToken}`,
      };
      const res = await fetch(
        isEditing ? `/api/snippets/${editSnippet._id}` : '/api/snippets',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers,
          body: JSON.stringify(formData),
        },
      );
      const data = await res.json();
      if (res.ok) {
        toast.success(isEditing ? 'Snippet updated' : 'Snippet added ✅');
        loadSnippets();
        onTopicsChange();
      } else {
        toast.error(data.error || 'Something went wrong');
      }
    } catch {
      toast.error('Something went wrong');
    }
  };

  const handleDeleteSnippet = async id => {
    try {
      const res = await fetch(`/api/snippets/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setSnippets(prev => prev.filter(s => s._id !== id));
        toast.success('Snippet deleted');
        onTopicsChange();
      }
    } catch {
      toast.error('Failed to delete snippet');
    }
  };

  const handleFavoriteToggle = async (id, isFavorite) => {
    try {
      const res = await fetch(`/api/snippets/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ isFavorite }),
      });
      if (res.ok) {
        setSnippets(prev =>
          prev.map(s => (s._id === id ? { ...s, isFavorite } : s)),
        );
        toast.success(
          isFavorite ? '⭐ Added to favorites' : 'Removed from favorites',
        );
      }
    } catch {
      toast.error('Something went wrong');
    }
  };

  const filtered = searchQuery
    ? snippets.filter(
        s =>
          s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.tags?.some(t =>
            t.toLowerCase().includes(searchQuery.toLowerCase()),
          ),
      )
    : snippets;

  return (
    <main className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {currentTopic?.icon || '📁'} {currentTopic?.name || slug}
          </h1>
          <p className="page-subtitle">
            {loading
              ? 'Loading...'
              : `${filtered.length} snippet${filtered.length !== 1 ? 's' : ''}`}
            {searchQuery && ` — filtered by "${searchQuery}"`}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="snippets-grid">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            {searchQuery ? '🔍' : currentTopic?.icon || '📁'}
          </div>
          <h3>
            {searchQuery ? 'No results found' : 'No snippets in this topic'}
          </h3>
          <p>
            {searchQuery
              ? 'Try a different keyword'
              : 'Use the button above to add your first snippet here'}
          </p>
          {!searchQuery && (
            <button
              className="btn btn-primary"
              onClick={() => {
                setEditSnippet(null);
                setFormOpen(true);
              }}
              style={{ marginTop: 8 }}
            >
              ➕ Add Snippet
            </button>
          )}
        </div>
      ) : (
        <div className="snippets-grid">
          {filtered.map(snippet => (
            <SnippetCard
              key={snippet._id}
              snippet={snippet}
              onEdit={s => {
                setEditSnippet(s);
                setFormOpen(true);
              }}
              onDelete={handleDeleteSnippet}
              onFavoriteToggle={handleFavoriteToggle}
            />
          ))}
        </div>
      )}

      <SnippetForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditSnippet(null);
        }}
        onSubmit={handleSubmitSnippet}
        topics={topics}
        editData={editSnippet}
      />
    </main>
  );
}
