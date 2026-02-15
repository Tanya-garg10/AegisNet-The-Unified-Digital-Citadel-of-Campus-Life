// Dashboard JavaScript

const API_URL = window.location.origin + '/api';
let currentUser = null;
let currentSection = 'overview';

// Check authentication
function checkAuth() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  if (!token || !user) {
    window.location.href = '/login';
    return null;
  }

  currentUser = JSON.parse(user);
  return token;
}

// API Request Helper
async function apiRequest(endpoint, options = {}) {
  const token = checkAuth();
  if (!token) return;

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  };

  const response = await fetch(`${API_URL}${endpoint}`, { ...defaultOptions, ...options });

  if (response.status === 401) {
    localStorage.clear();
    window.location.href = '/login';
    return;
  }

  return response.json();
}

// Initialize Dashboard
async function initDashboard() {
  const token = checkAuth();
  if (!token) return;

  // Set user info
  document.getElementById('userName').textContent = currentUser.name;
  document.getElementById('userRole').textContent = currentUser.role.toUpperCase();

  // Show/hide role-specific nav items
  document.querySelectorAll('.student-only').forEach(el => {
    el.style.display = currentUser.role === 'student' ? 'flex' : 'none';
  });

  document.querySelectorAll('.admin-only').forEach(el => {
    el.style.display = currentUser.role === 'admin' ? 'flex' : 'none';
  });

  // Setup navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const section = item.dataset.section;
      loadSection(section);

      document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // Logout handler
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.clear();
    window.location.href = '/login';
  });

  // Load initial section
  loadSection('overview');
}

// Load Section Content
async function loadSection(section) {
  currentSection = section;
  const contentArea = document.getElementById('contentArea');
  const sectionTitle = document.getElementById('sectionTitle');

  contentArea.innerHTML = '<div class="spinner"></div>';

  switch (section) {
    case 'overview':
      sectionTitle.textContent = 'Dashboard Overview';
      await loadOverview();
      break;
    case 'grievances':
      sectionTitle.textContent = 'Grievance Management';
      await loadGrievances();
      break;
    case 'courses':
      sectionTitle.textContent = 'Academic Courses';
      await loadCourses();
      break;
    case 'opportunities':
      sectionTitle.textContent = 'Opportunities';
      await loadOpportunities();
      break;
    case 'tasks':
      sectionTitle.textContent = 'My Tasks';
      await loadTasks();
      break;
    case 'admin':
      sectionTitle.textContent = 'Admin Panel';
      await loadAdmin();
      break;
  }
}

