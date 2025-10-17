import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import SidebarNav from '../components/Sidebar';
import {
  FaBullhorn, FaCalendarAlt, FaExclamationTriangle, FaBell,
  FaTrashAlt, FaUpload
} from 'react-icons/fa';

// === Layout Containers ===
const PageContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background: ${({ dark }) => (dark ? '#0f172a' : '#f8fafc')};
  font-family: 'Inter', sans-serif;
`;

const ContentContainer = styled.div`
  flex: 1;
  padding: 2rem 3rem;
  display: flex;
  justify-content: center;
  align-items: flex-start;
`;

const SectionWrapper = styled.div`
  background: ${({ dark }) => (dark ? '#1e293b' : '#fff')};
  border-radius: 1.25rem;
  box-shadow: 0 6px 20px rgba(0,0,0,0.06);
  padding: 2rem 2.5rem;
  width: 100%;
  max-width: 1100px;
`;

// === Headings ===
const SectionHeader = styled.h2`
  font-size: 1.6rem;
  font-weight: 700;
  color: ${({ dark }) => (dark ? '#e2e8f0' : '#1e293b')};
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-bottom: 2px solid ${({ dark }) => (dark ? '#334155' : '#e2e8f0')};
  padding-bottom: 0.75rem;
  margin-bottom: 1.5rem;
`;

// === Form Components ===
const Form = styled.form`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 2rem;
`;

const Input = styled.input`
  flex: 1;
  min-width: 200px;
  padding: 0.8rem 1rem;
  border-radius: 0.75rem;
  border: 1.5px solid ${({ dark }) => (dark ? '#334155' : '#cbd5e1')};
  background: ${({ dark }) => (dark ? '#0f172a' : '#f9fafb')};
  color: ${({ dark }) => (dark ? '#e2e8f0' : '#1e293b')};
  font-size: 1rem;
  transition: all 0.2s;

  &:focus {
    border-color: #3b82f6;
    outline: none;
    box-shadow: 0 0 0 2px rgba(59,130,246,0.15);
  }
`;

const TextArea = styled.textarea`
  flex: 2;
  min-width: 240px;
  padding: 0.8rem 1rem;
  border-radius: 0.75rem;
  border: 1.5px solid ${({ dark }) => (dark ? '#334155' : '#cbd5e1')};
  background: ${({ dark }) => (dark ? '#0f172a' : '#f9fafb')};
  color: ${({ dark }) => (dark ? '#e2e8f0' : '#1e293b')};
  resize: vertical;
  min-height: 80px;
  font-size: 1rem;

  &:focus {
    border-color: #3b82f6;
    outline: none;
    box-shadow: 0 0 0 2px rgba(59,130,246,0.15);
  }
`;

const Select = styled.select`
  flex: 1;
  min-width: 160px;
  padding: 0.8rem 1rem;
  border-radius: 0.75rem;
  border: 1.5px solid ${({ dark }) => (dark ? '#334155' : '#cbd5e1')};
  background: ${({ dark }) => (dark ? '#0f172a' : '#f9fafb')};
  color: ${({ dark }) => (dark ? '#e2e8f0' : '#1e293b')};
  font-size: 1rem;

  &:focus {
    border-color: #3b82f6;
    outline: none;
    box-shadow: 0 0 0 2px rgba(59,130,246,0.15);
  }
`;

const Button = styled.button`
  background: ${({ variant }) =>
    variant === 'delete' ? '#ef4444' :
    variant === 'secondary' ? '#475569' :
    '#2563eb'};
  color: #fff;
  border: none;
  border-radius: 0.75rem;
  padding: 0.8rem 1.2rem;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.25s;
  font-weight: 500;

  &:hover {
    background: ${({ variant }) =>
      variant === 'delete' ? '#dc2626' :
      variant === 'secondary' ? '#334155' :
      '#1e40af'};
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

// === Announcements Display ===
const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.25rem;
`;

const Card = styled.div`
  background: ${({ dark }) => (dark ? '#0f172a' : '#f9fafb')};
  border-radius: 0.75rem;
  padding: 1.25rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  transition: all 0.25s ease-in-out;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 4px 14px rgba(0,0,0,0.08);
  }
