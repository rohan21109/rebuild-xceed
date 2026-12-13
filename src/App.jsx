import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Users,
  Trophy,
  Sun,
  Moon,
  Pause,
  Play,
  MapPin,
  User,
  FileText,
  BarChart3,
  Search,
  Pin,
  ThumbsUp,
  MessageSquare,
  Bookmark,
  ChevronRight,
  BookOpen,
  ClipboardList,
  Cpu,
  Plus,
  Send,
  X,
} from 'lucide-react';
import HeroScene3D from './components/HeroScene3D.jsx';
import NetworkLab from './components/NetworkLab.jsx';
import FocusStudio from './components/FocusStudio.jsx';
import TodoWorkspace from './components/TodoWorkspace.jsx';
import PracticeQuiz from './components/PracticeQuiz.jsx';
import Modal from './components/Modal.jsx';
import {
  COURSE_INFO,
  INITIAL_MATERIALS,
  INITIAL_POSTS,
  KNOWN_MEMBERS,
  TABS,
  TUFFY_TOPICS,
} from './data/courseData.js';

function useStoredState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, state]);

  return [state, setState];
}

export default function App() {
  const [theme, setTheme] = useStoredState('fe-portal-theme', 'light');
  const [scenePaused, setScenePaused] = useState(false);
  const [activeTab, setActiveTab] = useState('Stream');
  const [modalKey, setModalKey] = useState(null);
  const [hasUnreadNotif, setHasUnreadNotif] = useState(true);

  const [posts, setPosts] = useStoredState('fe-portal-posts', INITIAL_POSTS);
  const [materials, setMaterials] = useStoredState('fe-portal-materials', INITIAL_MATERIALS);
  const [notes, setNotes] = useStoredState('fe-portal-notes', []);
  const [todos, setTodos] = useStoredState('fe-portal-todos', []);

  // Stream UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [openComments, setOpenComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [commentErrors, setCommentErrors] = useState({});
  const [composerOpen, setComposerOpen] = useState(false);
  const [newPostText, setNewPostText] = useState('');
  const [newPostPinned, setNewPostPinned] = useState(false);
  const [newPostError, setNewPostError] = useState('');

  // Materials UI state
  const [matFilter, setMatFilter] = useState('All');
  const [matTitle, setMatTitle] = useState('');
  const [matCat, setMatCat] = useState('Notes');
  const [matDesc, setMatDesc] = useState('');
  const [matError, setMatError] = useState('');

  // Feedback modal state
  const [feedbackCat, setFeedbackCat] = useState('General');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackError, setFeedbackError] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  // Tuffy state
  const [activeTopicId, setActiveTopicId] = useState(TUFFY_TOPICS[0].id);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = posts.filter((p) => {
      if (!q) return true;
      const attach = p.attachment ? p.attachment.name : '';
      return (
        p.author.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        attach.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [posts, searchQuery]);

  const filteredMaterials = useMemo(() => {
    if (matFilter === 'All') return materials;
    return materials.filter((m) => m.category === matFilter);
  }, [materials, matFilter]);

  const toggleLike = (id) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, liked: !p.liked } : p))
    );
  };

  const toggleBookmark = (id) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, bookmarked: !p.bookmarked } : p))
    );
  };

  const togglePin = (id) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, pinned: !p.pinned } : p))
    );
  };

  const handleAddComment = (e, postId) => {
    e.preventDefault();
    const text = (commentDrafts[postId] || '').trim();
    if (!text) {
      setCommentErrors((prev) => ({ ...prev, [postId]: 'Write a comment before posting.' }));
      return;
    }
    setCommentErrors((prev) => ({ ...prev, [postId]: '' }));
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: 'c-' + Date.now(), author: 'You (local)', time: 'Just now', text },
              ],
            }
          : p
      )
    );
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!newPostText.trim()) {
      setNewPostError('Enter an announcement message before publishing.');
      return;
    }
    setNewPostError('');
    const post = {
      id: 'post-' + Date.now(),
      author: 'Dr Harimurugan',
      initials: 'DH',
      role: 'Instructor',
      time: 'Just now (local)',
      pinned: newPostPinned,
      body: newPostText.trim(),
      liked: false,
      bookmarked: false,
      comments: [],
      attachment: null,
    };
    setPosts((prev) => [post, ...prev]);
    setNewPostText('');
    setNewPostPinned(false);
    setComposerOpen(false);
  };

  const handleAddMaterial = (e) => {
    e.preventDefault();
    if (!matTitle.trim()) {
      setMatError('Enter a resource title.');
      return;
    }
    setMatError('');
    setMaterials((prev) => [
      {
        id: 'mat-' + Date.now(),
        title: matTitle.trim(),
        category: matCat,
        meta: `${matCat} · Added locally`,
        author: 'You',
        added: 'Just now',
        description: matDesc.trim() || 'Added to your local class library.',
      },
      ...prev,
    ]);
    setMatTitle('');
    setMatDesc('');
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    const val = feedbackText.trim();
    if (!val) {
      setFeedbackError('Write a message before submitting.');
      return;
    }
    if (val.length > 500) {
      setFeedbackError('Keep your feedback within 500 characters.');
      return;
    }
    setFeedbackError('');
    setFeedbackSent(true);
    setFeedbackText('');
  };

  const openModal = (key) => {
    if (key === 'notifications') setHasUnreadNotif(false);
    if (key === 'feedback') {
      setFeedbackSent(false);
      setFeedbackError('');
    }
    setModalKey(key);
  };

  const activeTopic = TUFFY_TOPICS.find((t) => t.id === activeTopicId) || TUFFY_TOPICS[0];

  const emptyTabs = {
    Shorts: {
      title: 'Shorts',
      heading: 'No short revision clips posted yet',
      text: 'Quick video explainers for CY-202 will appear here once shared by Dr Harimurugan.',
      actionLabel: 'Open Network Lab',
      target: 'Coding',
    },
    Forms: {
      title: 'Forms',
      heading: 'No open class forms',
      text: 'Surveys and sign-up sheets will appear here. Use Anonymous Feedback in the bar above to send a private note now.',
      actionLabel: 'Open Focus & Notes',
      target: 'Tutorials',
    },
    Grades: {
      title: 'Grades',
      heading: 'No grades released yet',
      text: 'Official assessment scores for RCA (DC-I) will be shown here once evaluated and published.',
      actionLabel: 'Try self-study quiz',
      target: 'Quizzes',
    },
    Forum: {
      title: 'Forum',
      heading: 'No discussion threads yet',
      text: 'Q&A threads are not connected in this local app. You can comment directly under any post in the class stream.',
      actionLabel: 'Go to stream',
      target: 'Stream',
    },
  };

  return (
    <div>
      <a href="#main-content" className="skip-link">Skip to course content</a>

      {/* 1. THREE.JS HERO STAGE */}
      <header className="hero-stage">
        <HeroScene3D isPaused={scenePaused} />
        <div className="hero-scrim" aria-hidden="true" />

        <div className="container hero-content">
          <div className="hero-top-row">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{ minWidth: 0 }}
            >
              <div className="course-code-line">
                <span className="code-chip">{COURSE_INFO.room}</span>
                <span>{COURSE_INFO.subject}</span>
                <span>·</span>
                <span>{COURSE_INFO.program}</span>
              </div>
              <h1 className="hero-title">{COURSE_INFO.title}</h1>
              <ul className="hero-meta-list" aria-label="Course metadata">
                <li>
                  <MapPin size={15} aria-hidden="true" />
                  <span>Classroom {COURSE_INFO.room}</span>
                </li>
                <li>
                  <User size={15} aria-hidden="true" />
                  <span>{COURSE_INFO.instructor}</span>
                </li>
                <li>
                  <FileText size={15} aria-hidden="true" />
                  <span>{COURSE_INFO.listedItemsCount} items listed</span>
                </li>
              </ul>
            </motion.div>

            <div className="hero-controls-top">
              <button
                type="button"
                className="hero-icon-btn"
                onClick={() => setScenePaused((p) => !p)}
                aria-label={scenePaused ? 'Play 3D background animation' : 'Pause 3D background animation'}
                title={scenePaused ? 'Play 3D scene' : 'Pause 3D scene'}
              >
                {scenePaused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="hero-icon-btn"
                onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              >
                {theme === 'light' ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="hero-icon-btn"
                onClick={() => openModal('notifications')}
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell size={18} aria-hidden="true" />
                {hasUnreadNotif && <span className="notif-pip" aria-hidden="true" />}
              </button>
            </div>
          </div>

          <div className="hero-bottom-row">
            <div className="hero-action-group">
              <button type="button" className="hero-btn" onClick={() => openModal('people')}>
                <Users size={16} aria-hidden="true" />
                <span>People</span>
                <span className="hero-count">{COURSE_INFO.listedPeopleCount}</span>
              </button>

              <button type="button" className="hero-btn" onClick={() => openModal('leaderboard')}>
                <Trophy size={16} aria-hidden="true" />
                <span>Leaderboard</span>
              </button>

              <button type="button" className="hero-btn" onClick={() => setActiveTab('Coding')}>
                <Cpu size={16} aria-hidden="true" />
                <span>Open Network Lab</span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
              <span className="scene-caption">3D Two-Port Harmonic Model</span>
              <button type="button" className="hero-btn hero-btn--gold" onClick={() => openModal('tuffy')}>
                <span className="tuffy-badge" aria-hidden="true">T</span>
                <span>Learn with Tuffy</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. STICKY NAVIGATION STRIP */}
      <nav className="nav-shell" aria-label="Course sections">
        <div className="container nav-inner">
          <div className="tab-strip" role="tablist" aria-label="Classroom tabs">
            {TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className="tab-btn"
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span>{tab.label}</span>
                  {selected && (
                    <motion.span
                      layoutId="active-tab-underline"
                      className="tab-active-bar"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="nav-utilities">
            <button type="button" className="util-btn" onClick={() => setActiveTab('Coding')}>
              <Cpu size={15} aria-hidden="true" />
              <span>AI Playground</span>
            </button>
            <button type="button" className="util-btn" onClick={() => openModal('feedback')}>
              <span className="status-dot" aria-hidden="true" />
              <span>Anonymous Feedback</span>
            </button>
          </div>
        </div>
      </nav>

      {/* 3. WORKSPACE */}
      <main id="main-content" className="container workspace">
        <section className="main-col" aria-label="Active course view">
          {/* Attendance status strip */}
          <div className="attendance-bar" role="status">
            <div className="attendance-bar-left">
              <strong>
                <BarChart3 size={16} aria-hidden="true" />
                Attendance:
              </strong>
              <span>{COURSE_INFO.attendanceNote}</span>
            </div>
            <span className="mono-tag">{COURSE_INFO.room} · Local preview</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {/* STREAM TAB */}
              {activeTab === 'Stream' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                  <div className="toolbar-row">
                    <div className="search-box">
                      <Search size={17} color="var(--ink-muted)" aria-hidden="true" />
                      <label htmlFor="stream-search" className="sr-only">Search class stream</label>
                      <input
                        id="stream-search"
                        type="search"
                        placeholder="Search announcements, notes, or authors..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      {searchQuery && (
                        <button type="button" className="btn-ghost" onClick={() => setSearchQuery('')} aria-label="Clear search">
                          <X size={16} aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => setComposerOpen((o) => !o)}
                    >
                      <Plus size={16} aria-hidden="true" />
                      {composerOpen ? 'Close composer' : 'New post'}
                    </button>
                  </div>

                  {/* Announcement Composer */}
                  <AnimatePresence>
                    {composerOpen && (
                      <motion.form
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleCreatePost}
                        className="surface-card card-pad"
                        noValidate
                      >
                        <label htmlFor="new-post-body" className="field-label">Post announcement to FE class (saved locally)</label>
                        <textarea
                          id="new-post-body"
                          className="textarea"
                          placeholder="Share a reminder, lecture summary, or study link..."
                          value={newPostText}
                          onChange={(e) => setNewPostText(e.target.value)}
                        />
                        {newPostError && <p className="field-error" role="alert">{newPostError}</p>}
                        <div style={{ marginTop: '0.8rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.875rem', fontWeight: 500 }}>
                            <input
                              type="checkbox"
                              checked={newPostPinned}
                              onChange={(e) => setNewPostPinned(e.target.checked)}
                            />
                            Pin to top of stream
                          </label>
                          <button type="submit" className="btn-primary">
                            <Send size={15} aria-hidden="true" />
                            Publish post
                          </button>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  <div className="section-head">
                    <h2 className="section-title">Class stream</h2>
                    <span className="section-meta">
                      {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'}
                    </span>
                  </div>

                  {filteredPosts.length === 0 ? (
                    <div className="surface-card card-pad">
                      <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>No matching posts</h3>
                      <p className="post-time" style={{ marginTop: '0.4rem' }}>
                        Nothing in the stream matched "{searchQuery}".
                      </p>
                      <button type="button" className="btn-outline" style={{ marginTop: '1rem' }} onClick={() => setSearchQuery('')}>
                        Clear search
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {filteredPosts.map((post) => {
                        const isCommentsOpen = !!openComments[post.id];
                        return (
                          <article
                            key={post.id}
                            className={`surface-card surface-card--interactive card-pad ${post.pinned ? 'surface-card--pinned' : ''}`}
                          >
                            <div className="post-layout">
                              <div className={`avatar ${post.initials === 'MG' ? 'avatar--teal' : ''}`} aria-hidden="true">
                                {post.initials}
                              </div>
                              <div className="post-main">
                                <div className="post-head">
                                  <h3 className="post-author">{post.author}</h3>
                                  {post.pinned && (
                                    <span className="badge-pinned">
                                      <Pin size={12} aria-hidden="true" />
                                      Pinned
                                    </span>
                                  )}
                                </div>
                                <p className="post-time">{post.role} · {post.time}</p>
                                <p className="post-body">{post.body}</p>

                                {post.attachment && (
                                  <div className="attachment-box">
                                    <div className="attachment-left">
                                      <div className="ext-badge" aria-hidden="true">{post.attachment.ext}</div>
                                      <div style={{ minWidth: 0 }}>
                                        <p className="attachment-name">{post.attachment.name}</p>
                                        <p className="attachment-meta">{post.attachment.kind} · {post.attachment.size}</p>
                                      </div>
                                    </div>
                                    <button type="button" className="btn-outline" onClick={() => openModal('attachment')}>
                                      View details
                                    </button>
                                  </div>
                                )}

                                <div className="post-actions">
                                  <button
                                    type="button"
                                    className="btn-ghost"
                                    aria-pressed={post.liked}
                                    onClick={() => toggleLike(post.id)}
                                  >
                                    <ThumbsUp size={15} aria-hidden="true" />
                                    <span>{post.liked ? 'Liked' : 'Like'}</span>
                                  </button>

                                  <button
                                    type="button"
                                    className="btn-ghost"
                                    aria-expanded={isCommentsOpen}
                                    onClick={() => setOpenComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                                  >
                                    <MessageSquare size={15} aria-hidden="true" />
                                    <span>Comment{post.comments.length > 0 ? ` (${post.comments.length})` : ''}</span>
                                  </button>

                                  <button
                                    type="button"
                                    className="btn-ghost"
                                    aria-pressed={post.bookmarked}
                                    onClick={() => toggleBookmark(post.id)}
                                  >
                                    <Bookmark size={15} aria-hidden="true" />
                                    <span>{post.bookmarked ? 'Saved' : 'Save'}</span>
                                  </button>

                                  <button
                                    type="button"
                                    className="btn-ghost"
                                    aria-pressed={post.pinned}
                                    onClick={() => togglePin(post.id)}
                                  >
                                    <Pin size={15} aria-hidden="true" />
                                    <span>{post.pinned ? 'Unpin' : 'Pin'}</span>
                                  </button>
                                </div>

                                {isCommentsOpen && (
                                  <div className="comments-box">
                                    {post.comments.map((c) => (
                                      <div key={c.id} className="comment-item">
                                        <div className="comment-head">
                                          <strong>{c.author}</strong>
                                          <span className="post-time" style={{ margin: 0 }}>{c.time}</span>
                                        </div>
                                        <p className="comment-text">{c.text}</p>
                                      </div>
                                    ))}
                                    <form onSubmit={(e) => handleAddComment(e, post.id)} noValidate>
                                      <div className="row-flex">
                                        <label htmlFor={`c-input-${post.id}`} className="sr-only">Write a comment</label>
                                        <input
                                          id={`c-input-${post.id}`}
                                          className="input"
                                          placeholder="Write a class comment..."
                                          value={commentDrafts[post.id] || ''}
                                          onChange={(e) =>
                                            setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                                          }
                                        />
                                        <button type="submit" className="btn-primary">Post</button>
                                      </div>
                                      {commentErrors[post.id] && (
                                        <p className="field-error" role="alert">{commentErrors[post.id]}</p>
                                      )}
                                    </form>
                                  </div>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* MATERIAL TAB */}
              {activeTab === 'Material' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div className="section-head">
                    <h2 className="section-title">Class material</h2>
                    <span className="section-meta">{filteredMaterials.length} items</span>
                  </div>

                  <div className="chip-row">
                    {['All', 'Slides', 'Notes', 'Links'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className="filter-chip"
                        aria-pressed={matFilter === cat}
                        onClick={() => setMatFilter(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gap: '0.9rem' }}>
                    {filteredMaterials.length === 0 ? (
                      <div className="surface-card card-pad">
                        <p className="post-time" style={{ margin: 0 }}>No {matFilter.toLowerCase()} saved yet. Add one below.</p>
                      </div>
                    ) : (
                      filteredMaterials.map((m) => (
                        <article key={m.id} className="surface-card surface-card--interactive card-pad">
                          <div className="post-layout">
                            <div className="ext-badge" aria-hidden="true">{m.category.slice(0, 3).toUpperCase()}</div>
                            <div className="post-main">
                              <h3 className="post-author">{m.title}</h3>
                              <p className="post-time">{m.meta} · Shared by {m.author}, {m.added}</p>
                              <p className="post-body">{m.description}</p>
                              <div style={{ marginTop: '0.9rem' }}>
                                <button type="button" className="btn-outline" onClick={() => openModal('attachment')}>
                                  View details
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))
                    )}
                  </div>

                  <form className="surface-card card-pad" onSubmit={handleAddMaterial} noValidate>
                    <h3 style={{ margin: '0 0 0.85rem', fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>
                      Add personal reference
                    </h3>
                    <div className="row-flex" style={{ marginBottom: '0.65rem' }}>
                      <div style={{ flex: 2 }}>
                        <label htmlFor="mat-title" className="field-label">Resource title</label>
                        <input id="mat-title" className="input" placeholder="e.g., Week 4 Circuit Problems" value={matTitle} onChange={(e) => setMatTitle(e.target.value)} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label htmlFor="mat-cat" className="field-label">Category</label>
                        <select id="mat-cat" className="select" value={matCat} onChange={(e) => setMatCat(e.target.value)}>
                          <option value="Notes">Notes</option>
                          <option value="Slides">Slides</option>
                          <option value="Links">Links</option>
                        </select>
                      </div>
                    </div>
                    <label htmlFor="mat-desc" className="field-label">Description (optional)</label>
                    <input id="mat-desc" className="input" placeholder="Brief note about what this covers..." value={matDesc} onChange={(e) => setMatDesc(e.target.value)} />
                    {matError && <p className="field-error" role="alert">{matError}</p>}
                    <div style={{ marginTop: '0.85rem' }}>
                      <button type="submit" className="btn-primary">
                        <Plus size={15} aria-hidden="true" />
                        Add to library
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* INTERACTIVE NETWORK LAB */}
              {activeTab === 'Coding' && <NetworkLab />}

              {/* FOCUS STUDIO */}
              {activeTab === 'Tutorials' && (
                <FocusStudio
                  notes={notes}
                  onAddNote={(n) => setNotes((prev) => [n, ...prev])}
                  onDeleteNote={(id) => setNotes((prev) => prev.filter((x) => x.id !== id))}
                />
              )}

              {/* PRACTICE QUIZ */}
              {activeTab === 'Quizzes' && <PracticeQuiz />}

              {/* TODO WORKSPACE */}
              {activeTab === 'Assignments' && (
                <TodoWorkspace
                  todos={todos}
                  onAddTodo={(t) => setTodos((prev) => [t, ...prev])}
                  onToggleTodo={(id) =>
                    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
                  }
                  onDeleteTodo={(id) => setTodos((prev) => prev.filter((t) => t.id !== id))}
                />
              )}

              {/* EMPTY TABS */}
              {emptyTabs[activeTab] && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                  <div className="section-head">
                    <h2 className="section-title">{emptyTabs[activeTab].title}</h2>
                    <span className="section-meta">0 items</span>
                  </div>
                  <div className="surface-card card-pad">
                    <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.3rem' }}>
                      {emptyTabs[activeTab].heading}
                    </h3>
                    <p className="post-body" style={{ marginTop: '0.5rem' }}>{emptyTabs[activeTab].text}</p>
                    <div style={{ marginTop: '1.15rem' }}>
                      <button type="button" className="btn-outline" onClick={() => setActiveTab(emptyTabs[activeTab].target)}>
                        {emptyTabs[activeTab].actionLabel}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* 4. RIGHT RAIL */}
        <aside className="sidebar" aria-label="Course shortcuts and record">
          <div className="surface-card card-pad">
            <h2 className="rail-title">Upcoming &amp; tools</h2>
            <ul className="rail-links">
              <li>
                <button type="button" className="rail-link-btn" onClick={() => setActiveTab('Assignments')}>
                  <span className="rail-link-left">
                    <span className="rail-icon" aria-hidden="true"><ClipboardList size={18} /></span>
                    <span>
                      <span className="rail-label">To-do</span>
                      <span className="rail-sub">{todos.filter((t) => !t.done).length} personal tasks open</span>
                    </span>
                  </span>
                  <ChevronRight size={16} color="var(--ink-muted)" aria-hidden="true" />
                </button>
              </li>
              <li>
                <button type="button" className="rail-link-btn" onClick={() => setActiveTab('Quizzes')}>
                  <span className="rail-link-left">
                    <span className="rail-icon" aria-hidden="true"><FileText size={18} /></span>
                    <span>
                      <span className="rail-label">Quizzes</span>
                      <span className="rail-sub">Practice check &amp; results</span>
                    </span>
                  </span>
                  <ChevronRight size={16} color="var(--ink-muted)" aria-hidden="true" />
                </button>
              </li>
              <li>
                <button type="button" className="rail-link-btn" onClick={() => setActiveTab('Material')}>
                  <span className="rail-link-left">
                    <span className="rail-icon" aria-hidden="true"><BookOpen size={18} /></span>
                    <span>
                      <span className="rail-label">Class material</span>
                      <span className="rail-sub">{materials.length} saved references</span>
                    </span>
                  </span>
                  <ChevronRight size={16} color="var(--ink-muted)" aria-hidden="true" />
                </button>
              </li>
              <li>
                <button type="button" className="rail-link-btn" onClick={() => setActiveTab('Coding')}>
                  <span className="rail-link-left">
                    <span className="rail-icon" aria-hidden="true"><Cpu size={18} /></span>
                    <span>
                      <span className="rail-label">Network Lab</span>
                      <span className="rail-sub">Interactive Z &amp; ABCD solver</span>
                    </span>
                  </span>
                  <ChevronRight size={16} color="var(--ink-muted)" aria-hidden="true" />
                </button>
              </li>
            </ul>
          </div>

          <div className="surface-card card-pad">
            <h2 className="rail-title">Course record</h2>
            <dl className="dl-list">
              <div className="dl-row">
                <dt>Class</dt>
                <dd>{COURSE_INFO.title}</dd>
              </div>
              <div className="dl-row">
                <dt>Program &amp; section</dt>
                <dd>{COURSE_INFO.program}</dd>
              </div>
              <div className="dl-row">
                <dt>Subject &amp; room</dt>
                <dd>{COURSE_INFO.subject} · {COURSE_INFO.room}</dd>
              </div>
              <div className="dl-row">
                <dt>Instructor</dt>
                <dd>{COURSE_INFO.instructor}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>FE class · {COURSE_INFO.subject} · {COURSE_INFO.room}</span>
          <span>Built with React, Three.js, and Framer Motion. Local changes persist in your browser.</span>
        </div>
      </footer>

      {/* MODALS */}
      <Modal
        isOpen={modalKey === 'notifications'}
        title="Notifications"
        onClose={() => setModalKey(null)}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <p style={{ margin: 0 }}>
            <strong>Dr Harimurugan</strong> pinned a notice: Test to check the email notification (4 months ago).
          </p>
          <p style={{ margin: 0 }}>
            <strong>Mudit Golchha</strong> shared Two-Port Networks 30 9 26.pptx (2 months ago).
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={modalKey === 'people'}
        title={`People (${COURSE_INFO.listedPeopleCount} listed)`}
        onClose={() => setModalKey(null)}
      >
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {KNOWN_MEMBERS.map((m) => (
            <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
              <span className={`avatar ${m.tone === 'teal' ? 'avatar--teal' : ''}`} aria-hidden="true">{m.initials}</span>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>{m.name}</div>
                <div className="post-time">{m.role}</div>
              </div>
            </div>
          ))}
          <p className="post-time" style={{ margin: 0 }}>
            The course header lists {COURSE_INFO.listedPeopleCount} total people. The remaining 4 roster entries are not present in the original HTML file.
          </p>
        </div>
      </Modal>

      <Modal
        isOpen={modalKey === 'leaderboard'}
        title="Leaderboard"
        onClose={() => setModalKey(null)}
      >
        <p style={{ margin: 0 }}>
          No graded quiz or assignment scores are recorded yet for FE class (CY-202). Rankings will populate once your instructor publishes results.
        </p>
      </Modal>

      <Modal
        isOpen={modalKey === 'tuffy'}
        title="Learn with Tuffy"
        onClose={() => setModalKey(null)}
      >
        <p style={{ margin: '0 0 0.9rem' }}>
          Quick concept guide for Two-Port Networks (local study preview, no live AI backend connected).
        </p>
        <div className="chip-row" style={{ marginBottom: '0.9rem' }}>
          {TUFFY_TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              className="filter-chip"
              aria-pressed={activeTopicId === t.id}
              onClick={() => setActiveTopicId(t.id)}
            >
              {t.title.split(' (')[0]}
            </button>
          ))}
        </div>
        <div className="surface-card card-pad" style={{ boxShadow: 'none' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'var(--ink-primary)' }}>{activeTopic.title}</h3>
          <p style={{ margin: '0.5rem 0', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent-gold-ink)', background: 'var(--accent-gold-soft)', padding: '0.5rem 0.65rem', borderRadius: 'var(--radius-xs)' }}>
            {activeTopic.formula}
          </p>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>{activeTopic.summary}</p>
        </div>
      </Modal>

      <Modal
        isOpen={modalKey === 'feedback'}
        title="Anonymous Feedback"
        onClose={() => setModalKey(null)}
      >
        {feedbackSent ? (
          <div className="success-banner" role="status">
            Feedback recorded locally in this browser session. No server request was sent.
          </div>
        ) : (
          <form onSubmit={handleFeedbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }} noValidate>
            <p style={{ margin: 0 }}>
              Share feedback on FE class or CY-202. Validated locally inside this browser preview.
            </p>
            <div>
              <label htmlFor="fb-cat" className="field-label">Topic</label>
              <select id="fb-cat" className="select" value={feedbackCat} onChange={(e) => setFeedbackCat(e.target.value)}>
                <option>General</option>
                <option>Lecture pace</option>
                <option>Class notes</option>
                <option>Network Lab</option>
              </select>
            </div>
            <div>
              <label htmlFor="fb-msg" className="field-label">Message</label>
              <textarea
                id="fb-msg"
                className="textarea"
                placeholder="Write your feedback here..."
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.35rem', fontSize: '0.78rem', color: feedbackText.length > 500 ? 'var(--danger)' : 'var(--ink-muted)' }}>
                <span>Category: {feedbackCat}</span>
                <span>{feedbackText.length} / 500</span>
              </div>
              {feedbackError && <p className="field-error" role="alert">{feedbackError}</p>}
            </div>
            <div>
              <button type="submit" className="btn-primary">Submit preview feedback</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        isOpen={modalKey === 'attachment'}
        title="Two-Port Networks 30 9 26.pptx"
        onClose={() => setModalKey(null)}
      >
        <p style={{ margin: '0 0 0.75rem' }}>
          Format: PowerPoint slides (PPTX). Listed size: 12 MB. Shared by Mudit Golchha, 2 months ago.
        </p>
        <p style={{ margin: '0 0 1rem' }}>
          The binary slide deck is not bundled inside this web project. Connect your institute storage URL to enable direct file download.
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setModalKey(null);
            setActiveTab('Coding');
          }}
        >
          <Cpu size={16} aria-hidden="true" />
          Open interactive Network Lab
        </button>
      </Modal>
    </div>
  );
}
