import React, { useEffect, useState, useRef } from 'react';
import { FaBell, FaCommentAlt, FaGift, FaCog, FaSearch, FaDownload, FaEllipsisV, FaArrowUp, FaArrowDown, FaPaperPlane, FaRobot } from 'react-icons/fa';
import {
  Container,
  Main,
  Topbar,
  SearchForm,
  SearchInput,
  TopIcons,
  IconBtn,
  Profile,
  DashboardTitle,
  Grid,
  Card,
  PlaceholderBox
} from '../styles//DashboardStyles';
import Sidebar from '../components/Sidebar';
import styled, { createGlobalStyle } from 'styled-components';
import { Pie } from 'react-chartjs-2';
import { Chart, ArcElement } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Bar } from 'react-chartjs-2';
import { BarElement } from 'chart.js';
import logo from '../sk.png';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import gsap from 'gsap'; // <-- Import GSAP
Chart.register(ArcElement, Tooltip, Legend);

// --- Chatbot Styles ---
const GlobalStyle = createGlobalStyle`
  body, #root {
    background: ${({ dark }) => (dark ? '#18181b' : '#f3f5f9')};
    color: ${({ dark }) => (dark ? '#f3f5f9' : '#18181b')};
    transition: background 0.3s, color 0.3s;
  }
`;


const monthLabels = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

function PieChartYouthPerMonth() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch('http://localhost/skonnect-api/youth_per_month.php')
      .then(res => res.json())
      .then(res => setData(res));
  }, []);

  const chartData = {
    labels: data.map(d => monthLabels[d.month - 1]),
    datasets: [{
      data: data.map(d => d.count),
      backgroundColor: [
        '#2563eb', '#6366f1', '#f59e42', '#10b981', '#f43f5e', '#eab308',
        '#14b8a6', '#a21caf', '#f472b6', '#64748b', '#22d3ee', '#f87171'
      ],
    }]
  };

  return (
    <div style={{ maxWidth: 220, margin: '0 auto' }}>
      <Pie
        data={chartData}
        options={{
          plugins: {
            legend: { position: 'bottom' },
            tooltip: { enabled: true }
          }
        }}
      />
    </div>
  );
}

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement
);

// Add this new component for AI Usage Line Chart
function AIUsageChart() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    fetch('http://localhost/skonnect-api/ai_usage.php')
      .then(res => res.json())
      .then(res => {
        // Ensure we have monthly_data array, or use empty array as fallback
        setData(res.monthly_data || []);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Error fetching AI usage data:', err);
        setData([]);
        setIsLoading(false);
      });
  }, []);

  // Return loading state or error state if no data
  if (isLoading) {
    return <div>Loading chart data...</div>;
  }

  if (!data.length) {
    return <div>No data available</div>;
  }

  const chartData = {
    labels: data.map(d => monthLabels[d.month - 1]),
    datasets: [{
      label: 'AI Interactions',
      data: data.map(d => d.count),
      borderColor: '#2563eb',
      backgroundColor: '#2563eb20',
      tension: 0.4,
      fill: true
    }]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Monthly AI Usage'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0
        }
      }
    }
  };

  return <Line data={chartData} options={options} />;
}

// NEW: Bar chart component for engagements
function EngagementsBarChart() {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch('http://localhost/skonnect-api/total_engagements.php')
      .then(res => res.json())
      .then(json => {
        if (!mounted) return;
        // If API returns monthly breakdown use it
        // Expecting shape: { monthly: [ { month: 1, count: 10 }, ... ] }
        if (json.monthly && Array.isArray(json.monthly) && json.monthly.length) {
          const months = json.monthly;
          const labels = months.map(m => monthLabels[(m.month || m.m) - 1] || String(m.month || m.m));
          const data = months.map(m => Number(m.count || 0));
          setChartData({
            labels,
            datasets: [{
              label: 'Engagements',
              data,
              backgroundColor: '#2563eb'
            }]
          });
        } else if (typeof json.last_30_days !== 'undefined' || typeof json.previous_30_days !== 'undefined') {
          // Fallback: show previous 30 vs last 30 days as a simple bar comparison
          const prev = Number(json.previous_30_days || 0);
          const last = Number(json.last_30_days || 0);
          setChartData({
            labels: ['Previous 30 days', 'Last 30 days'],
            datasets: [{
              label: 'Engagements (count)',
              data: [prev, last],
              backgroundColor: ['#f59e42', '#2563eb']
            }]
          });
        } else {
          setChartData(null);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching engagements:', err);
        if (mounted) {
          setChartData(null);
          setLoading(false);
        }
      });
    return () => { mounted = false; };
  }, []);

  if (loading) return <div>Loading engagements chart...</div>;
  if (!chartData) return <div>No engagement data available</div>;

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Total Engagements' }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { precision: 0 }
      }
    }
  };

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <Bar data={chartData} options={options} />
    </div>
  );
}