// Load Overview
async function loadOverview() {
  const contentArea = document.getElementById('contentArea');

  let html = `
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">📢</div>
        <div class="stat-value" id="grievanceCount">-</div>
        <div class="stat-label">Grievances</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📚</div>
        <div class="stat-value" id="courseCount">-</div>
        <div class="stat-label">Courses</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💼</div>
        <div class="stat-value" id="opportunityCount">-</div>
        <div class="stat-label">Opportunities</div>
      </div>
  `;

  if (currentUser.role === 'student') {
    html += `
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-value" id="taskCount">-</div>
        <div class="stat-label">Tasks</div>
      </div>
    `;
  }

  html += `</div>`;

  html += `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Welcome to AegisNet</h3>
      </div>
      <div class="card-body">
        <p>Welcome, ${currentUser.name}! You are logged in as <strong>${currentUser.role}</strong>.</p>
        <p>Use the navigation menu to access different features of the platform.</p>
        <br>
        <h4>Quick Links:</h4>
        <div class="flex gap-2 mt-2">
          <button class="btn btn-primary" onclick="loadSection('grievances')">Submit Grievance</button>
          <button class="btn btn-success" onclick="loadSection('courses')">View Courses</button>
          <button class="btn btn-outline" onclick="loadSection('opportunities')">Browse Opportunities</button>
        </div>
      </div>
    </div>
  `;

  contentArea.innerHTML = html;

  // Load stats
  try {
    const grievances = await apiRequest('/grievances');
    document.getElementById('grievanceCount').textContent = grievances.length;

    const courses = await apiRequest('/courses');
    document.getElementById('courseCount').textContent = courses.length;

    const opportunities = await apiRequest('/opportunities');
    document.getElementById('opportunityCount').textContent = opportunities.length;

    if (currentUser.role === 'student') {
      const tasks = await apiRequest('/tasks');
      document.getElementById('taskCount').textContent = tasks.length;
    }
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

// Load Grievances
async function loadGrievances() {
  const contentArea = document.getElementById('contentArea');

  let html = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Submit New Grievance</h3>
      </div>
      <div class="card-body">
        <form id="grievanceForm">
          <div class="form-group">
            <label>Title</label>
            <input type="text" name="title" required class="form-control">
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea name="description" required rows="4"></textarea>
          </div>
          <div class="flex gap-2">
            <div class="form-group" style="flex: 1;">
              <label>Category</label>
              <select name="category" required>
                <option value="infrastructure">Infrastructure</option>
                <option value="academics">Academics</option>
                <option value="hostel">Hostel</option>
                <option value="food">Food</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="form-group" style="flex: 1;">
              <label>Priority</label>
              <select name="priority" required>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Location</label>
            <input type="text" name="location">
          </div>
          <div class="form-group">
            <label>
              <input type="checkbox" name="is_anonymous"> Submit Anonymously
            </label>
          </div>
          <button type="submit" class="btn btn-primary">Submit Grievance</button>
        </form>
      </div>
    </div>
    
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">My Grievances</h3>
      </div>
      <div class="card-body" id="grievancesList">
        <div class="spinner"></div>
      </div>
    </div>
  `;

  contentArea.innerHTML = html;

  // Form handler
  document.getElementById('grievanceForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    data.is_anonymous = formData.has('is_anonymous');

    try {
      await apiRequest('/grievances', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      alert('Grievance submitted successfully!');
      e.target.reset();
      loadGrievances();
    } catch (error) {
      alert('Failed to submit grievance');
    }
  });

  // Load grievances list
  try {
    const grievances = await apiRequest('/grievances');
    const listDiv = document.getElementById('grievancesList');

    if (grievances.length === 0) {
      listDiv.innerHTML = '<div class="empty-state"><p>No grievances found</p></div>';
      return;
    }

    let tableHtml = `
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
    `;

    grievances.forEach(g => {
      const statusClass = g.status === 'resolved' ? 'success' : g.status === 'in_progress' ? 'warning' : 'info';
      const priorityClass = g.priority === 'urgent' ? 'danger' : g.priority === 'high' ? 'warning' : 'info';

      tableHtml += `
        <tr>
          <td>${g.title}</td>
          <td>${g.category}</td>
          <td><span class="badge badge-${priorityClass}">${g.priority}</span></td>
          <td><span class="badge badge-${statusClass}">${g.status.replace('_', ' ')}</span></td>
          <td>${new Date(g.created_at).toLocaleDateString()}</td>
        </tr>
      `;
    });

    tableHtml += '</tbody></table>';
    listDiv.innerHTML = tableHtml;
  } catch (error) {
    document.getElementById('grievancesList').innerHTML = '<p>Error loading grievances</p>';
  }
}

// Load Courses with Study Materials
async function loadCourses() {
  const contentArea = document.getElementById('contentArea');
  contentArea.innerHTML = '<div class="spinner"></div>';

  try {
    const courses = await apiRequest('/courses');

    let html = `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Available Courses</h3>
        </div>
        <div class="card-body">
    `;

    if (courses.length === 0) {
      html += '<div class="empty-state"><p>No courses available</p></div>';
    } else {
      // Display courses as cards with materials
      for (const course of courses) {
        // Fetch materials for each course
        const materials = await apiRequest(`/courses/${course.id}/materials`);

        html += `
          <div class="course-card" style="margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 8px;">
            <h4 style="color: #667eea; margin-bottom: 10px;">
              <i class="fas fa-book"></i> ${course.code} - ${course.name}
            </h4>
            <p style="margin: 5px 0;"><strong>Credits:</strong> ${course.credits} | <strong>Department:</strong> ${course.department}</p>
            <p style="margin: 5px 0;"><strong>Semester:</strong> ${course.semester}</p>
            ${course.description ? `<p style="margin: 10px 0; color: #666;">${course.description}</p>` : ''}
            
            ${materials.length > 0 ? `
              <div style="margin-top: 15px;">
                <h5 style="color: #333; margin-bottom: 10px;"><i class="fas fa-file-alt"></i> Study Materials:</h5>
                <div class="materials-list">
                  ${materials.map(material => `
                    <div style="padding: 10px; background: #f8f9fa; margin: 5px 0; border-radius: 5px; display: flex; justify-content: space-between; align-items: center;">
                      <div>
                        <strong>${material.title}</strong>
                        <span style="margin-left: 10px; color: #666; font-size: 0.9em;">
                          <i class="fas fa-user"></i> ${material.uploader_name}
                        </span>
                      </div>
                      <a href="${material.file_url}" target="_blank" class="btn btn-primary btn-sm" style="text-decoration: none;">
                        <i class="fas fa-external-link-alt"></i> Open Link
                      </a>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : '<p style="margin-top: 10px; color: #999;"><i>No study materials available yet</i></p>'}
          </div>
        `;
      }
    }

    html += '</div></div>';
    contentArea.innerHTML = html;
  } catch (error) {
    contentArea.innerHTML = '<div class="card"><div class="card-body"><p>Error loading courses</p></div></div>';
  }
}

// Load Opportunities with Clickable Links
async function loadOpportunities() {
  const contentArea = document.getElementById('contentArea');
  contentArea.innerHTML = '<div class="spinner"></div>';

  try {
    const opportunities = await apiRequest('/opportunities');

    let html = '';

    if (currentUser.role === 'faculty') {
      html += `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Post New Opportunity</h3>
          </div>
          <div class="card-body">
            <form id="opportunityForm">
              <div class="form-group">
                <label>Title</label>
                <input type="text" name="title" required>
              </div>
              <div class="form-group">
                <label>Description</label>
                <textarea name="description" required rows="4"></textarea>
              </div>
              <div class="flex gap-2">
                <div class="form-group" style="flex: 1;">
                  <label>Duration</label>
                  <input type="text" name="duration" placeholder="e.g., 3 months">
                </div>
                <div class="form-group" style="flex: 1;">
                  <label>Stipend</label>
                  <input type="text" name="stipend" placeholder="e.g., ₹10,000/month">
                </div>
              </div>
              <div class="form-group">
                <label>Skills Required</label>
                <input type="text" name="skills_required" placeholder="e.g., Python, Machine Learning">
              </div>
              <div class="form-group">
                <label>Application Deadline</label>
                <input type="date" name="deadline">
              </div>
              <button type="submit" class="btn btn-primary">Post Opportunity</button>
            </form>
          </div>
        </div>
      `;
    }

    html += `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Available Opportunities</h3>
        </div>
        <div class="card-body">
    `;

    if (opportunities.length === 0) {
      html += '<div class="empty-state"><p>No opportunities available</p></div>';
    } else {
      opportunities.forEach(opp => {
        // Extract URLs from description using regex
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const urls = opp.description.match(urlRegex) || [];

        html += `
          <div class="card mb-2" style="background: #f8f9fa; border-left: 4px solid #667eea;">
            <div class="card-body">
              <h4 style="color: #667eea; margin-bottom: 10px;">
                <i class="fas fa-briefcase"></i> ${opp.title}
              </h4>
              <p style="margin: 5px 0;"><strong><i class="fas fa-user-tie"></i> Faculty:</strong> ${opp.faculty_name} (${opp.faculty_department})</p>
              <p style="margin: 10px 0; line-height: 1.6;">${opp.description}</p>
              <div style="display: flex; gap: 20px; margin: 10px 0; flex-wrap: wrap;">
                <span><strong><i class="fas fa-clock"></i> Duration:</strong> ${opp.duration || 'Not specified'}</span>
                <span><strong><i class="fas fa-money-bill-wave"></i> Stipend:</strong> ${opp.stipend || 'Not specified'}</span>
              </div>
              ${opp.skills_required ? `<p style="margin: 10px 0;"><strong><i class="fas fa-code"></i> Skills:</strong> ${opp.skills_required}</p>` : ''}
              ${opp.deadline ? `<p style="margin: 10px 0;"><strong><i class="fas fa-calendar-alt"></i> Deadline:</strong> ${new Date(opp.deadline).toLocaleDateString()}</p>` : ''}
              
              ${urls.length > 0 ? `
                <div style="margin-top: 15px; padding: 10px; background: white; border-radius: 5px;">
                  <strong><i class="fas fa-link"></i> Reference Links:</strong>
                  <div style="margin-top: 10px;">
                    ${urls.map(url => `
                      <a href="${url}" target="_blank" class="btn btn-primary btn-sm" style="margin: 5px; text-decoration: none;">
                        <i class="fas fa-external-link-alt"></i> Open Resource
                      </a>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
              
              ${currentUser.role === 'student' ? '<button class="btn btn-primary btn-sm" style="margin-top: 10px;"><i class="fas fa-paper-plane"></i> Apply</button>' : ''}
            </div>
          </div>
        `;
      });
    }

    html += '</div></div>';
    contentArea.innerHTML = html;

    // Form handler for faculty
    const oppForm = document.getElementById('opportunityForm');
    if (oppForm) {
      oppForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        try {
          await apiRequest('/opportunities', {
            method: 'POST',
            body: JSON.stringify(data)
          });
          alert('Opportunity posted successfully!');
          loadOpportunities();
        } catch (error) {
          alert('Failed to post opportunity');
        }
      });
    }
  } catch (error) {
    contentArea.innerHTML = '<div class="card"><div class="card-body"><p>Error loading opportunities</p></div></div>';
  }
}

// Load Tasks (Student only)
async function loadTasks() {
  const contentArea = document.getElementById('contentArea');

  let html = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Create New Task</h3>
      </div>
      <div class="card-body">
        <form id="taskForm">
          <div class="form-group">
            <label>Title</label>
            <input type="text" name="title" required>
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea name="description" rows="3"></textarea>
          </div>
          <div class="flex gap-2">
            <div class="form-group" style="flex: 1;">
              <label>Priority</label>
              <select name="priority">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div class="form-group" style="flex: 1;">
              <label>Category</label>
              <input type="text" name="category" placeholder="e.g., Assignment">
            </div>
            <div class="form-group" style="flex: 1;">
              <label>Deadline</label>
              <input type="date" name="deadline">
            </div>
          </div>
          <button type="submit" class="btn btn-primary">Add Task</button>
        </form>
      </div>
    </div>
    
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">My Tasks</h3>
      </div>
      <div class="card-body" id="tasksList">
        <div class="spinner"></div>
      </div>
    </div>
  `;

  contentArea.innerHTML = html;

  // Form handler
  document.getElementById('taskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      await apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      alert('Task created successfully!');
      e.target.reset();
      loadTasks();
    } catch (error) {
      alert('Failed to create task');
    }
  });

  // Load tasks
  try {
    const tasks = await apiRequest('/tasks');
    const listDiv = document.getElementById('tasksList');

    if (tasks.length === 0) {
      listDiv.innerHTML = '<div class="empty-state"><p>No tasks found</p></div>';
      return;
    }

    let tableHtml = '<table><thead><tr><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>Deadline</th></tr></thead><tbody>';

    tasks.forEach(task => {
      const statusClass = task.status === 'completed' ? 'success' : task.status === 'in_progress' ? 'warning' : 'info';
      const priorityClass = task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'info';

      tableHtml += `
        <tr>
          <td>${task.title}</td>
          <td>${task.category || '-'}</td>
          <td><span class="badge badge-${priorityClass}">${task.priority}</span></td>
          <td><span class="badge badge-${statusClass}">${task.status.replace('_', ' ')}</span></td>
          <td>${task.deadline ? new Date(task.deadline).toLocaleDateString() : '-'}</td>
        </tr>
      `;
    });

    tableHtml += '</tbody></table>';
    listDiv.innerHTML = tableHtml;
  } catch (error) {
    document.getElementById('tasksList').innerHTML = '<p>Error loading tasks</p>';
  }
}

// Load Admin Panel
async function loadAdmin() {
  const contentArea = document.getElementById('contentArea');
  contentArea.innerHTML = '<div class="spinner"></div>';

  try {
    const stats = await apiRequest('/admin/stats');

    let html = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">👥</div>
          <div class="stat-value">${stats.users.total_users}</div>
          <div class="stat-label">Total Users</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🎓</div>
          <div class="stat-value">${stats.users.students}</div>
          <div class="stat-label">Students</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">👨‍🏫</div>
          <div class="stat-value">${stats.users.faculty}</div>
          <div class="stat-label">Faculty</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📢</div>
          <div class="stat-value">${stats.grievances.total_grievances}</div>
          <div class="stat-label">Total Grievances</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-value">${stats.grievances.resolved}</div>
          <div class="stat-label">Resolved</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">💼</div>
          <div class="stat-value">${stats.opportunities.total_opportunities}</div>
          <div class="stat-label">Opportunities</div>
        </div>
      </div>
      
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">System Overview</h3>
        </div>
        <div class="card-body">
          <p>Welcome to the Admin Panel. Here you can monitor system activity and manage users.</p>
          <p><strong>Platform Status:</strong> <span class="badge badge-success">Operational</span></p>
        </div>
      </div>
    `;

    contentArea.innerHTML = html;
  } catch (error) {
    contentArea.innerHTML = '<div class="card"><div class="card-body"><p>Error loading admin data</p></div></div>';
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initDashboard);


// Load section handler - add new cases
const originalLoadSection = loadSection;
loadSection = async function (section) {
  currentSection = section;
  const contentArea = document.getElementById('contentArea');
  const sectionTitle = document.getElementById('sectionTitle');

  contentArea.innerHTML = '<div class="spinner"></div>';

  switch (section) {
    case 'overview':
    case 'grievances':
    case 'courses':
    case 'opportunities':
    case 'tasks':
    case 'admin':
      return originalLoadSection(section);
    case 'rides':
      sectionTitle.textContent = 'Ride Sharing';
      await loadRides();
      break;
    case 'gigs':
      sectionTitle.textContent = 'Freelance Marketplace';
      await loadGigs();
      break;
    case 'lostfound':
      sectionTitle.textContent = 'Lost & Found';
      await loadLostFound();
      break;
    case 'forum':
      sectionTitle.textContent = 'Discussion Forum';
      await loadForum();
      break;
    case 'locations':
      sectionTitle.textContent = 'Campus Map';
      await loadLocations();
      break;
    case 'clubs':
      sectionTitle.textContent = 'Clubs';
      await loadClubs();
      break;
    case 'announcements':
      sectionTitle.textContent = 'Announcements';
      await loadAnnouncements();
      break;
  }
};

// ============ BONUS PILLAR V: THE COMMONS ============

// Load Ride Sharing
async function loadRides() {
  const contentArea = document.getElementById('contentArea');

  let html = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Post a Ride</h3>
      </div>
      <div class="card-body">
        <form id="rideForm">
          <div class="flex gap-2">
            <div class="form-group" style="flex: 1;">
              <label>From</label>
              <input type="text" name="departure_location" required placeholder="Departure location">
            </div>
            <div class="form-group" style="flex: 1;">
              <label>To</label>
              <input type="text" name="destination" required placeholder="Destination">
            </div>
          </div>
          <div class="flex gap-2">
            <div class="form-group" style="flex: 1;">
              <label>Date</label>
              <input type="date" name="departure_date" required>
            </div>
            <div class="form-group" style="flex: 1;">
              <label>Time</label>
              <input type="time" name="departure_time" required>
            </div>
          </div>
          <div class="flex gap-2">
            <div class="form-group" style="flex: 1;">
              <label>Available Seats</label>
              <input type="number" name="available_seats" required min="1" max="7">
            </div>
            <div class="form-group" style="flex: 1;">
              <label>Cost per Person (₹)</label>
              <input type="number" name="cost_per_person" placeholder="Optional">
            </div>
          </div>
          <div class="form-group">
            <label>Contact Number</label>
            <input type="tel" name="contact_number" required>
          </div>
          <button type="submit" class="btn btn-primary">Post Ride</button>
        </form>
      </div>
    </div>
    
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Available Rides</h3>
      </div>
      <div class="card-body" id="ridesList">
        <div class="spinner"></div>
      </div>
    </div>
  `;

  contentArea.innerHTML = html;

  // Form handler
  document.getElementById('rideForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      await apiRequest('/commons/rides', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      alert('Ride posted successfully!');
      e.target.reset();
      loadRides();
    } catch (error) {
      alert('Failed to post ride');
    }
  });

  // Load rides
  try {
    const rides = await apiRequest('/commons/rides');
    const listDiv = document.getElementById('ridesList');

    if (rides.length === 0) {
      listDiv.innerHTML = '<div class="empty-state"><p>No rides available</p></div>';
      return;
    }

    let html = '';
    rides.forEach(ride => {
      html += `
        <div class="card mb-2" style="background: #f8f9fa;">
          <div class="card-body">
            <h4>${ride.departure_location} → ${ride.destination}</h4>
            <p><strong>Date:</strong> ${new Date(ride.departure_date).toLocaleDateString()} at ${ride.departure_time}</p>
            <p><strong>Available Seats:</strong> ${ride.available_seats} | <strong>Cost:</strong> ${ride.cost_per_person ? '₹' + ride.cost_per_person : 'Share cost'}</p>
            <p><strong>Driver:</strong> ${ride.driver_name} | <strong>Contact:</strong> ${ride.driver_phone || ride.contact_number}</p>
            <button class="btn btn-primary btn-sm" onclick="requestRide(${ride.id})">Request to Join</button>
          </div>
        </div>
      `;
    });

    listDiv.innerHTML = html;
  } catch (error) {
    document.getElementById('ridesList').innerHTML = '<p>Error loading rides</p>';
  }
}

