'use client';
// app/(dashboard)/page.jsx — Main Dashboard
import { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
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
      <div className="skeleton" style={{ height: 12, width: '40%' }} />
    </div>
  );
}

function EmptyState({ hasSearch, onAdd }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{hasSearch ? '🔍' : '📭'}</div>
      <h3>{hasSearch ? 'No results found' : 'No snippets yet'}</h3>
      <p>
        {hasSearch
          ? 'Try a different keyword'
          : 'Click the "+ New Snippet" button to add your first snippet'}
      </p>
      {!hasSearch && (
        <button
          className="btn btn-primary"
          onClick={onAdd}
          style={{ marginTop: 8 }}
        >
          ➕ Add First Snippet
        </button>
      )}
    </div>
  );
}

function DashboardContent() {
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
  const searchParams = useSearchParams();
  const filter = searchParams.get('filter');
  const debounceRef = useRef(null);

  const loadSnippets = useCallback(
    async (query = '') => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query) params.set('search', query);
        if (filter === 'favorite') params.set('favorite', 'true');
        const url = `/api/snippets${params.toString() ? `?${params}` : ''}`;
        const res = await fetch(url, { headers: getAuthHeaders() });
        const data = await res.json();
        if (data.snippets) setSnippets(data.snippets);
      } catch {
        toast.error('Failed to load snippets');
      } finally {
        setLoading(false);
      }
    },
    [getAuthHeaders, filter],
  );

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => loadSnippets(searchQuery), 400);
    return () => clearTimeout(debounceRef.current);
  }, [searchQuery, loadSnippets]);

  // Open form from header button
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
        loadSnippets(searchQuery);
        onTopicsChange();
      } else {
        console.error('API Error:', res.status, data);
        toast.error(
          `Error ${res.status}: ${data.error || 'Something went wrong'}`,
        );
      }
    } catch (err) {
      console.error('Submit error:', err);
      toast.error(`Error: ${err.message}`);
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

  const pageTitle = filter === 'favorite' ? '⭐ Favorites' : '📦 All Snippets';

  return (
    <main className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">{pageTitle}</h1>
          {!loading && (
            <p className="page-subtitle">
              {snippets.length} snippet{snippets.length !== 1 ? 's' : ''}
              {searchQuery && ` — results for "${searchQuery}"`}
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <div className="snippets-grid">
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : snippets.length === 0 ? (
        <EmptyState
          hasSearch={!!searchQuery}
          onAdd={() => {
            setEditSnippet(null);
            setFormOpen(true);
          }}
        />
      ) : (
        <div className="snippets-grid">
          {snippets.map(snippet => (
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

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="page-content">
          <div className="snippets-grid">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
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
                <div
                  className="skeleton"
                  style={{ height: 20, width: '60%' }}
                />
                <div
                  className="skeleton"
                  style={{ height: 100, width: '100%' }}
                />
              </div>
            ))}
          </div>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
