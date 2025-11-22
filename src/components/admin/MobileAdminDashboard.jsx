import React, { useState, useEffect, useRef } from "react";
import * as XLSX from 'xlsx';
import "./MobileAdmin.css";

const MobileAdminDashboard = ({ 
  role, 
  stats, 
  filteredList, 
  selectedFilter, 
  setSelectedFilter, 
  timeRange, 
  setTimeRange, 
  searchTerm, 
  setSearchTerm, 
  downloadFilteredGrievances,
  expandedGrievance,
  setExpandedGrievance,
  messageCounts,
  toggleMessages,
  downloadSingleGrievance,
  handleSetPriority,
  handleRemovePriority
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filtersExpanded, setFiltersExpanded] = useState(true);
  const [swipeStartX, setSwipeStartX] = useState(0);
  const [swipeActive, setSwipeActive] = useState(false);
  const [overflowMenuOpen, setOverflowMenuOpen] = useState(null);

  // Mobile grievance item component with swipe gestures
  const MobileGrievanceItem = ({ grievance }) => {
    const swipeRef = useRef(null);
    const [swipeOffset, setSwipeOffset] = useState(0);
    
    const handleTouchStart = (e) => {
      setSwipeStartX(e.touches[0].clientX);
      setSwipeActive(true);
    };
    
    const handleTouchMove = (e) => {
      if (!swipeActive) return;
      
      const currentX = e.touches[0].clientX;
      const diff = swipeStartX - currentX;
      
      // Only allow left swipe
      if (diff > 0) {
        setSwipeOffset(Math.min(diff, 100)); // Max 100px swipe
      }
    };
    
    const handleTouchEnd = () => {
      if (swipeOffset > 50) {
        // Show swipe actions
        setSwipeOffset(100);
      } else {
        // Hide swipe actions
        setSwipeOffset(0);
      }
      setSwipeActive(false);
    };
    
    const toggleOverflowMenu = (e, grievanceId) => {
      e.stopPropagation();
      if (overflowMenuOpen === grievanceId) {
        setOverflowMenuOpen(null);
      } else {
        setOverflowMenuOpen(grievanceId);
      }
    };
    
    const closeOverflowMenu = () => {
      setOverflowMenuOpen(null);
    };
    
    // Close overflow menu when clicking outside
    useEffect(() => {
      const handleClickOutside = (e) => {
        if (overflowMenuOpen && !e.target.closest('.mobile-action-overflow')) {
          closeOverflowMenu();
        }
      };
      
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }, [overflowMenuOpen]);
    
    return (
      <div 
        className="mobile-grievance-item"
        onClick={() => setExpandedGrievance(grievance)}
      >
        <div 
          className="mobile-grievance-swipe-wrapper"
          ref={swipeRef}
          style={{ transform: `translateX(-${swipeOffset}px)` }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="mobile-grievance-swipe-content">
            <div className="mobile-grievance-title">{grievance.title}</div>
            <div className="mobile-grievance-meta">
              <div className="mobile-meta-item">
                <span>📋</span>
                <span>{grievance.grievance_type_name || 'N/A'}</span>
              </div>
              <div className="mobile-meta-item">
                <span>📅</span>
                <span>{new Date(grievance.created_at).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="mobile-grievance-meta" style={{ marginTop: '8px' }}>
              <div className="mobile-meta-item">
                <span 
                  className="mobile-priority-badge"
                  style={{
                    backgroundColor: 
                      grievance.priority?.toLowerCase() === 'high' ? '#e74a3b' :
                      grievance.priority?.toLowerCase() === 'medium' ? '#f6c23e' :
                      grievance.priority?.toLowerCase() === 'low' ? '#1cc88a' : '#858796',
                    color: 
                      grievance.priority?.toLowerCase() === 'medium' ? '#000' : '#fff'
                  }}
                >
                  {grievance.priority || 'N/A'}
                </span>
              </div>
              <div className="mobile-meta-item">
                <span 
                  className="mobile-status-badge"
                  style={{
                    backgroundColor: 
                      grievance.status?.toLowerCase() === 'resolved' || 
                      grievance.status?.toLowerCase() === 'solved' || 
                      grievance.status?.toLowerCase() === 'closed' ? '#1cc88a' :
                      grievance.status?.toLowerCase() === 'in progress' || 
                      grievance.status?.toLowerCase() === 'in-progress' ? '#4e73df' :
                      grievance.status?.toLowerCase() === 'pending' ? '#f6c23e' : '#858796',
                    color: 
                      grievance.status?.toLowerCase() === 'pending' ? '#000' : '#fff'
                  }}
                >
                  {grievance.status}
                </span>
              </div>
            </div>
            
            {/* Action overflow menu for mobile */}
            <div className="mobile-action-overflow" style={{ position: 'absolute', top: '10px', right: '10px' }}>
              <button 
                className="mobile-action-overflow-btn touch-friendly"
                onClick={(e) => toggleOverflowMenu(e, grievance.id)}
                aria-label="More actions"
              >
                ⋮
              </button>
              <div className={`mobile-action-overflow-menu ${overflowMenuOpen === grievance.id ? 'show' : ''}`}>
                <div 
                  className="mobile-action-overflow-item"
                  onClick={(e) => {
                    e.stopPropagation();
                    downloadSingleGrievance(grievance);
                    closeOverflowMenu();
                  }}
                >
                  📥 Download
                </div>
                {messageCounts[grievance.id] > 0 && (
                  <div 
                    className="mobile-action-overflow-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMessages(grievance.id);
                      closeOverflowMenu();
                    }}
                  >
                    ✉️ Messages ({messageCounts[grievance.id]})
                  </div>
                )}
                <div 
                  className="mobile-action-overflow-item"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (grievance.priority?.toLowerCase() === 'high' && grievance.priority_set_by === 'Admin') {
                      handleRemovePriority(grievance.id);
                    } else {
                      handleSetPriority(grievance.id);
                    }
                    closeOverflowMenu();
                  }}
                >
                  ⚡ Set Priority
                </div>
              </div>
            </div>
            
            <div className="mobile-grievance-actions">
              <button
                className="mobile-action-btn touch-friendly"
                style={{ backgroundColor: '#4e73df', color: 'white' }}
                onClick={(e) => {
                  e.stopPropagation();
                  downloadSingleGrievance(grievance);
                }}
                aria-label="Download grievance"
              >
                📥
              </button>
              {messageCounts[grievance.id] > 0 && (
                <button
                  className="mobile-action-btn touch-friendly"
                  style={{ backgroundColor: '#36b9cc', color: 'white' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleMessages(grievance.id);
                  }}
                  aria-label={`View messages (${messageCounts[grievance.id]})`}
                >
                  ✉️ ({messageCounts[grievance.id]})
                </button>
              )}
            </div>
          </div>
          
          {/* Swipe actions */}
          <div className={`mobile-grievance-swipe-actions ${swipeOffset > 50 ? 'show' : ''}`}>
            <button 
              className="mobile-swipe-action-btn touch-friendly"
              style={{ backgroundColor: '#28a745' }}
              onClick={(e) => {
                e.stopPropagation();
                downloadSingleGrievance(grievance);
                setSwipeOffset(0);
              }}
              aria-label="Download"
            >
              📥
            </button>
            <button 
              className="mobile-swipe-action-btn touch-friendly"
              style={{ backgroundColor: '#17a2b8' }}
              onClick={(e) => {
                e.stopPropagation();
                setExpandedGrievance(grievance);
                setSwipeOffset(0);
              }}
              aria-label="View details"
            >
              👁️
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Mobile detail modal component
  const MobileDetailModal = () => {
    if (!expandedGrievance) return null;
    
    return (
      <div className={`mobile-detail-modal ${expandedGrievance ? 'show' : ''}`}>
        <div className="mobile-detail-content">
          <div className="mobile-detail-header">
            <h2 className="mobile-detail-title">📋 Grievance Details</h2>
            <button 
              className="mobile-detail-close touch-friendly"
              onClick={() => setExpandedGrievance(null)}
              aria-label="Close details"
            >
              ×
            </button>
          </div>
          
          <div className="mobile-detail-info">
            <div className="mobile-info-item">
              <div className="mobile-info-label">Title</div>
              <div className="mobile-info-value">{expandedGrievance.title}</div>
            </div>
            
            <div className="mobile-info-item">
              <div className="mobile-info-label">Description</div>
              <div className="mobile-info-value">{expandedGrievance.description}</div>
            </div>
            
            <div className="mobile-detail-section">
              <h3 className="mobile-detail-section-title">📋 Details</h3>
              <div className="mobile-detail-info">
                <div className="mobile-info-item">
                  <div className="mobile-info-label">Type</div>
                  <div className="mobile-info-value">{expandedGrievance.grievance_type_name || 'N/A'}</div>
                </div>
                
                <div className="mobile-info-item">
                  <div className="mobile-info-label">Priority</div>
                  <div className="mobile-info-value">
                    <span 
                      className="mobile-priority-badge"
                      style={{
                        backgroundColor: 
                          expandedGrievance.priority?.toLowerCase() === 'high' ? '#e74a3b' :
                          expandedGrievance.priority?.toLowerCase() === 'medium' ? '#f6c23e' :
                          expandedGrievance.priority?.toLowerCase() === 'low' ? '#1cc88a' : '#858796',
                        color: 
                          expandedGrievance.priority?.toLowerCase() === 'medium' ? '#000' : '#fff'
                      }}
                    >
                      {expandedGrievance.priority || 'N/A'}
                    </span>
                    {expandedGrievance.priority_set_by === 'admin' && (
                      <span style={{ marginLeft: '8px', fontSize: '0.8rem', color: '#666' }}>
                        (Set by Admin)
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="mobile-info-item">
                  <div className="mobile-info-label">Status</div>
                  <div className="mobile-info-value">
                    <span 
                      className="mobile-status-badge"
                      style={{
                        backgroundColor: 
                          expandedGrievance.status?.toLowerCase() === 'resolved' || 
                          expandedGrievance.status?.toLowerCase() === 'solved' || 
                          expandedGrievance.status?.toLowerCase() === 'closed' ? '#1cc88a' :
                          expandedGrievance.status?.toLowerCase() === 'in progress' || 
                          expandedGrievance.status?.toLowerCase() === 'in-progress' ? '#4e73df' :
                          expandedGrievance.status?.toLowerCase() === 'pending' ? '#f6c23e' : '#858796',
                        color: 
                          expandedGrievance.status?.toLowerCase() === 'pending' ? '#000' : '#fff'
                      }}
                    >
                      {expandedGrievance.status}
                    </span>
                  </div>
                </div>
                
                <div className="mobile-info-item">
                  <div className="mobile-info-label">Created At</div>
                  <div className="mobile-info-value">
                    {new Date(expandedGrievance.created_at).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mobile-admin-actions">
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: expandedGrievance.priority?.toLowerCase() === 'high' && expandedGrievance.priority_set_by === 'Admin' 
                    ? 'linear-gradient(135deg, #e74a3b 0%, #0b0302 100%)' 
                    : expandedGrievance.priority?.toLowerCase() === 'high' 
                    ? 'linear-gradient(135deg, #ffc107 0%, #e0a800 100%)' 
                    : 'linear-gradient(135deg, #fdb813 0%, #e0a800 100%)'
                }}
                onClick={() => {
                  if (expandedGrievance.priority?.toLowerCase() === 'high' && expandedGrievance.priority_set_by === 'Admin') {
                    handleRemovePriority(expandedGrievance.id);
                  } else {
                    handleSetPriority(expandedGrievance.id);
                  }
                }}
              >
                {expandedGrievance.priority?.toLowerCase() === 'high' && expandedGrievance.priority_set_by === 'Admin' 
                  ? '🚫 Remove Priority' 
                  : expandedGrievance.priority?.toLowerCase() === 'high' 
                  ? '⚠️ High Priority (Student)' 
                  : '⚡ Set Priority'}
              </button>
              
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg, #1cc88a 0%, #13855c 100%)'
                }}
                onClick={() => {
                  // Implementation for updating status
                }}
              >
                🔄 Update Status
              </button>
              
              <button
                className="mobile-admin-action-btn"
                style={{
                  background: 'linear-gradient(135deg, #28a745 0%, #218838 100%)'
                }}
                onClick={() => {
                  downloadSingleGrievance(expandedGrievance);
                }}
              >
                📥 Download
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mobile-dashboard-container">
      {/* Mobile Header */}
      <div className="mobile-header">
        <button 
          className="mobile-menu-btn touch-friendly"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
        >
          ☰
        </button>
        <h1 className="mobile-title">Admin Dashboard</h1>
        <div style={{ width: '30px' }}></div> {/* Spacer for alignment */}
      </div>
      
      {/* Mobile Sidebar Overlay */}
      <div className={`mobile-sidebar-overlay ${sidebarOpen ? 'show' : ''}`}>
        <div className="mobile-sidebar-content">
          <div className="mobile-sidebar-header">
            <h2>Menu</h2>
            <button 
              className="mobile-sidebar-close touch-friendly"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              ×
            </button>
          </div>
          <ul className="mobile-sidebar-nav">
            <li className="nav-item">
              <a href="/manage-classes" className="nav-link">
                📚 Manage Classes/Semester
              </a>
            </li>
            <li className="nav-item">
              <a href="/manage-grievance-types" className="nav-link">
                📋 Manage Grievance Types
              </a>
            </li>
            <li className="nav-item">
              <a href="/manage-staff" className="nav-link">
                👥 Manage Staff
              </a>
            </li>
            <li className="nav-item">
              <a href="/manage-students" className="nav-link">
                🎓 Manage Students
              </a>
            </li>
            <li className="nav-item">
              <a href="/view-all-grievances" className="nav-link">
                📊 View Grievances Feedback
              </a>
            </li>
          </ul>
        </div>
      </div>
      
      {/* Mobile Dashboard Content */}
      <div className="mobile-dashboard-content">
        {/* Mobile Statistics */}
        <div className="mobile-stats-grid">
          <div 
            className={`mobile-stat-card ${selectedFilter === 'all' ? 'active' : ''}`} 
            onClick={() => setSelectedFilter('all')}
          >
            <div 
              className="mobile-stat-value" 
              style={{ color: '#43cea2' }}
            >
              {stats.total}
            </div>
            <div className="mobile-stat-label">📊 Total</div>
          </div>
          
          <div 
            className={`mobile-stat-card ${selectedFilter === 'pending' ? 'active' : ''}`} 
            onClick={() => setSelectedFilter('pending')}
          >
            <div 
              className="mobile-stat-value" 
              style={{ color: '#ff9a9e' }}
            >
              {stats.pending}
            </div>
            <div className="mobile-stat-label">⏳ Pending</div>
          </div>
          
          <div 
            className={`mobile-stat-card ${selectedFilter === 'inprogress' ? 'active' : ''}`} 
            onClick={() => setSelectedFilter('inprogress')}
          >
            <div 
              className="mobile-stat-value" 
              style={{ color: '#a8edea' }}
            >
              {stats.inProgress}
            </div>
            <div className="mobile-stat-label">🔄 In Progress</div>
          </div>
          
          <div 
            className={`mobile-stat-card ${selectedFilter === 'resolved' ? 'active' : ''}`} 
            onClick={() => setSelectedFilter('resolved')}
          >
            <div 
              className="mobile-stat-value" 
              style={{ color: '#667eea' }}
            >
              {stats.resolved}
            </div>
            <div className="mobile-stat-label">✅ Resolved</div>
          </div>
        </div>
        
        {/* Mobile Filters with collapsible design */}
        <div className="mobile-filters">
          <div 
            className="mobile-filters-header"
            onClick={() => setFiltersExpanded(!filtersExpanded)}
          >
            <h3>🔍 Filters & Search</h3>
            <button 
              className={`mobile-filters-toggle touch-friendly ${filtersExpanded ? 'rotated' : ''}`}
              aria-label="Toggle filters"
            >
              ▼
            </button>
          </div>
          <div className={`mobile-filters-content ${!filtersExpanded ? 'collapsed' : ''}`}>
            <div className="mobile-filter-row">
              <div className="mobile-filter-group">
                <div className="mobile-filter-label">📅 Time Range</div>
                <select
                  className="form-select"
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  aria-label="Select time range"
                >
                  <option value="all">All Time</option>
                  <option value="30">Last 30 Days</option>
                </select>
              </div>
              
              <div className="mobile-filter-group">
                <div className="mobile-filter-label">🔍 Search</div>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search grievances..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoComplete="off"
                  aria-label="Search grievances"
                />
              </div>
              
              <div className="mobile-filter-group">
                <button 
                  className="mobile-admin-action-btn"
                  style={{
                    background: 'linear-gradient(135deg, #28a745 0%, #218838 100%)',
                    marginTop: '22px'
                  }}
                  onClick={downloadFilteredGrievances}
                >
                  📥 Download All
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Mobile Grievance List */}
        <div className="mobile-grievance-list">
          {filteredList.length > 0 ? (
            filteredList.map((grievance) => (
              <MobileGrievanceItem key={grievance.id} grievance={grievance} />
            ))
          ) : (
            <div className="text-center py-5">
              <h4>📭 No grievances found</h4>
              <p>There are no grievances matching your current filter.</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Detail Modal */}
      <MobileDetailModal />
    </div>
  );
};

export default MobileAdminDashboard;