// Load Freelance Gigs with Proposal Submission
async function loadGigs() {
  const contentArea = document.getElementById('contentArea');

  let html = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Post a Gig</h3>
      </div>
      <div class="card-body">
        <form id="gigForm">
          <div class="form-group">
            <label>Title</label>
            <input type="text" name="title" required>
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea name="description" required rows="3"></textarea>
          </div>
          <div class="flex gap-2">
            <div class="form-group" style="flex: 1;">
              <label>Category</label>
              <select name="category" required>
                <option value="tutoring">Tutoring</option>
                <option value="design">Design</option>
                <option value="coding">Coding</option>
                <option value="photography">Photography</option>
                <option value="writing">Writing</option>
                <option value="video-editing">Video Editing</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="form-group" style="flex: 1;">
              <label>Budget (₹)</label>
              <input type="number" name="budget" placeholder="Optional">
            </div>
          </div>
          <div class="form-group">
            <label>Required Skills</label>
            <input type="text" name="required_skills" placeholder="e.g., Python, Design, Photography">
          </div>
          <div class="form-group">
            <label>Deadline</label>
            <input type="date" name="deadline">
          </div>
          <button type="submit" class="btn btn-primary">Post Gig</button>
        </form>
      </div>
    </div>
    
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Available Gigs</h3>
      </div>
      <div class="card-body" id="gigsList">
        <div class="spinner"></div>
      </div>
    </div>
  `;

  contentArea.innerHTML = html;

  // Form handler
  document.getElementById('gigForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      await apiRequest('/commons/gigs', {
        method: 'POST',
        body: JSON.stringify(data)
      });

      // Show success notification
      showNotification('Gig posted successfully!', 'success');
      e.target.reset();
      loadGigs();
    } catch (error) {
      showNotification('Failed to post gig', 'error');
    }
  });

  // Load gigs
  try {
    const gigs = await apiRequest('/commons/gigs');
    const listDiv = document.getElementById('gigsList');

    if (gigs.length === 0) {
      listDiv.innerHTML = '<div class="empty-state"><p>No gigs available</p></div>';
      return;
    }

    let html = '';
    gigs.forEach(gig => {
      html += `
        <div class="card mb-2" style="background: #f8f9fa; border-left: 4px solid #2ecc71;">
          <div class="card-body">
            <h4 style="color: #2ecc71; margin-bottom: 10px;">
              <i class="fas fa-briefcase"></i> ${gig.title}
            </h4>
            <p style="margin: 10px 0; line-height: 1.6;">${gig.description}</p>
            <div style="display: flex; gap: 20px; margin: 10px 0; flex-wrap: wrap;">
              <span><strong><i class="fas fa-tag"></i> Category:</strong> ${gig.category}</span>
              <span><strong><i class="fas fa-money-bill-wave"></i> Budget:</strong> ${gig.budget ? '₹' + gig.budget : 'Negotiable'}</span>
            </div>
            ${gig.required_skills ? `<p style="margin: 10px 0;"><strong><i class="fas fa-code"></i> Skills:</strong> ${gig.required_skills}</p>` : ''}
            ${gig.deadline ? `<p style="margin: 10px 0;"><strong><i class="fas fa-calendar-alt"></i> Deadline:</strong> ${new Date(gig.deadline).toLocaleDateString()}</p>` : ''}
            <p style="margin: 10px 0;"><strong><i class="fas fa-user"></i> Posted by:</strong> ${gig.poster_name} (${gig.department})</p>
            ${gig.user_id !== currentUser.id ? `
              <button class="btn btn-primary btn-sm" onclick="submitProposal(${gig.id})" style="margin-top: 10px;">
                <i class="fas fa-paper-plane"></i> Submit Proposal
              </button>
            ` : '<span style="color: #999; font-style: italic;">Your gig</span>'}
          </div>
        </div>
      `;
    });

    listDiv.innerHTML = html;
  } catch (error) {
    document.getElementById('gigsList').innerHTML = '<p>Error loading gigs</p>';
  }
}

// Submit Proposal for Gig
async function submitProposal(gigId) {
  const proposalText = prompt('Enter your proposal (describe your experience and approach):');
  if (!proposalText) return;

  const proposedAmount = prompt('Enter your proposed amount (₹):');
  if (!proposedAmount) return;

  try {
    await apiRequest(`/commons/gigs/${gigId}/proposals`, {
      method: 'POST',
      body: JSON.stringify({
        proposal_text: proposalText,
        proposed_amount: parseFloat(proposedAmount)
      })
    });

    // Show success notification
    showNotification('✅ Proposal submitted successfully! The gig poster will review your proposal.', 'success');
  } catch (error) {
    showNotification('❌ Failed to submit proposal. Please try again.', 'error');
  }
}

// Show Notification Function
function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    background: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
    max-width: 400px;
    font-size: 14px;
  `;
  notification.innerHTML = `
    <div style="display: flex; align-items: center; gap: 10px;">
      <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
      <span>${message}</span>
    </div>
  `;

  document.body.appendChild(notification);

  // Remove after 4 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 4000);
}

