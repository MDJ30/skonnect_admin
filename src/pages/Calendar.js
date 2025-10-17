import React, { useState, useEffect } from "react";
import SidebarNav from "../components/Sidebar";
import { Container, Main } from "../styles/DashboardStyles";
import {
  CalendarContainer,
  TopBar,
  SearchForm,
  SearchInput,
  SearchButton,
  ModalBackdrop,
  ModalContent,
  ModalHeader,
  ModalForm,
  ModalInput,
  ModalButton,
} from "../styles/CalendarStyles";
import styled from "styled-components";
import { FaSearch, FaSpinner } from "react-icons/fa";
import FullCalendar from "@fullcalendar/react"; // ✅ React wrapper
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";
import { format } from 'date-fns';

// Add these styled components
const EventImage = styled.img`
  width: 100%;
  max-height: 200px;
  object-fit: cover;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
`;

const CalendarEventContent = styled.div`
  display: flex;
  align-items: center;
  padding: 0.25rem;
  gap: 0.5rem;

  .event-image {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    object-fit: cover;
  }

  .event-content {
    flex: 1;
    min-width: 0;
  }

  .event-title {
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .event-time {
    font-size: 0.75rem;
    color: #666;
  }
`;

const LoadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
`;

const SpinnerIcon = styled(FaSpinner)`
  color: #3b82f6;
  font-size: 2rem;
  animation: spin 1s linear infinite;

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;
const SearchResults = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  max-height: 240px;
  overflow-y: auto;
  background: white;
  border-radius: 0.375rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  z-index: 50;
  margin-top: 0.25rem;
`;

const SearchResultItem = styled.div`
  padding: 0.5rem 1rem;
  cursor: pointer;
  
  &:hover {
    background-color: #f3f4f6;
  }
  
  .title {
    font-weight: 600;
  }
  
  .date {
    font-size: 0.875rem;
    color: #6b7280;
  }
`;

const SearchSection = styled.div`
  position: relative;
  width: 100%;
`;

const TypeLabel = styled.div`
  font-size: 0.75rem;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  padding: 0.25rem 1rem;
