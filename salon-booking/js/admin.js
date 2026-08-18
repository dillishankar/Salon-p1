/**
 * ADMIN CONTROLLER
 */

let allBookingsCache = [];

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("adminToken");
  if (token) {
    showDashboard();
  }

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const u = document.getElementById("adminUser").value;
      const p = document.getElementById("adminPass").value;

      const res = await API.loginAdmin(u, p);
      if (res.success) {
        localStorage.setItem("adminToken", res.token);
        showDashboard();
      } else {
        document.getElementById("loginError").innerText = res.message;
      }
    });
  }
});

function showDashboard() {
  document.getElementById("loginView").style.display = "none";
  document.getElementById("adminDashboard").style.display = "flex";
  loadDashboardData();
}

function logoutAdmin() {
  localStorage.removeItem("adminToken");
  window.location.reload();
}

function switchTab(tab) {
  document.querySelectorAll(".tab-content").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));
  
  document.getElementById(`tab-${tab}`).classList.add("active");
  
  if (tab === 'dashboard') loadDashboardData();
  if (tab === 'today') loadTodayBookings();
  if (tab === 'all') loadAllBookings();
  if (tab === 'calendar') loadCalendar();
}

async function loadDashboardData() {
  const res = await API.getDashboard();
  if (!res.success) return;

  document.getElementById("statTotal").innerText = res.stats.totalToday;
  document.getElementById("statConfirmed").innerText = res.stats.confirmed;
  document.getElementById("statPending").innerText = res.stats.pending;
  document.getElementById("statCancelled").innerText = res.stats.cancelled;

  document.getElementById("upcomingList").innerHTML = res.upcoming.map(renderAdminCard).join('');
}

async function loadTodayBookings() {
  const res = await API.getTodayBookings();
  if (res.success) {
    document.getElementById("todayBookingsList").innerHTML = res.bookings.map(renderAdminCard).join('');
  }
}

async function loadAllBookings() {
  const res = await API.getAllBookings();
  if (res.success) {
    allBookingsCache = res.bookings;
    renderAllList(allBookingsCache);
  }
}

function renderAllList(list) {
  document.getElementById("allBookingsList").innerHTML = list.map(renderAdminCard).join('');
}

function filterBookings() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const filtered = allBookingsCache.filter(b => 
    b.customerName.toLowerCase().includes(query) ||
    b.phone.includes(query) ||
    b.bookingId.toLowerCase().includes(query)
  );
  renderAllList(filtered);
}

function renderAdminCard(b) {
  return `
    <div class="admin-card">
      <div>
        <strong>${b.bookingId}</strong> — <span>${b.customerName} (${b.phone})</span>
        <div style="font-size:12px; color:var(--muted); margin-top:4px;">
          ${b.service} | ${b.date || 'Today'} at <strong>${b.time}</strong>
        </div>
      </div>
      <div>
        <select class="status-select" onchange="changeStatus('${b.bookingId}', this.value)">
          <option value="Confirmed" ${b.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
          <option value="Pending" ${b.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Completed" ${b.status === 'Completed' ? 'selected' : ''}>Completed</option>
          <option value="Cancelled" ${b.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </div>
    </div>
  `;
}

async function changeStatus(bookingId, status) {
  const res = await API.updateBookingStatus(bookingId, status);
  alert(res.message);
}

async function loadCalendar() {
  const now = new Date();
  const res = await API.getCalendarBookings(now.getMonth() + 1, now.getFullYear());
  if (!res.success) return;

  const counts = res.counts;
  let html = `<div style="display:grid; grid-template-columns:repeat(7,1fr); gap:10px;">`;
  for (let i = 1; i <= 31; i++) {
    const dayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    const count = counts[dayStr] || 0;
    html += `
      <div style="background:#fff; border:1px solid var(--border); padding:10px; border-radius:12px; text-align:center;">
        <div style="font-weight:800;">${i}</div>
        <div style="font-size:10px; color:${count > 0 ? 'var(--orange)' : 'var(--muted)'}">${count} bookings</div>
      </div>
    `;
  }
  html += `</div>`;
  document.getElementById("calendarGrid").innerHTML = html;
}