// Load Lost & Found
async function loadLostFound() {
  const contentArea = document.getElementById('contentArea');

  let html = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Report Lost/Found Item</h3>
      </div>
      <div class="card-body">
        <form id="lostFoundForm">
          <div class="form-group">
            <label>Type</label>
            <select name="type" required>
              <option value="lost">Lost</option>
              <option value="found">Found</option>
            </select>
          </div>
          <div class="form-group">
            <label>Item Name</label>
            <input type="text" name="item_name" required>
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea name="description" required rows="3"></textarea>
          </div>
          <div class="flex gap-2">
            <div class="form-group" style="flex: 1;">
              <label>Category</label>
              <select name="category" required>
                <option value="electronics">Electronics</option>
                <option value="books">Books</option>
                <option value="id_cards">ID Cards</option>
                <option value="clothing">Clothing</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="form-group" style="flex: 1;">
              <label>Location</label>
              <input type="text" name="location" required>
            </div>
          </div>
          <div class="form-group">
            <label>Date</label>
            <input type="date" name="date" required>
          </div>
          <div class="form-group">
            <label>Contact Info</label>
            <input type="text" name="contact_info" required>
          </div>
          <button type="submit" class="btn btn-primary">Submit</button>
        </form>
      </div>
    </div>
    
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Lost & Found Items</h3>
      </div>
      <div class="card-body" id="lostFoundList">
        <div class="spinner"></div>
      </div>
    </div>
  `;

  contentArea.innerHTML = html;

  // Form handler
  document.getElementById('lostFoundForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      await apiRequest('/commons/lost-found', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      alert('Item reported successfully!');
      e.target.reset();
      loadLostFound();
    } catch (error) {
      alert('Failed to report item');
    }
  });

  // Load items
  try {
    const items = await apiRequest('/commons/lost-found');
    const listDiv = document.getElementById('lostFoundList');

    if (items.length === 0) {
      listDiv.innerHTML = '<div class="empty-state"><p>No items reported</p></div>';
      return;
    }

    let html = '<table><thead><tr><th>Type</th><th>Item</th><th>Category</th><th>Location</th><th>Date</th><th>Contact</th></tr></thead><tbody>';

    items.forEach(item => {
      const typeClass = item.type === 'lost' ? 'danger' : 'success';
      html += `
        <tr>
          <td><span class="badge badge-${typeClass}">${item.type}</span></td>
          <td>${item.item_name}</td>
          <td>${item.category}</td>
          <td>${item.location}</td>
          <td>${new Date(item.date).toLocaleDateString()}</td>
          <td>${item.contact_info}</td>
        </tr>
      `;
    });

    html += '</tbody></table>';
    listDiv.innerHTML = html;
  } catch (error) {
    document.getElementById('lostFoundList').innerHTML = '<p>Error loading items</p>';
  }
}

// ============ BONUS PILLAR VI: CONNECTION ============

// Load Forum
async function loadForum() {
  const contentArea = document.getElementById('contentArea');

  let html = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Create Post</h3>
      </div>
      <div class="card-body">
        <form id="forumPostForm">
          <div class="form-group">
            <label>Title</label>
            <input type="text" name="title" required>
          </div>
          <div class="form-group">
            <label>Content</label>
            <textarea name="content" required rows="4"></textarea>
          </div>
          <div class="form-group">
            <label>Category</label>
            <select name="category" required>
              <option value="academics">Academics</option>
              <option value="campus_life">Campus Life</option>
              <option value="events">Events</option>
              <option value="tech_support">Tech Support</option>
              <option value="general">General</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary">Post</button>
        </form>
      </div>
    </div>
    
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Recent Posts</h3>
      </div>
      <div class="card-body" id="forumPosts">
        <div class="spinner"></div>
      </div>
    </div>
  `;

  contentArea.innerHTML = html;

  // Form handler
  document.getElementById('forumPostForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      await apiRequest('/connection/forum/posts', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      alert('Post created successfully!');
      e.target.reset();
      loadForum();
    } catch (error) {
      alert('Failed to create post');
    }
  });

  // Load posts
  try {
    const posts = await apiRequest('/connection/forum/posts');
    const listDiv = document.getElementById('forumPosts');

    if (posts.length === 0) {
      listDiv.innerHTML = '<div class="empty-state"><p>No posts yet</p></div>';
      return;
    }

    let html = '';
    posts.forEach(post => {
      const score = post.upvotes - post.downvotes;
      html += `
        <div class="card mb-2" style="background: #f8f9fa;">
          <div class="card-body">
            <h4>${post.title}</h4>
            <p>${post.content.substring(0, 200)}${post.content.length > 200 ? '...' : ''}</p>
            <p><strong>By:</strong> ${post.author_name} | <strong>Category:</strong> ${post.category} | <strong>Score:</strong> ${score}</p>
            <div class="flex gap-1">
              <button class="btn btn-sm btn-outline" onclick="upvotePost(${post.id})">👍 ${post.upvotes}</button>
              <button class="btn btn-sm btn-outline" onclick="downvotePost(${post.id})">👎 ${post.downvotes}</button>
            </div>
          </div>
        </div>
      `;
    });

    listDiv.innerHTML = html;
  } catch (error) {
    document.getElementById('forumPosts').innerHTML = '<p>Error loading posts</p>';
  }
}

