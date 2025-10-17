import React, { useState, useEffect } from "react";
import {
  FaBell,
  FaComments,
  FaUsers,
  FaCog,
  FaRobot,
  FaSearch,
} from "react-icons/fa";
import SidebarNav from "../components/Sidebar";
import {
  Layout,
  ContentWrapper,
  TopBar,
  SearchForm,
  SearchInput,
  ActionButtons,
  ActionButton,
  Heading,
  SubHeading,
  CommentsList,
  CommentCard,
  CommentHeader,
  Avatar,
  UserInfo,
  UserName,
  TimeStamp,
  CommentText,
  CommentActions,
  ActionLink,
  ChatbotButton,
} from "../styles/CommentsStyles";

// improved helper to normalize profile image values returned by the API
const normalizeAvatar = (img) => {
  if (!img) return "";
  if (typeof img !== "string") return "";
  let s = img.trim();
  // already a data URL
  if (s.startsWith("data:")) return s;
  // absolute or protocol-relative URL or root-relative path
  if (/^(https?:)?\/\//i.test(s) || s.startsWith("/")) return s;
  // remove whitespace/newlines that may appear in base64 blobs
  const cleaned = s.replace(/\s+/g, "");
  // base64 pattern (allow padding) — accept reasonably short images too
  const base64Regex = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
  if (cleaned.length >= 32 && base64Regex.test(cleaned)) {
    return `data:image/*;base64,${cleaned}`;
  }
  // assume it's a relative path/filename stored on the API server — prefix it
  if (!/^\w+:\/\//.test(s) && !s.startsWith("/")) {
    return `http://localhost/skonnect-api/${s}`;
  }
  return s;
};

const CommentCardComponent = ({
  avatar,
  name,
  email,
  time,
  text,
  ip,
  user_agent,
  dark,
}) => (
  <CommentCard dark={dark}>
    <CommentHeader>
      <Avatar src={avatar || ""} alt={name || email || "User"} />
      <UserInfo>
        <UserName dark={dark}>
          {name} <small>({email})</small>
        </UserName>
        <TimeStamp dark={dark}>
          {time}
          {ip ? ` • ${ip}` : ""} {user_agent ? ` • ${user_agent}` : ""}
        </TimeStamp>
      </UserInfo>
    </CommentHeader>
    <CommentText dark={dark}>{text}</CommentText>
  </CommentCard>
);

const Comments = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("skonnect_dark_mode");
    return saved === "true";
  });

  // replaced static comments with fetched data
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    let intervalId = null;
    const controller = new AbortController();

    // Fetch profiles once and return a map of email -> normalized avatar
    async function loadProfiles() {
      const res = await fetch(
        "http://localhost/skonnect-api/get_pictures.php",
        { signal: controller.signal }
      );
      if (!res.ok) throw new Error("Failed to load profile pictures");
      const profiles = await res.json();
      const map = new Map();
      profiles.forEach((p) => {
        if (p && p.email)
          map.set(p.email.toLowerCase(), normalizeAvatar(p.image || ""));
      });
      return map;
    }

    // Fetch feedback and merge with profileMap
    async function fetchFeedbackAndMerge(profileMap) {
      const res = await fetch(
        "http://localhost/skonnect-api/get_feedback.php",
        { signal: controller.signal }
      );
      if (!res.ok) throw new Error("Failed to load feedback");
      const feedback = await res.json();
      const merged = feedback.map((f) => {
        const rawImg = profileMap.get((f.email || "").toLowerCase()) || f.avatar || "";
        const avatar = normalizeAvatar(rawImg);
        const time = f.created_at ? new Date(f.created_at).toLocaleString() : "Unknown";
        return {
          id: f.id,
          avatar,
          name: f.name || f.email || "Unknown",
          email: f.email,
          time,
          text: f.message || "",
          ip: f.ip,
          user_agent: f.user_agent,
          created_at: f.created_at,
        };
      });
      return merged;
    }

    async function start() {
      setLoading(true);
      try {
        const profileMap = await loadProfiles();

        // initial load
        const initial = await fetchFeedbackAndMerge(profileMap);
        if (mounted) {
          setComments(initial);
          setError(null);
          setLoading(false);
        }

        // poll for new comments every 8 seconds
        intervalId = setInterval(async () => {
          try {
            const updated = await fetchFeedbackAndMerge(profileMap);
            if (!mounted) return;

            // quick check to avoid unnecessary state updates:
            // if latest id or latest created_at changed, update state
            const currentLatest = comments[0]?.id || comments[0]?.created_at || null;
            const updatedLatest = updated[0]?.id || updated[0]?.created_at || null;

            // Use a safe update: if comments array changed length or latest differ, update
            if (
              comments.length !== updated.length ||
              String(currentLatest) !== String(updatedLatest)
            ) {
              setComments(updated);
            }
          } catch (pollErr) {
            // don't crash on transient poll errors; capture first error if none set
            if (mounted && !error) setError(pollErr.message);
          }
        }, 8000);
      } catch (err) {
        if (mounted) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    start();

    return () => {
      mounted = false;
      controller.abort();
      if (intervalId) clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Layout dark={darkMode}>
      <SidebarNav darkMode={darkMode} />

      <ContentWrapper dark={darkMode}>
       

        <Heading dark={darkMode}>Comments</Heading>
        <SubHeading dark={darkMode}>
          Manage and review user comments below.
        </SubHeading>

        {loading && <div>Loading comments...</div>}
        {error && <div style={{ color: "red" }}>{error}</div>}

        <CommentsList>
          {comments.map((comment, index) => (
            <CommentCardComponent
              key={comment.id || index}
              {...comment}
              dark={darkMode}
            />
          ))}
        </CommentsList>

        <ChatbotButton>
          <FaRobot />
        </ChatbotButton>
      </ContentWrapper>
    </Layout>
  );
};

export default Comments;