`;

const CardTitle = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: ${({ dark }) => (dark ? '#f1f5f9' : '#1e293b')};
  margin-bottom: 0.5rem;
`;

const CardBody = styled.p`
  font-size: 0.95rem;
  color: ${({ dark }) => (dark ? '#cbd5e1' : '#475569')};
  margin-bottom: 0.75rem;
`;

const CardDate = styled.span`
  font-size: 0.85rem;
  color: ${({ dark }) => (dark ? '#94a3b8' : '#64748b')};
`;

const IconWrapper = styled.span`
  font-size: 1.1rem;
  margin-right: 0.4rem;
`;

// === Highlights Section ===
const HighlightsSection = styled.div`
  margin-top: 3rem;
`;

const HighlightCard = styled.div`
  background: ${({ dark }) => (dark ? '#0f172a' : '#f9fafb')};
  border-radius: 1rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  overflow: hidden;
  transition: transform 0.25s;

  &:hover {
    transform: translateY(-3px);
  }
`;

const HighlightImage = styled.img`
  width: 100%;
  height: 220px;
  object-fit: cover;
`;

const HighlightContent = styled.div`
  padding: 1.25rem;
`;

const HighlightTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: ${({ dark }) => (dark ? '#f1f5f9' : '#1e293b')};
  margin-bottom: 0.5rem;
`;

const HighlightDesc = styled.p`
  font-size: 0.9rem;
  color: ${({ dark }) => (dark ? '#cbd5e1' : '#475569')};
`;

// === Delete Modal ===
const ModalOverlay = styled.div`
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
`;

const ModalBox = styled.div`
  background: ${({ dark }) => (dark ? '#1e293b' : '#fff')};
  color: ${({ dark }) => (dark ? '#e2e8f0' : '#1e293b')};
  border-radius: 1rem;
  padding: 2rem 2.5rem;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  text-align: center;
  max-width: 400px;
`;

const ModalActions = styled.div`
  margin-top: 1.5rem;
  display: flex;
  justify-content: center;
  gap: 1rem;