// Load Campus Locations
async function loadLocations() {
  const contentArea = document.getElementById('contentArea');

  try {
    const locations = await apiRequest('/connection/locations');

    let html = `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Campus Locations</h3>
        </div>
        <div class="card-body">
          <div class="form-group">
            <input type="text" id="locationSearch" placeholder="Search locations..." class="form-control">
          </div>
    `;

    if (locations.length === 0) {
      html += '<div class="empty-state"><p>No locations available</p></div>';
    } else {
      html += '<table><thead><tr><th>Name</th><th>Category</th><th>Building</th><th>Description</th></tr></thead><tbody>';

      locations.forEach(loc => {
        html += `
          <tr>
            <td><strong>${loc.name}</strong></td>
            <td><span class="badge badge-info">${loc.category}</span></td>
            <td>${loc.building || '-'}</td>
            <td>${loc.description || '-'}</td>
          </tr>
        `;
      });

      html += '</tbody></table>';
    }

    html += '</div></div>';
    contentArea.innerHTML = html;
  } catch (error) {
    contentArea.innerHTML = '<div class="card"><div class="card-body"><p>Error loading locations</p></div></div>';
  }
}

// ============ BONUS PILLAR VII: THE SPIRIT ============

// Load Clubs
async function loadClubs() {
  const contentArea = document.getElementById('contentArea');

  try {
    const clubs = await apiRequest('/spirit/clubs');

    let html = `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Campus Clubs</h3>
        </div>
        <div class="card-body">
    `;

    if (clubs.length === 0) {
      html += '<div class="empty-state"><p>No clubs available</p></div>';
    } else {
      clubs.forEach(club => {
        html += `
          <div class="card mb-2" style="background: #f8f9fa;">
            <div class="card-body">
              <h4>${club.name}</h4>
              <p>${club.description}</p>
              <p><strong>Category:</strong> ${club.category} | <strong>Members:</strong> ${club.member_count}</p>
              <p><strong>President:</strong> ${club.president_name || 'TBA'}</p>
              <button class="btn btn-primary btn-sm" onclick="joinClub(${club.id})">Join Club</button>
            </div>
          </div>
        `;
      });
    }

    html += '</div></div>';
    contentArea.innerHTML = html;
  } catch (error) {
    contentArea.innerHTML = '<div class="card"><div class="card-body"><p>Error loading clubs</p></div></div>';
  }
}

