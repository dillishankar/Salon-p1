/**
 * CENTRALIZED API ENGINE
 * Connects frontend directly to Google Apps Script Backend
 */

// Replace this URL with your deployed Google Apps Script Web App URL
const API_BASE_URL = "https://script.google.com/macros/s/AKfycbwHwDZDitqDw4gdXS7pJGXjvVrjuuBSaGUQGOzvrhHJpfO_vyrR0PMk4ArGAUX--CIb/exec";

const API = {
    async request(data) {
        try {
            const response = await fetch(API_BASE_URL, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error("API Request Error:", error);
            return { success: false, message: "Network connection error. Please try again." };
        }
    },

    // Customer endpoints
    async getAvailableSlots(date) {
        return this.request({ action: "getAvailableSlots", date });
    },

    async createBooking(bookingData) {
        return this.request({ action: "createBooking", ...bookingData });
    },

    // Admin endpoints
    async loginAdmin(username, password) {
        return this.request({ action: "loginAdmin", username, password });
    },

    async getDashboard() {
        return this.request({ action: "getDashboard" });
    },

    async getTodayBookings() {
        return this.request({ action: "getTodayBookings" });
    },

    async getAllBookings() {
        return this.request({ action: "getAllBookings" });
    },

    async updateBookingStatus(bookingId, status) {
        return this.request({ action: "updateBookingStatus", bookingId, status });
    },

    async getCalendarBookings(month, year) {
        return this.request({ action: "getCalendarBookings", month, year });
    }
};