`;

// === Type Icon ===
const AnnouncementTypeIcon = ({ type }) => {
  const icons = {
    General: <FaBullhorn color="#3b82f6" />,
    Event: <FaCalendarAlt color="#10b981" />,
    Alert: <FaExclamationTriangle color="#f43f5e" />,
    Reminder: <FaBell color="#eab308" />
  };
  return icons[type] || null;
};

// === MAIN COMPONENT ===
const Announcements = ({ darkMode = false }) => {
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('General');
  const [posting, setPosting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [highlights, setHighlights] = useState([]);
  const [hTitle, setHTitle] = useState('');
  const [hDesc, setHDesc] = useState('');
  const [hArticle, setHArticle] = useState('');
  const [hImage, setHImage] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [highlightLoading, setHighlightLoading] = useState(false);
  const [editingHighlight, setEditingHighlight] = useState(null);

  useEffect(() => {
    fetch('http://localhost/skonnect-api/announcements.php')
      .then(res => res.json())
      .then(setAnnouncements)
      .catch(() => setAnnouncements([]));
  }, []);

  useEffect(() => {
    fetch('http://localhost/skonnect-api/highlights.php')
      .then(res => res.json())
      .then(setHighlights)
      .catch(() => setHighlights([]));
  }, []);

  async function postAnnouncement(e) {
    e.preventDefault();
    if (!title.trim() || !message.trim() || posting) return;
    setPosting(true);
    try {
      await fetch('http://192.168.8.228/skonnect-api/announcements.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, message, type })
      });
      setTitle('');
      setMessage('');
      setType('General');
      const data = await fetch('http://192.168.8.228/skonnect-api/announcements.php').then(r => r.json());
      setAnnouncements(data);
    } catch (err) {
      console.error('Post announcement error', err);
    } finally {
      setPosting(false);
    }
  }

  async function confirmDeleteAnnouncement() {
    if (!deleteId) return;
    try {
      const response = await fetch('http://192.168.8.228/skonnect-api/delete_announcement.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: deleteId })
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && (result.success || result.affected_rows !== 0)) {
        setAnnouncements(prev => prev.filter(a => a.id !== deleteId));
      } else {
        // fallback refresh
        const data = await fetch('http://192.168.8.228/skonnect-api/announcements.php').then(r => r.json());
        setAnnouncements(data);
      }
    } catch (err) {
      console.error('Delete error', err);
    } finally {
      setModalOpen(false);
      setDeleteId(null);
    }
  }

  // Highlights handlers
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Image must be < 2MB');
      return;
    }
    if (!file.type.match('image/(jpeg|png|gif)')) {
      alert('Supported: JPEG, PNG, GIF');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
        setHImage(reader.result);
        setImagePreview(reader.result);
      } else {
        alert('Invalid image');
      }
    };
    reader.onerror = () => {
      alert('Error reading file');
    };
    reader.readAsDataURL(file);
  };

  const resetHighlightForm = () => {
    setHTitle('');
    setHDesc('');
    setHArticle('');
    setHImage('');
    setImagePreview('');
    setEditingHighlight(null);
  };

  const handleEditHighlight = (h) => {
    setEditingHighlight(h);
    setHTitle(h.title || '');
    setHDesc(h.description || '');
    setHArticle(h.article_text || '');
    setHImage(h.image || '');
    setImagePreview(h.image || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  async function postHighlight(e) {
    e.preventDefault();
    if (!hTitle.trim() || !hDesc.trim() || !hArticle.trim() || highlightLoading) return;
    if (!hImage && !editingHighlight) {
      alert('Please select an image');
      return;
    }
    setHighlightLoading(true);
    try {
      const endpoint = editingHighlight ? 'http://192.168.8.228/skonnect-api/edit_highlight.php' : 'http://192.168.8.228/skonnect-api/highlights.php';
      const method = editingHighlight ? 'PUT' : 'POST';
      const body = {
        id: editingHighlight?.id,
        title: hTitle,
        description: hDesc,
        article_text: hArticle,
        image: hImage
      };
      await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await fetch('http://192.168.8.228/skonnect-api/highlights.php').then(r => r.json());
      setHighlights(data);
      resetHighlightForm();
    } catch (err) {
      console.error('Highlight post error', err);
    } finally {
      setHighlightLoading(false);
    }
  }

  const handleDeleteHighlight = async (id) => {
    if (!window.confirm('Delete this highlight?')) return;
    try {
      const res = await fetch('http://192.168.8.228/skonnect-api/delete_highlight.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        setHighlights(prev => prev.filter(h => h.id !== id));
      }
    } catch (err) {
      console.error('Delete highlight err', err);
    }
  };

  return (
    <PageContainer dark={darkMode}>
      <SidebarNav />
      <ContentContainer>
        <SectionWrapper dark={darkMode}>
          {/* === Announcements Section === */}
          <SectionHeader dark={darkMode}>
            📢 Announcements
          </SectionHeader>

          <Form onSubmit={postAnnouncement}>
            <Input
              placeholder="Title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              dark={darkMode}
              disabled={posting}
            />
            <Select value={type} onChange={e => setType(e.target.value)} dark={darkMode} disabled={posting}>
              <option value="General">General</option>
              <option value="Event">Event</option>
              <option value="Alert">Alert</option>
              <option value="Reminder">Reminder</option>
            </Select>
            <TextArea
              placeholder="Type announcement message..."
              value={message}
              onChange={e => setMessage(e.target.value)}
              dark={darkMode}
              disabled={posting}
            />
            <Button type="submit" disabled={posting}>{posting ? 'Posting...' : 'Post'}</Button>
          </Form>

          <CardGrid>
            {announcements.length === 0 && <p>No announcements yet.</p>}
            {announcements.map((a, i) => (
              <Card key={a.id || i} dark={darkMode}>
                <CardTitle dark={darkMode}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <IconWrapper><AnnouncementTypeIcon type={a.type} /></IconWrapper>
                    <span>{a.title}</span>
                  </span>
                  <div>
                    <Button
                      variant="delete"
                      onClick={() => { setDeleteId(a.id); setModalOpen(true); }}
                      title="Delete announcement"
                    >
                      <FaTrashAlt />
                    </Button>
                  </div>
                </CardTitle>
                <CardBody dark={darkMode}>{a.message}</CardBody>
                <CardDate dark={darkMode}>{a.created_at}</CardDate>
              </Card>
            ))}
          </CardGrid>

          {/* === Highlights Section === */}
          <HighlightsSection>
            <SectionHeader dark={darkMode}>✨ Highlights</SectionHeader>

            <Form onSubmit={postHighlight}>
              <Input
                placeholder="Highlight Title"
                value={hTitle}
                onChange={e => setHTitle(e.target.value)}
                dark={darkMode}
                disabled={highlightLoading}
              />
              <Input
                placeholder="Short description"
                value={hDesc}
                onChange={e => setHDesc(e.target.value)}
                dark={darkMode}
                disabled={highlightLoading}
              />
              <div style={{ flex: 1, minWidth: 180 }}>
                <label style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '0.6rem 0.8rem', borderRadius: 12,
                  border: `1.5px solid ${darkMode ? '#334155' : '#cbd5e1'}`,
                  background: darkMode ? '#0f172a' : '#f9fafb',
                  color: darkMode ? '#e2e8f0' : '#1e293b',
                  cursor: 'pointer'
                }}>
                  <FaUpload /> <span style={{ fontSize: 14 }}>{imagePreview ? 'Change Image' : 'Upload Image'}</span>
                  <input type="file" accept="image/*" onChange={handleImageSelect} style={{ display: 'none' }} />
                </label>
                {imagePreview && <img src={imagePreview} alt="preview" style={{ marginTop: 8, width: '100%', borderRadius: 8, maxHeight: 160, objectFit: 'cover' }} />}
              </div>

              <TextArea
                placeholder="Full article text..."
                value={hArticle}
                onChange={e => setHArticle(e.target.value)}
                dark={darkMode}
                style={{ minHeight: 120 }}
                disabled={highlightLoading}
              />

              <div style={{ display: 'flex', gap: 8, width: '100%' }}>
                <Button type="submit" disabled={highlightLoading}>{highlightLoading ? 'Saving...' : (editingHighlight ? 'Update Highlight' : 'Add Highlight')}</Button>
                {editingHighlight ? <Button type="button" variant="secondary" onClick={resetHighlightForm}>Cancel</Button> : null}
              </div>
            </Form>

            <CardGrid style={{ marginTop: 12 }}>
              {highlights.map((h, idx) => (
                <HighlightCard key={h.id || idx} dark={darkMode}>
                  <HighlightImage
                    src={h.image || '/sk.png'}
                    alt={h.title}
                    onError={(e) => { e.target.onerror = null; e.target.src = '/sk.png'; }}
                  />
                  <HighlightContent>
                    <HighlightTitle dark={darkMode}>{h.title}</HighlightTitle>
                    <HighlightDesc dark={darkMode}>{h.description}</HighlightDesc>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      <Button onClick={() => handleEditHighlight(h)} variant="secondary">Edit</Button>
                      <Button onClick={() => handleDeleteHighlight(h.id)} variant="delete">Delete</Button>
                    </div>
                  </HighlightContent>
                </HighlightCard>
              ))}
            </CardGrid>
          </HighlightsSection>

          {modalOpen && (
            <ModalOverlay>
              <ModalBox dark={darkMode}>
                <h3>Delete Announcement</h3>
                <p>Are you sure you want to delete this announcement? This action cannot be undone.</p>
                <ModalActions>
                  <Button variant="secondary" onClick={() => { setModalOpen(false); setDeleteId(null); }}>Cancel</Button>
                  <Button variant="delete" onClick={confirmDeleteAnnouncement}>Delete</Button>
                </ModalActions>
              </ModalBox>
            </ModalOverlay>
          )}
        </SectionWrapper>
      </ContentContainer>
    </PageContainer>
  );
};

export default Announcements;
