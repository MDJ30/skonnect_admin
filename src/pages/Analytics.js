import React from "react";
import {
  Container,
  TopBar,
  SearchForm,
  TopActions,
  StatsGrid,
  Card,
  StatValue,
  ChangeText,
  ReviewCard,
  BotButton,
} from "../styles/AnalyticsStyles";

import {
  FaArrowUp,
  FaArrowDown,
  FaBell,
  FaComments,
  FaUsers,
  FaCog,
} from "react-icons/fa";

import SidebarNav from "../components/Sidebar"; // ✅ add sidebar

// Wrapper for sidebar + content
const PageContainer = {
  display: "flex",
  minHeight: "100vh",
  background: "#f3f5f9",
};

const ContentWrapper = {
  flex: 1,
  padding: "2rem",
};

const Analytics = () => {
  return (
    <div style={PageContainer}>
      {/* ✅ Sidebar on the left */}
      <SidebarNav />

      {/* ✅ Analytics content on the right */}
      <div style={ContentWrapper}>
        <Container>
          {/* Top bar */}
          <TopBar>
            <SearchForm>
              <input type="search" placeholder="Search here" />
              <button type="submit">🔍</button>
            </SearchForm>

            <TopActions>
              <button className="blue">
                <FaBell />
                <span>21</span>
              </button>
              <button className="blue">
                <FaComments />
                <span>53</span>
              </button>
              <button className="blue">
                <FaUsers />
                <span>15</span>
              </button>
              <button className="red">
                <FaCog />
              </button>
            </TopActions>
          </TopBar>

          {/* Heading */}
          <div>
            <h2
              style={{
                fontWeight: "bold",
                fontSize: "1.125rem",
                color: "#0f172a",
              }}
            >
              Analytics
            </h2>
            <p style={{ fontSize: "0.75rem", color: "#64748b" }}>
              Youth engagement, events, and budget performance
            </p>
          </div>

          {/* Stats cards */}
          <StatsGrid>
            <Card>
              <StatValue>120</StatValue>
              <p>Total Youths</p>
              <ChangeText className="up">
                <FaArrowUp /> 12% (30 days)
              </ChangeText>
            </Card>

            <Card>
              <StatValue>34</StatValue>
              <p>Total Events</p>
              <ChangeText className="up">
                <FaArrowUp /> 8% (30 days)
              </ChangeText>
            </Card>

            <Card>
              <StatValue>256</StatValue>
              <p>Total Engagements</p>
              <ChangeText className="down">
                <FaArrowDown /> 15% (30 days)
              </ChangeText>
            </Card>

            <Card>
              <StatValue>₱40,000</StatValue>
              <p>Total Budget</p>
              <ChangeText className="down">
                <FaArrowDown /> 5% (30 days)
              </ChangeText>
            </Card>
          </StatsGrid>

          {/* Graph placeholders */}
          <StatsGrid>
            <Card>
              <h3>📈 Youth Registered Per Month</h3>
              <p>[Graph placeholder]</p>
            </Card>
            <Card>
              <h3>📉 Youth Order</h3>
              <p>[Graph placeholder]</p>
            </Card>
            <Card>
              <h3>💰 Total Budget</h3>
              <p>[Budget chart placeholder]</p>
            </Card>
            <Card>
              <h3>🗺️ Youth Map</h3>
              <p>[Youth map placeholder]</p>
            </Card>
          </StatsGrid>

          {/* Review Section */}
          <ReviewCard>
            <div>
              <h3>📰 Youth Review</h3>
              <p>Eum fuga consequuntur utadsjn et.</p>
            </div>
            <BotButton>🤖</BotButton>
          </ReviewCard>
        </Container>
      </div>
    </div>
  );
};

export default Analytics;