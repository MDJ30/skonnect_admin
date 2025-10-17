import React, { useRef, useEffect } from 'react';
import { FaSearch, FaUsers, FaGift, FaCog, FaBullhorn, FaCalendar, FaChartBar, FaComments } from 'react-icons/fa';
import { useLocation } from 'react-router-dom';
import {
  
  LogoSection,
  LogoText,
  Nav,
  SidebarFooter
} from '../styles/DashboardStyles';
import logo from '../sk.png';
import styled from 'styled-components';
import gsap from 'gsap';


 const Sidebar = styled.aside`
  position: fixed; // Change from relative/static to fixed
  left: 0;
  top: 0;
  bottom: 0;
  width: 240px;
  background: ${({ dark }) => (dark ? '#18181b' : '#fff')};
  border-right: 1px solid #e5e7eb;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  z-index: 100; // Ensure sidebar stays above other content
  overflow-y: auto; // Allow scrolling if sidebar content is too tall
  
  // Add smooth transition for dark mode
  transition: background 0.3s;
`;

 const Main = styled.main`
  margin-left: 240px; // Add margin equal to sidebar width
  min-height: 100vh;
  padding: 1.5rem;
  transition: margin-left 0.3s;
`;

 const Container = styled.div`
  display: flex;
  min-height: 100vh;
  background: ${({ dark }) => (dark ? '#18181b' : '#f3f5f9')};
  transition: background 0.3s;
`;
const SidebarNav = ({ darkMode }) => {
  const location = useLocation();
  const sidebarRef = useRef(null);
  const navLinksRef = useRef([]);

  useEffect(() => {
    const key = 'skonnect_sidebar_animated';
    const already = sessionStorage.getItem(key);

    if (!already) {
      // Sidebar slide-in animation
      gsap.fromTo(
        sidebarRef.current,
        { x: -80, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }
      );
      // Nav links fade-in stagger
      gsap.fromTo(
        navLinksRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.12, delay: 0.3, ease: 'power2.out' }
      );

      sessionStorage.setItem(key, '1');
    } else {
      // Ensure visible without animating
      if (sidebarRef.current) gsap.set(sidebarRef.current, { x: 0, opacity: 1 });
      if (navLinksRef.current && navLinksRef.current.length) gsap.set(navLinksRef.current, { y: 0, opacity: 1 });
    }
  }, []);

  return (
    <Sidebar ref={sidebarRef} dark={darkMode}>
      <div>
        <LogoSection>
          <img src={logo} width="40" height="40" draggable={false} alt="Logo" />
          <LogoText>
            <h1>Skonnect</h1>
            <p>Admin Dashboard</p>
          </LogoText>
        </LogoSection>

        <Nav>
          {[
            { href: '/', icon: <FaSearch />, label: 'Dashboard' },
            { href: '/calendar', icon: <FaCalendar />, label: 'Calendar' },
            { href: '/announcements', icon: <FaBullhorn />, label: 'Announcements' },
            { href: '/youths', icon: <FaUsers />, label: 'Youths' },
            { href: '/events', icon: <FaGift />, label: 'Events' },
            { href: '/comments', icon: <FaComments />, label: 'Comments' },
            { href: '/analytics', icon: <FaChartBar />, label: 'Analytics' }
          ].map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              ref={el => navLinksRef.current[idx] = el}
              className={location.pathname === item.href ? 'active' : ''}
            >
              {item.icon} {item.label}
            </a>
          ))}
        </Nav>
      </div>
    </Sidebar>
  );
};

export default SidebarNav;