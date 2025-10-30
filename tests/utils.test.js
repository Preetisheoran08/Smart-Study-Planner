/**
 * Unit tests for Utility Functions
 * Tests time utilities and validators
 */

import { timeUtils } from '../src/utils/timeUtils';
import { validators } from '../src/utils/validators';

describe('Time Utils', () => {
  describe('formatDuration', () => {
    test('formats minutes only', () => {
      expect(timeUtils.formatDuration(45)).toBe('45min');
    });

    test('formats hours only', () => {
      expect(timeUtils.formatDuration(120)).toBe('2h');
    });

    test('formats hours and minutes', () => {
      expect(timeUtils.formatDuration(90)).toBe('1h 30min');
    });

    test('handles zero', () => {
      expect(timeUtils.formatDuration(0)).toBe('0min');
    });
  });

  describe('addDays', () => {
    test('adds days correctly', () => {
      const start = new Date('2024-01-01');
      const result = timeUtils.addDays(start, 5);
      
      expect(result.getDate()).toBe(6);
    });

    test('handles month rollover', () => {
      const start = new Date('2024-01-30');
      const result = timeUtils.addDays(start, 5);
      
      expect(result.getMonth()).toBe(1); // February
    });
  });

  describe('daysBetween', () => {
    test('calculates days between dates', () => {
      const date1 = new Date('2024-01-01');
      const date2 = new Date('2024-01-06');
      
      expect(timeUtils.daysBetween(date1, date2)).toBe(5);
    });

    test('handles reverse order', () => {
      const date1 = new Date('2024-01-06');
      const date2 = new Date('2024-01-01');
      
      expect(timeUtils.daysBetween(date1, date2)).toBe(5);
    });
  });

  describe('timeToMinutes', () => {
    test('converts time string to minutes', () => {
      expect(timeUtils.timeToMinutes('09:30')).toBe(570);
      expect(timeUtils.timeToMinutes('14:00')).toBe(840);
    });
  });

  describe('minutesToTime', () => {
    test('converts minutes to time string', () => {
      expect(timeUtils.minutesToTime(570)).toBe('09:30');
      expect(timeUtils.minutesToTime(840)).toBe('14:00');
    });

    test('pads with zeros', () => {
      expect(timeUtils.minutesToTime(60)).toBe('01:00');
    });
  });

  describe('doSlotsOverlap', () => {
    test('detects overlap on same day', () => {
      const slot1 = { day: 'Monday', start: '09:00', duration: 120 };
      const slot2 = { day: 'Monday', start: '10:00', duration: 120 };
      
      expect(timeUtils.doSlotsOverlap(slot1, slot2)).toBe(true);
    });

    test('no overlap on different days', () => {
      const slot1 = { day: 'Monday', start: '09:00', duration: 120 };
      const slot2 = { day: 'Tuesday', start: '09:00', duration: 120 };
      
      expect(timeUtils.doSlotsOverlap(slot1, slot2)).toBe(false);
    });

    test('no overlap when times dont intersect', () => {
      const slot1 = { day: 'Monday', start: '09:00', duration: 60 };
      const slot2 = { day: 'Monday', start: '11:00', duration: 60 };
      
      expect(timeUtils.doSlotsOverlap(slot1, slot2)).toBe(false);
    });
  });
});

describe('Validators', () => {
  describe('validateTaskName', () => {
    test('accepts valid name', () => {
      const result = validators.validateTaskName('AI Assignment');
      expect(result.valid).toBe(true);
    });

    test('rejects empty name', () => {
      const result = validators.validateTaskName('');
      expect(result.valid).toBe(false);
    });

    test('rejects whitespace only', () => {
      const result = validators.validateTaskName('   ');
      expect(result.valid).toBe(false);
    });

    test('rejects too long name', () => {
      const longName = 'a'.repeat(101);
      const result = validators.validateTaskName(longName);
      expect(result.valid).toBe(false);
    });
  });

  describe('validateDifficulty', () => {
    test('accepts valid difficulty', () => {
      expect(validators.validateDifficulty(5).valid).toBe(true);
      expect(validators.validateDifficulty(0).valid).toBe(true);
      expect(validators.validateDifficulty(10).valid).toBe(true);
    });

    test('rejects negative difficulty', () => {
      const result = validators.validateDifficulty(-1);
      expect(result.valid).toBe(false);
    });

    test('rejects difficulty over 10', () => {
      const result = validators.validateDifficulty(11);
      expect(result.valid).toBe(false);
    });

    test('rejects non-numeric', () => {
      const result = validators.validateDifficulty('abc');
      expect(result.valid).toBe(false);
    });
  });

  describe('validateUnderstanding', () => {
    test('accepts valid percentage', () => {
      expect(validators.validateUnderstanding(50).valid).toBe(true);
      expect(validators.validateUnderstanding(0).valid).toBe(true);
      expect(validators.validateUnderstanding(100).valid).toBe(true);
    });

    test('rejects negative percentage', () => {
      const result = validators.validateUnderstanding(-1);
      expect(result.valid).toBe(false);
    });

    test('rejects over 100', () => {
      const result = validators.validateUnderstanding(101);
      expect(result.valid).toBe(false);
    });
  });

  describe('validateDeadline', () => {
    test('accepts valid days', () => {
      expect(validators.validateDeadline(7).valid).toBe(true);
      expect(validators.validateDeadline(1).valid).toBe(true);
      expect(validators.validateDeadline(30).valid).toBe(true);
    });

    test('rejects zero or negative', () => {
      expect(validators.validateDeadline(0).valid).toBe(false);
      expect(validators.validateDeadline(-1).valid).toBe(false);
    });

    test('rejects over 365 days', () => {
      const result = validators.validateDeadline(366);
      expect(result.valid).toBe(false);
    });
  });

  describe('validateTaskForm', () => {
    test('accepts valid form', () => {
      const formData = {
        name: 'AI Assignment',
        course: 'Artificial Intelligence',
        difficulty: 7,
        understanding: 60,
        daysUntilDeadline: 7
      };
      
      const result = validators.validateTaskForm(formData);
      expect(result.valid).toBe(true);
      expect(Object.keys(result.errors).length).toBe(0);
    });

    test('collects all errors', () => {
      const formData = {
        name: '',
        course: '',
        difficulty: 11,
        understanding: 101,
        daysUntilDeadline: 0
      };
      
      const result = validators.validateTaskForm(formData);
      expect(result.valid).toBe(false);
      expect(Object.keys(result.errors).length).toBeGreaterThan(3);
    });

    test('returns specific error messages', () => {
      const formData = {
        name: '',
        course: 'AI',
        difficulty: 5,
        understanding: 50,
        daysUntilDeadline: 7
      };
      
      const result = validators.validateTaskForm(formData);
      expect(result.errors.name).toContain('required');
    });
  });
});