// NEW: Horizontal Bar chart for Events Per Month
function EventsPerMonthChart() {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch('http://localhost/skonnect-api/events_per_month.php')
      .then(res => res.json())
      .then(json => {
        if (!mounted) return;
        // expecting { monthly: [ { year: 2025, month: 10, count: 5 }, ... ], total: N }
        if (json.monthly && Array.isArray(json.monthly)) {
          const labels = json.monthly.map(m => monthLabels[(m.month || 1) - 1] + ' ' + (m.year || ''));
          const data = json.monthly.map(m => Number(m.count || 0));
          setChartData({
            labels,
            datasets: [{
              label: 'Events',
              data,
              backgroundColor: '#10b981' // green to differ from other charts
            }]
          });
        } else {
          setChartData(null);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching events per month:', err);
        if (mounted) {
          setChartData(null);
          setLoading(false);
        }
      });
    return () => { mounted = false; };
  }, []);

  if (loading) return <div>Loading events chart...</div>;
  if (!chartData) return <div>No events data available</div>;

  const options = {
    indexAxis: 'y', // horizontal bars (unique visual)
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Events Per Month' }
    },
    scales: {
      x: { beginAtZero: true, ticks: { precision: 0 } },
      y: { ticks: { autoSkip: false } }
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <Bar data={chartData} options={options} />
    </div>
  );
}