// Load Announcements
async function loadAnnouncements() {
  const contentArea = document.getElementById('contentArea');

  let html = '';

  if (currentUser.role === 'faculty' || currentUser.role === 'admin') {
    html += `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Create Announcement</h3>
        </div>
        <div class="card-body">
          <form id="announcementForm">
            <div class="form-group">
              <label>Title</label>
              <input type="text" name="title" required>
            </div>
            <div class="form-group">
              <label>Content</label>
              <textarea name="content" required rows="4"></textarea>
            </div>
            <div class="flex gap-2">
              <div class="form-group" style="flex: 1;">
                <label>Category</label>
                <select name="category" required>
                  <option value="academic">Academic</option>
                  <option value="events">Events</option>
                  <option value="administrative">Administrative</option>
                  <option value="emergency">Emergency</option>
                  <option value="general">General</option>
                </select>
              </div>
              <div class="form-group" style="flex: 1;">
                <label>Priority</label>
                <select name="priority" required>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
            <button type="submit" class="btn btn-primary">Post Announcement</button>
          </form>
        </div>
      </div>
    `;
  }

  html += `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Recent Announcements</h3>
      </div>
      <div class="card-body" id="announcementsList">
        <div class="spinner"></div>
      </div>
    </div>
  `;

  contentArea.innerHTML = html;

  // Form handler
  const form = document.getElementById('announcementForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const data = Object.fromEntries(formData);

      try {
        await apiRequest('/spirit/announcements', {
          method: 'POST',
          body: JSON.stringify(data)
        });
        alert('Announcement posted successfully!');
        e.target.reset();
        loadAnnouncements();
      } catch (error) {
        alert('Failed to post announcement');
      }
    });
  }

  // Load announcements
  try {
    const announcements = await apiRequest('/spirit/announcements');
    const listDiv = document.getElementById('announcementsList');

    if (announcements.length === 0) {
      listDiv.innerHTML = '<div class="empty-state"><p>No announcements</p></div>';
      return;
    }

    let html = '';
    announcements.forEach(ann => {
      const priorityClass = ann.priority === 'urgent' ? 'danger' : ann.priority === 'high' ? 'warning' : 'info';
      html += `
        <div class="card mb-2" style="background: #f8f9fa;">
          <div class="card-body">
            <div class="flex-between">
              <h4>${ann.title}</h4>
              <span class="badge badge-${priorityClass}">${ann.priority}</span>
            </div>
            <p>${ann.content}</p>
            <p><strong>Category:</strong> ${ann.category} | <strong>By:</strong> ${ann.author_name} | <strong>Date:</strong> ${new Date(ann.created_at).toLocaleDateString()}</p>
          </div>
        </div>
      `;
    });

    listDiv.innerHTML = html;
  } catch (error) {
    document.getElementById('announcementsList').innerHTML = '<p>Error loading announcements</p>';
  }
}

// Helper functions for interactions
window.requestRide = async function (rideId) {
  const seats = prompt('How many seats do you need?', '1');
  if (!seats) return;

  try {
    await apiRequest(`/commons/rides/${rideId}/request`, {
      method: 'POST',
      body: JSON.stringify({ seats_requested: parseInt(seats) })
    });
    alert('Ride request sent!');
  } catch (error) {
    alert('Failed to request ride');
  }
};

window.joinClub = async function (clubId) {
  try {
    await apiRequest(`/spirit/clubs/${clubId}/join`, {
      method: 'POST'
    });
    alert('Joined club successfully!');
    loadClubs();
  } catch (error) {
    alert('Failed to join club');
  }
};

window.upvotePost = async function (postId) {
  try {
    await apiRequest(`/connection/forum/posts/${postId}/upvote`, {
      method: 'POST'
    });
    loadForum();
  } catch (error) {
    alert('Failed to upvote');
  }
};

window.downvotePost = async function (postId) {
  try {
    await apiRequest(`/connection/forum/posts/${postId}/downvote`, {
      method: 'POST'
    });
    loadForum();
  } catch (error) {
    alert('Failed to downvote');
  }
};
