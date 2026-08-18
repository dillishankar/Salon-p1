// Replace with your actual Apps Script Deployment Web App URL
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyzKNGdETmbDYzWExRWojE2zTE4oA9zKXkWAvF7WsvZIdrpOa_2UHZzfRP0WNnXPkcy/exec";

const API = {
    // 1. Get Available Slots
    async getAvailableSlots(date) {
        try {
            const res = await fetch(`${GOOGLE_SCRIPT_URL}?action=availability&date=${encodeURIComponent(date)}`);
            return await res.json();
        } catch (e) {
            return { success: false, message: "Network connection error." };
        }
    },

    // 2. Create Booking
    async createBooking(bookingData) {
        try {
            const res = await fetch(GOOGLE_SCRIPT_URL, {
                method: "POST",
                body: JSON.stringify(bookingData)
            });
            return await res.json();
        } catch (e) {
            return { success: false, message: "Network connection error." };
        }
    },

    // 3. Admin Login
    async loginAdmin(username, password) {
        try {
            const res = await fetch(`${GOOGLE_SCRIPT_URL}?action=admin_login&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`);
            return await res.json();
        } catch (e) {
            return { success: false, message: "Login failed." };
        }
    },

    // 4. Admin Dashboard Data
    async getDashboard() {
        try {
            const res = await fetch(`${GOOGLE_SCRIPT_URL}?action=admin_dashboard`);
            return await res.json();
        } catch (e) {
            return { success: false, message: "Dashboard error." };
        }
    },

    async getTodayBookings() {
        return this.getDashboard();
    },

    async getAllBookings() {
        return this.getDashboard();
    },

    // 5. Update Status in Admin
    async updateBookingStatus(bookingId, status) {
        try {
            const res = await fetch(`${GOOGLE_SCRIPT_URL}?action=update_status&bookingId=${encodeURIComponent(bookingId)}&status=${encodeURIComponent(status)}`);
            return await res.json();
        } catch (e) {
            return { success: false, message: "Update failed." };
        }
    },

    async getCalendarBookings() {
        return { success: true, counts: {} };
    }
};