const Dashboard = () => {
  const [youthCount, setYouthCount] = useState(0);
  const [youthIncrease, setYouthIncrease] = useState(0);
  const [eventCount, setEventCount] = useState(0);
  const [eventIncrease, setEventIncrease] = useState(0);
  const [aiUsage, setAiUsage] = useState(0);
  const [aiUsageIncrease, setAiUsageIncrease] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    // Persist dark mode in localStorage
    const saved = localStorage.getItem('skonnect_dark_mode');
    return saved === 'true';
  });

  // NEW: total engagements state
  const [engagementCount, setEngagementCount] = useState(0);
  const [engagementIncrease, setEngagementIncrease] = useState(0);

  // --- Chatbot State ---
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { user: false, text: "Hi! I'm Skonnect Bot. How can I help you today?" }
  ]);
  const [loading, setLoading] = useState(false); // Loading state for bot response
  const chatBodyRef = useRef(null);

  // Load chat history from XAMPP database (only admin responses)
  useEffect(() => {
    fetch('http://localhost/skonnect-api/chatbot_messages.php')
      .then(res => res.json())
      .then(data => {
        setChatMessages(
          data.length
            ? data.map(msg => ({
                user: msg.sender === 'user',
                text: msg.message
              }))
            : [{ user: false, text: "Hi! I'm Skonnect Bot. How can I help you today?" }]
        );
      })
      .catch(() => {
        setChatMessages([
          { user: false, text: "Hi! I'm Skonnect Bot. How can I help you today?" }
        ]);
      });
  }, []);

  // --- Chatbot Logic ---
  async function sendChatMessage(e) {
    e.preventDefault();
    if (!chatInput.trim() || loading) return;
    const userMsg = chatInput;

    // Add user message to UI
    setChatMessages(msgs => [...msgs, { user: true, text: userMsg }]);
    setChatInput('');
    setLoading(true);

    // Save user message to DB
    fetch('http://localhost/skonnect-api/chatbot_messages.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: 'user',
        message: userMsg
      })
    });

    // Show loading animation for bot response
    setChatMessages(msgs => [...msgs, { user: false, text: "__loading__" }]);

    try {
      // Get bot response from Railway chatbot API
      const response = await fetch('https://skonnect-ai-production-a5f1.up.railway.app/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg })
      });
      const data = await response.json();
      const botMsg = data.response || "No response from chatbot.";

      // Remove loading animation and add bot response
      setChatMessages(msgs => {
        // Remove the last "__loading__" message
        const filtered = msgs.filter((msg, idx) => !(msg.text === "__loading__" && idx === msgs.length - 1));
        return [...filtered, { user: false, text: botMsg }];
      });

      // Save bot message to DB
      fetch('http://localhost/skonnect-api/chatbot_messages.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: 'bot',
          message: botMsg
        })
      });
    } catch (err) {
      setChatMessages(msgs => {
        const filtered = msgs.filter((msg, idx) => !(msg.text === "__loading__" && idx === msgs.length - 1));
        return [
          ...filtered,
          { user: false, text: "Sorry, I couldn't connect to the chatbot." }
        ];
      });
      fetch('http://localhost/skonnect-api/chatbot_messages.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: 'bot',
          message: "Sorry, I couldn't connect to the chatbot."
        })
      });
    }
    setLoading(false);
  }

  // Scroll to bottom on new message
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [chatMessages, chatOpen]);

  useEffect(() => {
    fetch('http://localhost/skonnect-api/youth_count.php')
      .then(res => res.json())
      .then(data => {
        setYouthCount(data.count);
        setYouthIncrease(data.increase_percent);
      })
      .catch(err => {
        setYouthCount(0);
        setYouthIncrease(0);
      });
  }, []);

  useEffect(() => {
    fetch('http://localhost/skonnect-api/event_count.php')
      .then(res => res.json())
      .then(data => {
        setEventCount(data.count);
        setEventIncrease(data.increase_percent);
      })
      .catch(err => {
        setEventCount(0);
        setEventIncrease(0);
      });
  }, []);

  // Add this useEffect after your other useEffects to fetch AI usage data
  useEffect(() => {
    fetch('http://localhost/skonnect-api/ai_usage.php')
      .then(res => res.json())
      .then(data => {
        setAiUsage(data.total);
        setAiUsageIncrease(data.percent_change);
      })
      .catch(err => {
        setAiUsage(0);
        setAiUsageIncrease(0);
      });
  }, []);

  // NEW: fetch total engagements
  useEffect(() => {
    fetch('http://localhost/skonnect-api/total_engagements.php')
      .then(res => res.json())
      .then(data => {
        setEngagementCount(data.total || 0);
        setEngagementIncrease(typeof data.percent_change !== 'undefined' ? data.percent_change : 0);
      })
      .catch(err => {
        setEngagementCount(0);
        setEngagementIncrease(0);
      });
  }, []);
  
  // === Reviews state & data merge (from get_feedback.php + get_pictures.php) ===
  const [reviews, setReviews] = useState([]);
  const [avatarsByEmail, setAvatarsByEmail] = useState({});
  const [reviewsLoading, setReviewsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch('http://localhost/skonnect-api/get_feedback.php').then(r => r.json()).catch(() => []),
      fetch('http://localhost/skonnect-api/get_pictures.php').then(r => r.json()).catch(() => [])
    ]).then(([fb, pics]) => {
      if (!mounted) return;
      // build avatar map by email (lowercase)
      const map = {};
      (Array.isArray(pics) ? pics : []).forEach(p => {
        if (p.email) map[String(p.email).toLowerCase()] = p.image || null;
      });
      setAvatarsByEmail(map);

      const normalized = (Array.isArray(fb) ? fb : []).map(r => ({
        id: r.id,
        name: r.name || r.email || 'Anonymous',
        email: (r.email || '').toLowerCase(),
        message: r.message || '',
        created_at: r.created_at || '',
        avatar: map[(r.email || '').toLowerCase()] || null
      }));

      setReviews(normalized);
      setReviewsLoading(false);
    }).catch(() => {
      if (mounted) {
        setReviews([]);
        setReviewsLoading(false);
      }
    });
    return () => { mounted = false; };
  }, []);

  // Save dark mode preference
  useEffect(() => {
    localStorage.setItem('skonnect_dark_mode', darkMode);
  }, [darkMode]);

  // Close dropdown on outside click
  useEffect(() => {
    const close = (e) => setShowSettings(false);
    if (showSettings) {
      window.addEventListener('click', close);
      return () => window.removeEventListener('click', close);
    }
  }, [showSettings]);

  // GSAP scroll animation refs
  const cardRefs = useRef([]);
  const placeholderRefs = useRef([]);

  useEffect(() => {
    // Animate cards on scroll into view
    cardRefs.current.forEach((card, idx) => {
      if (card) {
        gsap.fromTo(
          card,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            delay: idx * 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 90%',
              toggleActions: 'play none none none'
            }
          }
        );
      }
    });

    // Animate placeholder sections
    placeholderRefs.current.forEach((box, idx) => {
      if (box) {
        gsap.fromTo(
          box,
          { y: 60, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            delay: idx * 0.15,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: box,
              start: 'top 95%',
              toggleActions: 'play none none none'
            }
          }
        );
      }
    });
  }, []);

  return (
    <>
      <GlobalStyle dark={darkMode} />
      <Container style={darkMode ? { background: '#18181b', color: '#f3f5f9' } : {}}>
        <Sidebar darkMode={darkMode} />
        <Main>
          {/* Topbar */}
          <Topbar>
            {/* empty flexible spacer to keep profile aligned to the right */}
            <div style={{ flex: 1 }} />

            <TopIcons>
          
              <Profile>
                <span style={{ fontSize: '0.75rem', color: darkMode ? '#d1d5db' : '#4b5563' }}>Hello, Admin</span>
                <img src={logo} width="32" height="32" style={{ borderRadius: '9999px', objectFit: 'cover' }} />
              </Profile>
            </TopIcons>
          </Topbar>

          {/* Dashboard Header */}
          <DashboardTitle>
            <h2>Dashboard</h2>
            <p>Hi, Admin. Welcome back to SKonnect Admin!</p>
          </DashboardTitle>
          <Grid>
            {[
              {
                img: "https://cdn-icons-png.flaticon.com/512/3790/3790347.png",
                value: youthCount,
                label: "Total Youths",
                change: youthIncrease,
                iconUp: <FaArrowUp />,
                iconDown: <FaArrowDown />
              },
              {
                img: "https://static.vecteezy.com/system/resources/previews/016/314/814/original/transparent-event-schedule-icon-free-png.png",
                value: eventCount,
                label: "Total Events",
                change: eventIncrease,
                iconUp: <FaArrowUp />,
                iconDown: <FaArrowDown />
              },
              {
                img: "https://static.vecteezy.com/system/resources/previews/025/729/534/original/esports-fan-engagement-icon-in-illustration-vector.jpg",
                value: engagementCount, // <-- use fetched total engagements
                label: "Total Engagements",
                change: engagementIncrease, // <-- use fetched percent change
                iconUp: <FaArrowUp />,
                iconDown: <FaArrowDown />
              },
              {
                img: "https://static.vecteezy.com/system/resources/previews/029/453/197/original/ai-and-human-interaction-icon-vector.jpg", // You can update this URL
                value: aiUsage,
                label: "AI Interactions",
                change: aiUsageIncrease,
                iconUp: <FaArrowUp />,
                iconDown: <FaArrowDown />
              }
            ].map((card, idx) => (
              <Card
                key={card.label}
                ref={el => cardRefs.current[idx] = el}
              >
                <img src={card.img} draggable={false} />
                <div className="details">
                  <h4>{card.value}</h4>
                  <p>{card.label}</p>
                  <div className={`change ${card.change >= 0 ? 'up' : 'down'}`}>
                    {card.change >= 0 ? card.iconUp : card.iconDown}
                    {Math.abs(card.change)}% (30 days)
                  </div>
                </div>
              </Card>
            ))}
          </Grid>

          {/* Placeholder Sections */}
          <Grid style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
            <PlaceholderBox ref={el => placeholderRefs.current[0] = el}>
              <h3>📈 Youth Registered Per Month</h3>
              <PieChartYouthPerMonth />
            </PlaceholderBox>
            <PlaceholderBox ref={el => placeholderRefs.current[1] = el}>
              <h3>📉 Engagements Per Month</h3>
              <EngagementsBarChart />
            </PlaceholderBox>
          </Grid>

          <Grid style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
            <PlaceholderBox ref={el => placeholderRefs.current[2] = el}>
              <h3>🤖 AI Usage Trends</h3>
              <AIUsageChart />
            </PlaceholderBox>
            <PlaceholderBox ref={el => placeholderRefs.current[3] = el}>
              <h3>🗺️ Total Events Per Month</h3>
              <EventsPerMonthChart />
            </PlaceholderBox>
          </Grid>

          <PlaceholderBox ref={el => placeholderRefs.current[4] = el}>
            <h3>📝 Youth Reviews</h3>
            {reviewsLoading ? (
              <p>Loading reviews...</p>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                  {reviews.slice(0,4).map((r, i) => (
                    <div key={r.id || i} style={{
                      display: 'flex', gap: 12, alignItems: 'flex-start',
                      background: darkMode ? '#0b1220' : '#fff', padding: 12, borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                    }}>
                      <img
                        src={r.avatar || '/sk.png'}
                        alt={r.name}
                        style={{ width: 48, height: 48, borderRadius: 9999, objectFit: 'cover', flexShrink: 0 }}
                        onError={(e) => { e.target.onerror = null; e.target.src = '/sk.png'; }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <strong style={{ fontSize: 14 }}>{r.name}</strong>
                          <span style={{ fontSize: 12, color: darkMode ? '#9aa4b2' : '#6b7280' }}>{r.created_at ? (new Date(r.created_at)).toLocaleDateString() : ''}</span>
                        </div>
                        <p style={{
                          margin: '6px 0 0', fontSize: 13, color: darkMode ? '#cbd5e1' : '#475569',
                          overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical'
                        }}>{r.message}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {reviews.length === 0 && <p style={{ marginTop: 12 }}>No reviews yet.</p>}

                {reviews.length > 4 && (
                  <div style={{ marginTop: 12, textAlign: 'right' }}>
                    <button
                      onClick={() => window.location.href = '/comments'}
                      style={{
                        background: '#2563eb', color: '#fff', border: 'none', padding: '8px 12px',
                        borderRadius: 8, cursor: 'pointer'
                      }}
                    >
                      View all ({reviews.length}) comments
                    </button>
                  </div>
                )}
              </>
            )}
          </PlaceholderBox>
        </Main>
      </Container>
    </>
  );
};

export default Dashboard;