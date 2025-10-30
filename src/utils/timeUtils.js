/**
 * Utility functions for time-related operations
 */

export const timeUtils = {
  /**
   * Format minutes to hours and minutes
   */
  formatDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours === 0) return `${mins}min`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}min`;
  },

  /**
   * Get date X days from now
   */
  addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },

  /**
   * Calculate days between two dates
   */
  daysBetween(date1, date2) {
    const diffTime = Math.abs(date2 - date1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  },

  /**
   * Check if time slot is in the past
   */
  isPast(day, startTime) {
    const now = new Date();
    const slotDate = this.getSlotDate(day);
    const [hours, minutes] = startTime.split(':').map(Number);
    slotDate.setHours(hours, minutes, 0, 0);
    return slotDate < now;
  },

  /**
   * Convert day name to date
   */
  getSlotDate(dayName) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date();
    const currentDay = today.getDay();
    const targetDay = days.indexOf(dayName);
    
    let daysUntil = targetDay - currentDay;
    if (daysUntil < 0) daysUntil += 7;
    
    const slotDate = new Date(today);
    slotDate.setDate(today.getDate() + daysUntil);
    return slotDate;
  },

  /**
   * Format date to readable string
   */
  formatDate(date) {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  },

  /**
   * Get time of day category
   */
  getTimeOfDay(hour) {
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 18) return 'afternoon';
    if (hour >= 18 && hour < 22) return 'evening';
    return 'night';
  },

  /**
   * Check if two time slots overlap
   */
  doSlotsOverlap(slot1, slot2) {
    if (slot1.day !== slot2.day) return false;
    
    const start1 = this.timeToMinutes(slot1.start);
    const end1 = start1 + slot1.duration;
    const start2 = this.timeToMinutes(slot2.start);
    const end2 = start2 + slot2.duration;
    
    return (start1 < end2 && start2 < end1);
  },

  /**
   * Convert time string to minutes
   */
  timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  },

  /**
   * Convert minutes to time string
   */
  minutesToTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }
};