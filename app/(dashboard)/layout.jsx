'use client';
// app/(dashboard)/layout.jsx
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import toast from 'react-hot-toast';

export const DashboardContext = createContext(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardLayout');
  return ctx;
}

export default function DashboardLayout({ children }) {
  const { user, loading, getAuthHeaders } = useAuth();
  const router = useRouter();
  const [topics, setTopics] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSnippetForm, setShowSnippetForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auth guard
  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  // Load topics
  const loadTopics = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/topics', { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.topics) setTopics(data.topics);
    } catch {
      toast.error('Failed to load topics');
    }
  }, [user, getAuthHeaders]);

  useEffect(() => {
    if (user) loadTopics();
  }, [user, loadTopics]);

  // Add topic
  const handleAddTopic = async topicData => {
    try {
      const res = await fetch('/api/topics', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(topicData),
      });
      const data = await res.json();
      if (res.ok) {
        setTopics(prev => [...prev, data.topic]);
        toast.success(`Topic "${data.topic.name}" created`);
      } else {
        toast.error(data.error || 'Failed to create topic');
      }
    } catch {
      toast.error('Failed to create topic');
    }
  };

  // Edit topic
  const handleEditTopic = async topic => {
    const newName = prompt('New topic name:', topic.name);
    if (!newName || newName === topic.name) return;
    try {
      const res = await fetch(`/api/topics/${topic._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: newName,
          icon: topic.icon,
          color: topic.color,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setTopics(prev =>
          prev.map(t => (t._id === topic._id ? data.topic : t)),
        );
        toast.success('Topic updated');
      } else {
        toast.error(data.error || 'Failed to update topic');
      }
    } catch {
      toast.error('Failed to update topic');
    }
  };

  // Delete topic
  const handleDeleteTopic = async topicId => {
    if (
      !confirm('Delete this topic and all its snippets? This cannot be undone.')
    )
      return;
    try {
      const res = await fetch(`/api/topics/${topicId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        setTopics(prev => prev.filter(t => t._id !== topicId));
        toast.success('Topic deleted');
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to delete topic');
      }
    } catch {
      toast.error('Failed to delete topic');
    }
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-primary)',
        }}
      >
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚡</div>
          <p style={{ fontSize: 14 }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <DashboardContext.Provider
      value={{
        topics,
        searchQuery,
        setSearchQuery,
        showSnippetForm,
        setShowSnippetForm,
        getAuthHeaders,
        onTopicsChange: loadTopics,
      }}
    >
      <div className="app-layout">
        <Sidebar
          topics={topics}
          onAddTopic={handleAddTopic}
          onEditTopic={handleEditTopic}
          onDeleteTopic={handleDeleteTopic}
          mobileOpen={sidebarOpen}
          onMobileClose={() => setSidebarOpen(false)}
        />
        <div className="main-content">
          <Header
            onAddSnippet={() => setShowSnippetForm(true)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onMenuToggle={() => setSidebarOpen(v => !v)}
          />
          {children}
        </div>
      </div>
    </DashboardContext.Provider>
  );
}