`;

const Calendar = () => {
  // Add loading state
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [eventData, setEventData] = useState({ title: "", date: "", time: "" });
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  // Add new state for search
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [calendarRef, setCalendarRef] = useState(null);

  // Update the fetchEvents function
  const fetchEvents = async () => {
    setLoading(true);
    try {
      const mainRes = await fetch("http://localhost/skonnect-api/calendar_events.php");
      if (!mainRes.ok) throw new Error('Main server unreachable');
      const data = await mainRes.json();
      setEvents(data);
    } catch (err) {
      try {
        const fallbackRes = await fetch("http://localhost/skonnect-api/calendar_events.php");
        const data = await fallbackRes.json();
        setEvents(data);
      } catch (fallbackErr) {
        console.error("Error loading events", fallbackErr);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Update the handleEventClick function
  const handleEventClick = (clickInfo) => {
    setSelectedEvent({
      title: clickInfo.event.title,
      start: clickInfo.event.start,
      ...clickInfo.event.extendedProps  // Spread the extendedProps directly
    });
    setShowModal(true);
  };

  // Update the handleSearch function to work with real-time input
  const handleSearch = (searchValue) => {
    const term = searchValue.toLowerCase();
    
    if (!term) {
      setSearchResults([]);
      return;
    }

    // Get direct matches
    const directMatches = events.filter(event => 
      event.title.toLowerCase().includes(term) ||
      event.description?.toLowerCase().includes(term) ||
      event.location?.toLowerCase().includes(term)
    );

    // Get recommended events based on event type
    const typeMatches = events.filter(event => 
      event.event_type?.toLowerCase().includes(term) &&
      !directMatches.some(match => match.id === event.id)
    );

    // Combine results
    const combined = [
      ...directMatches.map(event => ({ ...event, isRecommended: false })),
      ...typeMatches.map(event => ({ ...event, isRecommended: true }))
    ];

    setSearchResults(combined);
  };

  // Update the EventDetailsModal component
  const EventDetailsModal = () => (
    <ModalContent onClick={(e) => e.stopPropagation()}>
      <ModalHeader>
        {selectedEvent ? 'Event Details' : 'Add New Event'}
      </ModalHeader>
      {selectedEvent ? (
        <div className="p-4">
          {selectedEvent.image && (  // Remove .extendedProps
            <EventImage 
              src={selectedEvent.image} 
              alt={selectedEvent.title}
            />
          )}
          <h3 className="text-xl font-bold mb-4">{selectedEvent.title}</h3>
          <p className="mb-2"><strong>Date:</strong> {format(new Date(selectedEvent.start), 'MMMM d, yyyy')}</p>
          {selectedEvent.start && !selectedEvent.allDay && (
            <p className="mb-2"><strong>Time:</strong> {format(new Date(selectedEvent.start), 'h:mm a')}</p>
          )}
          <p className="mb-2"><strong>Location:</strong> {selectedEvent.location}</p>
          <p className="mb-2"><strong>Type:</strong> {selectedEvent.event_type}</p>
          <p className="mb-2"><strong>Points:</strong> {selectedEvent.points}</p>
          <p className="mb-2"><strong>Status:</strong> 
            <span className={`ml-2 px-2 py-1 rounded text-white ${
              selectedEvent.status === 'upcoming' ? 'bg-blue-500' : 'bg-green-500'
            }`}>
              {selectedEvent.status}
            </span>
          </p>
          <p className="mb-4"><strong>Description:</strong> {selectedEvent.description}</p>
          <div className="flex justify-end">
            <ModalButton onClick={() => setShowModal(false)}>Close</ModalButton>
          </div>
        </div>
      ) : (
        <ModalForm onSubmit={handleAddEvent}>
          <label>Event Title</label>
          <ModalInput
            type="text"
            value={eventData.title}
            onChange={(e) =>
              setEventData({ ...eventData, title: e.target.value })
            }
            required
          />

          <label>Date</label>
          <ModalInput
            type="date"
            value={eventData.date}
            onChange={(e) =>
              setEventData({ ...eventData, date: e.target.value })
            }
            required
          />

          <label>Time</label>
          <ModalInput
            type="time"
            value={eventData.time}
            onChange={(e) =>
              setEventData({ ...eventData, time: e.target.value })
            }
          />

          <div className="flex justify-end gap-2 mt-4">
            <ModalButton
              type="button"
              cancel
              onClick={() => setShowModal(false)}
            >
              Cancel
            </ModalButton>
            <ModalButton type="submit">Add Event</ModalButton>
          </div>
        </ModalForm>
      )}
    </ModalContent>
  );

  const handleAddEvent = (e) => {
    e.preventDefault();

    if (!eventData.title || !eventData.date) {
      alert("Please enter a title and date for the event.");
      return;
    }

    let startDateTime = eventData.date;
    if (eventData.time) {
      startDateTime += "T" + eventData.time;
    }

    setEvents([
      ...events,
      { title: eventData.title, start: startDateTime, allDay: !eventData.time },
    ]);

    setShowModal(false);
    setEventData({ title: "", date: "", time: "" });
  };

  return (
    <Container>
      <SidebarNav />
      <Main>
        <CalendarContainer>
          <TopBar>
            <SearchSection>
              <SearchForm onSubmit={(e) => e.preventDefault()}>
                <SearchInput
                  type="search"
                  placeholder="Search events..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    handleSearch(e.target.value);
                  }}
                />
                <SearchButton type="button">
                  <FaSearch />
                </SearchButton>
              </SearchForm>

              {searchResults.length > 0 && searchTerm && (
                <SearchResults>
                  {/* Direct matches */}
                  {searchResults.filter(event => !event.isRecommended).length > 0 && (
                    <>
                      <TypeLabel>Direct Matches</TypeLabel>
                      {searchResults
                        .filter(event => !event.isRecommended)
                        .map(event => (
                          <SearchResultItem
                            key={event.id}
                            onClick={() => {
                              if (calendarRef) {
                                const calendarApi = calendarRef.getApi();
                                calendarApi.gotoDate(event.start);
                                calendarApi.changeView('listWeek');
                                setSearchResults([]);
                                setSearchTerm('');
                              }
                            }}
                          >
                            <div className="title">{event.title}</div>
                            <div className="date">
                              {format(new Date(event.start), 'MMMM d, yyyy')}
                            </div>
                          </SearchResultItem>
                        ))}
                    </>
                  )}

                  {/* Recommended matches */}
                  {searchResults.filter(event => event.isRecommended).length > 0 && (
                    <>
                      <TypeLabel>Recommended Events</TypeLabel>
                      {searchResults
                        .filter(event => event.isRecommended)
                        .map(event => (
                          <SearchResultItem
                            key={event.id}
                            onClick={() => {
                              if (calendarRef) {
                                const calendarApi = calendarRef.getApi();
                                calendarApi.gotoDate(event.start);
                                calendarApi.changeView('listWeek');
                                setSearchResults([]);
                                setSearchTerm('');
                              }
                            }}
                          >
                            <div className="title">
                              {event.title}
                              <span className="ml-2 text-sm text-blue-500">
                                {event.event_type}
                              </span>
                            </div>
                            <div className="date">
                              {format(new Date(event.start), 'MMMM d, yyyy')}
                            </div>
                          </SearchResultItem>
                        ))}
                    </>
                  )}
                </SearchResults>
              )}
            </SearchSection>
          </TopBar>

          {/* 📅 Heading */}
          <h2 className="font-bold text-lg mb-1">Calendar</h2>
          {/* 📌 Calendar */}
          <div style={{ position: 'relative' }}>
            {loading && (
              <LoadingOverlay>
                <SpinnerIcon />
              </LoadingOverlay>
            )}
            
            <FullCalendar
              ref={(el) => setCalendarRef(el)}
              plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
              }}
              events={events}
              eventClick={handleEventClick}
              eventContent={(arg) => (
                <CalendarEventContent>
                  <div className={`w-2 h-2 rounded-full ${
                    arg.event.extendedProps.status === 'upcoming' ? 'bg-blue-500' : 'bg-green-500'
                  }`} />
                  {arg.event.extendedProps.image && (
                    <img 
                      src={arg.event.extendedProps.image}
                      alt=""
                      className="event-image"
                    />
                  )}
                  <div className="event-content">
                    <div className="event-title">{arg.event.title}</div>
                    {!arg.event.allDay && (
                      <div className="event-time">
                        {format(arg.event.start, 'h:mm a')}
                      </div>
                    )}
                  </div>
                </CalendarEventContent>
              )}
              height="auto"
            />
          </div>

          {showModal && (
            <ModalBackdrop onClick={() => setShowModal(false)}>
              <EventDetailsModal />
            </ModalBackdrop>
          )}
        </CalendarContainer>
      </Main>
    </Container>
  );
};

export default Calendar;
