/**
 * CUSTOMER BOOKING FLOW CONTROLLER
 */

document.addEventListener("DOMContentLoaded", () => {
  const services = [
    { id: "haircut", name: "Haircut", description: "Professional cut & finish", price: 200, duration: "30 min", icon: "fa-scissors" },
    { id: "beard", name: "Beard Trim", description: "Clean shaping & detailing", price: 150, duration: "20 min", icon: "fa-user-tie" },
    { id: "shave", name: "Shaving", description: "Classic smooth finish", price: 120, duration: "20 min", icon: "fa-person" },
    { id: "facial", name: "Facial", description: "Refresh, cleanse & glow", price: 300, duration: "45 min", icon: "fa-spa" },
    { id: "spa", name: "Hair Spa", description: "Deep care & nourishment", price: 450, duration: "60 min", icon: "fa-droplet" },
    { id: "colour", name: "Hair Colour", description: "Professional colour service", price: 900, duration: "90 min", icon: "fa-palette" }
  ];

  const booking = { service: null, date: null, time: null, name: "", phone: "", note: "" };

  function $(id) { return document.getElementById(id); }

  function renderServices() {
    if (!$("serviceGrid")) return;
    $("serviceGrid").innerHTML = services.map(s => `
      <div class="service-card ${booking.service?.id === s.id ? 'selected' : ''}" onclick="selectService('${s.id}')">
        <div>
          <div class="service-icon"><i class="fa-solid ${s.icon}"></i></div>
          <h3>${s.name}</h3>
          <p class="service-description">${s.description}</p>
        </div>
        <div class="service-bottom">
          <div>
            <div class="service-price">₹${s.price}</div>
            <div class="service-duration">${s.duration}</div>
          </div>
          <span class="select-label">${booking.service?.id === s.id ? '✓ Selected' : 'Select'}</span>
        </div>
      </div>
    `).join('');
  }

  window.selectService = function(id) {
    booking.service = services.find(s => s.id === id);
    $("serviceError").classList.remove("show");
    renderServices();
    
    $("stepDate").classList.add("active-step");
    updateProgress(2);
    $("stepDate").scrollIntoView({ behavior: 'smooth' });
  };

  function renderDates() {
    if (!$("dateList")) return;
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const isoDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      dates.push({
        val: isoDate,
        num: d.getDate(),
        month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
        day: d.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase()
      });
    }

    $("dateList").innerHTML = dates.map(d => `
      <div class="date-card ${booking.date === d.val ? 'selected' : ''}" onclick="selectDate('${d.val}')">
        <div class="date-number">${d.num}</div>
        <div class="date-month">${d.month}</div>
        <div class="date-day">${d.day}</div>
      </div>
    `).join('');
  }

  window.selectDate = async function(val) {
    booking.date = val;
    booking.time = null;
    $("dateError").classList.remove("show");
    renderDates();

    // Fetch real-time available time slots from backend
    $("timeGrid").innerHTML = `<p style="font-size:12px; color:var(--muted);">Checking slot availability...</p>`;
    $("stepTime").classList.add("active-step");
    updateProgress(3);
    $("stepTime").scrollIntoView({ behavior: 'smooth' });

    const res = await API.getAvailableSlots(val);
    if (!res.success) {
      $("timeGrid").innerHTML = `<p style="font-size:12px; color:var(--danger);">${res.message}</p>`;
      return;
    }

    renderTimes(res.slots);
  };

  function renderTimes(slots) {
    $("timeGrid").innerHTML = slots.map(s => `
      <button class="time-btn ${booking.time === s.time ? 'selected' : ''}" 
              type="button" 
              ${!s.available ? 'disabled' : ''} 
              onclick="selectTime('${s.time}')">
        ${s.time} ${!s.available ? '<br><small>(BOOKED)</small>' : ''}
      </button>
    `).join('');
  }

  window.selectTime = function(t) {
    booking.time = t;
    $("timeError").classList.remove("show");
    
    // Refresh visually
    document.querySelectorAll(".time-btn").forEach(btn => {
      if (btn.innerText.includes(t)) btn.classList.add("selected");
      else btn.classList.remove("selected");
    });

    $("stepDetails").classList.add("active-step");
    updateProgress(4);
    $("stepDetails").scrollIntoView({ behavior: 'smooth' });
  };

  function updateProgress(step) {
    document.querySelectorAll("[data-step]").forEach(el => {
      const num = Number(el.dataset.step);
      el.classList.toggle("active", num === step);
      el.classList.toggle("done", num < step);
    });
  }

  // Submit to Review
  if ($("reviewBtn")) {
    $("reviewBtn").addEventListener("click", () => {
      const name = $("customerName").value.trim();
      const phone = $("customerPhone").value.replace(/\D/g, "");

      if (name.length < 2 || phone.length !== 10) {
        $("detailsError").classList.add("show");
        return;
      }

      $("detailsError").classList.remove("show");
      booking.name = name;
      booking.phone = phone;
      booking.note = $("customerNote").value.trim();

      $("reviewSummary").innerHTML = `
        <div class="summary-row"><span>Service</span><span class="summary-value">${booking.service.name} (₹${booking.service.price})</span></div>
        <div class="summary-row"><span>Date</span><span class="summary-value">${booking.date}</span></div>
        <div class="summary-row"><span>Time</span><span class="summary-value">${booking.time}</span></div>
        <div class="summary-row"><span>Customer</span><span class="summary-value">${booking.name}</span></div>
        <div class="summary-row"><span>Phone</span><span class="summary-value">${booking.phone}</span></div>
      `;

      $("state1").classList.remove("active");
      $("state2").classList.add("active");
    });
  }

  if ($("editBtn")) {
    $("editBtn").addEventListener("click", () => {
      $("state2").classList.remove("active");
      $("state1").classList.add("active");
    });
  }

  // Final Submission to Google Apps Script
  if ($("confirmBtn")) {
    $("confirmBtn").addEventListener("click", async () => {
      $("confirmBtn").disabled = true;
      $("confirmBtn").innerText = "CONFIRMING APPOINTMENT...";

      const res = await API.createBooking({
        customerName: booking.name,
        phone: booking.phone,
        service: booking.service.name,
        date: booking.date,
        time: booking.time,
        notes: booking.note
      });

      $("confirmBtn").disabled = false;
      $("confirmBtn").innerText = "CONFIRM APPOINTMENT";

      if (res.success) {
        $("bookingIdBadge").textContent = "Booking ID: " + res.bookingId;
        $("state2").classList.remove("active");
        $("state3").classList.add("active");
      } else {
        alert("Booking Failed: " + res.message);
      }
    });
  }

  if ($("doneBtn")) {
    $("doneBtn").addEventListener("click", () => {
      window.location.reload();
    });
  }

  // Init
  renderServices();
  renderDates();
});