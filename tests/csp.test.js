/**
 * Unit tests for CSP Solver
 * Tests constraint satisfaction and scheduling logic
 */

import CSPSolver from '../src/ai/CSPSolver';

describe('CSP Solver', () => {
  let tasks;
  let slots;

  beforeEach(() => {
    tasks = [
      {
        id: 1,
        name: 'AI Assignment',
        difficulty: 8,
        priority: 85,
        duration: 120,
        deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        course: 'AI'
      },
      {
        id: 2,
        name: 'Math Study',
        difficulty: 5,
        priority: 60,
        duration: 60,
        deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        course: 'Math'
      },
      {
        id: 3,
        name: 'Reading',
        difficulty: 3,
        priority: 40,
        duration: 90,
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        course: 'English'
      }
    ];

    slots = [
      { day: 'Monday', start: '09:00', end: '11:00', duration: 120, energy: 'high' },
      { day: 'Monday', start: '14:00', end: '15:00', duration: 60, energy: 'medium' },
      { day: 'Monday', start: '19:00', end: '21:00', duration: 120, energy: 'low' },
      { day: 'Tuesday', start: '09:00', end: '11:00', duration: 120, energy: 'high' },
      { day: 'Tuesday', start: '14:00', end: '16:00', duration: 120, energy: 'medium' }
    ];
  });

  describe('Initialization', () => {
    test('constructor initializes correctly', () => {
      const solver = new CSPSolver(tasks, slots);
      expect(solver.tasks).toEqual(tasks);
      expect(solver.availableSlots).toEqual(slots);
    });

    test('handles empty task list', () => {
      const solver = new CSPSolver([], slots);
      const schedule = solver.solve();
      expect(schedule).toEqual([]);
    });

    test('handles empty slot list', () => {
      const solver = new CSPSolver(tasks, []);
      const schedule = solver.solve();
      expect(schedule).toEqual([]);
    });
  });

  describe('Constraint Checking', () => {
    describe('Deadline Constraint', () => {
      test('satisfiesDeadline - returns true for valid slot', () => {
        const solver = new CSPSolver(tasks, slots);
        const slot = slots[0]; // Monday
        const task = tasks[0]; // Due in 3 days
        
        expect(solver.satisfiesDeadline(task, slot)).toBe(true);
      });

      test('satisfiesDeadline - returns false for slot after deadline', () => {
        const solver = new CSPSolver(tasks, slots);
        const urgentTask = {
          ...tasks[0],
          deadline: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // Yesterday
        };
        
        expect(solver.satisfiesDeadline(urgentTask, slots[0])).toBe(false);
      });
    });

    describe('Duration Constraint', () => {
      test('findBestSlot - excludes slots too short', () => {
        const solver = new CSPSolver(tasks, slots);
        const longTask = { ...tasks[0], duration: 180 }; // Need 3 hours
        const usedSlots = new Set();
        
        const bestSlot = solver.findBestSlot(longTask, usedSlots);
        
        if (bestSlot) {
          expect(bestSlot.duration).toBeGreaterThanOrEqual(180);
        }
      });
    });

    describe('No Overlap Constraint', () => {
      test('solve - ensures no overlapping slots', () => {
        const solver = new CSPSolver(tasks, slots);
        const schedule = solver.solve();
        
        const slotKeys = schedule.map(item => 
          solver.getSlotKey(item.slot)
        );
        const uniqueKeys = new Set(slotKeys);
        
        expect(uniqueKeys.size).toBe(slotKeys.length);
      });

      test('findBestSlot - skips already used slots', () => {
        const solver = new CSPSolver(tasks, slots);
        const usedSlots = new Set([solver.getSlotKey(slots[0])]);
        
        const bestSlot = solver.findBestSlot(tasks[0], usedSlots);
        
        if (bestSlot) {
          expect(solver.getSlotKey(bestSlot)).not.toBe(solver.getSlotKey(slots[0]));
        }
      });
    });
  });

  describe('Slot Scoring', () => {
    test('calculateSlotScore - high score for hard task + high energy', () => {
      const solver = new CSPSolver(tasks, slots);
      const hardTask = { difficulty: 8, priority: 85, duration: 120 };
      const highEnergySlot = { energy: 'high', duration: 120 };
      
      const score = solver.calculateSlotScore(hardTask, highEnergySlot);
      expect(score).toBeGreaterThan(50);
    });

    test('calculateSlotScore - good score for easy task + low energy', () => {
      const solver = new CSPSolver(tasks, slots);
      const easyTask = { difficulty: 3, priority: 40, duration: 90 };
      const lowEnergySlot = { energy: 'low', duration: 120 };
      
      const score = solver.calculateSlotScore(easyTask, lowEnergySlot);
      expect(score).toBeGreaterThan(30);
    });

    test('calculateSlotScore - bonus for urgent tasks', () => {
      const solver = new CSPSolver(tasks, slots);
      const urgentTask = { difficulty: 5, priority: 90, duration: 60 };
      const slot = { energy: 'medium', duration: 60 };
      
      const score = solver.calculateSlotScore(urgentTask, slot);
      expect(score).toBeGreaterThan(40);
    });

    test('calculateSlotScore - bonus for duration fit', () => {
      const solver = new CSPSolver(tasks, slots);
      const task = { difficulty: 5, priority: 60, duration: 60 };
      const perfectSlot = { energy: 'medium', duration: 60 };
      const bigSlot = { energy: 'medium', duration: 180 };
      
      const perfectScore = solver.calculateSlotScore(task, perfectSlot);
      const bigScore = solver.calculateSlotScore(task, bigSlot);
      
      expect(perfectScore).toBeGreaterThan(bigScore);
    });
  });

  describe('Schedule Generation', () => {
    test('solve - returns schedule array', () => {
      const solver = new CSPSolver(tasks, slots);
      const schedule = solver.solve();
      
      expect(Array.isArray(schedule)).toBe(true);
    });

    test('solve - schedule items have correct structure', () => {
      const solver = new CSPSolver(tasks, slots);
      const schedule = solver.solve();
      
      if (schedule.length > 0) {
        expect(schedule[0]).toHaveProperty('task');
        expect(schedule[0]).toHaveProperty('slot');
        expect(schedule[0]).toHaveProperty('suitability');
      }
    });

    test('solve - schedules high priority tasks first', () => {
      const solver = new CSPSolver(tasks, slots);
      const schedule = solver.solve();
      
      if (schedule.length >= 2) {
        expect(schedule[0].task.priority).toBeGreaterThanOrEqual(
          schedule[1].task.priority
        );
      }
    });

    test('solve - respects all hard constraints', () => {
      const solver = new CSPSolver(tasks, slots);
      const schedule = solver.solve();
      
      schedule.forEach(item => {
        // Check deadline
        const slotDate = solver.getSlotDate(item.slot.day);
        expect(slotDate <= item.task.deadline).toBe(true);
        
        // Check duration
        expect(item.slot.duration).toBeGreaterThanOrEqual(item.task.duration);
      });
    });

    test('solve - handles all tasks schedulable', () => {
      const solver = new CSPSolver(tasks, slots);
      const schedule = solver.solve();
      
      expect(schedule.length).toBeGreaterThan(0);
      expect(schedule.length).toBeLessThanOrEqual(tasks.length);
    });

    test('solve - handles insufficient slots gracefully', () => {
      const manyTasks = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        name: `Task ${i}`,
        difficulty: 5,
        priority: 50,
        duration: 120,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        course: 'Test'
      }));
      
      const solver = new CSPSolver(manyTasks, slots);
      const schedule = solver.solve();
      
      expect(schedule.length).toBeLessThanOrEqual(slots.length);
    });
  });

  describe('Suitability Calculation', () => {
    test('calculateSuitability - returns score in range [0,100]', () => {
      const solver = new CSPSolver(tasks, slots);
      
      tasks.forEach(task => {
        slots.forEach(slot => {
          const suitability = solver.calculateSuitability(task, slot);
          expect(suitability).toBeGreaterThanOrEqual(0);
          expect(suitability).toBeLessThanOrEqual(100);
        });
      });
    });

    test('calculateSuitability - high for good matches', () => {
      const solver = new CSPSolver(tasks, slots);
      const hardTask = tasks[0]; // difficulty 8
      const highEnergySlot = slots[0]; // energy: high
      
      const suitability = solver.calculateSuitability(hardTask, highEnergySlot);
      expect(suitability).toBeGreaterThan(70);
    });

    test('calculateSuitability - lower for poor matches', () => {
      const solver = new CSPSolver(tasks, slots);
      const hardTask = tasks[0]; // difficulty 8
      const lowEnergySlot = slots[2]; // energy: low
      
      const suitability = solver.calculateSuitability(hardTask, lowEnergySlot);
      expect(suitability).toBeLessThan(70);
    });
  });

  describe('Helper Functions', () => {
    test('getSlotKey - creates unique key', () => {
      const solver = new CSPSolver(tasks, slots);
      const key1 = solver.getSlotKey(slots[0]);
      const key2 = solver.getSlotKey(slots[1]);
      
      expect(key1).not.toBe(key2);
      expect(typeof key1).toBe('string');
    });

    test('getSlotKey - same for identical slots', () => {
      const solver = new CSPSolver(tasks, slots);
      const slot1 = { day: 'Monday', start: '09:00' };
      const slot2 = { day: 'Monday', start: '09:00' };
      
      expect(solver.getSlotKey(slot1)).toBe(solver.getSlotKey(slot2));
    });

    test('getSlotDate - returns Date object', () => {
      const solver = new CSPSolver(tasks, slots);
      const date = solver.getSlotDate('Monday');
      
      expect(date).toBeInstanceOf(Date);
    });

    test('getSlotDate - returns correct day of week', () => {
      const solver = new CSPSolver(tasks, slots);
      const monday = solver.getSlotDate('Monday');
      
      expect(monday.getDay()).toBe(1); // Monday is 1
    });
  });

  describe('Edge Cases', () => {
    test('handles single task', () => {
      const solver = new CSPSolver([tasks[0]], slots);
      const schedule = solver.solve();
      
      expect(schedule.length).toBeLessThanOrEqual(1);
    });

    test('handles single slot', () => {
      const solver = new CSPSolver(tasks, [slots[0]]);
      const schedule = solver.solve();
      
      expect(schedule.length).toBeLessThanOrEqual(1);
    });

    test('handles tasks with same priority', () => {
      const samePriorityTasks = tasks.map(t => ({ ...t, priority: 70 }));
      const solver = new CSPSolver(samePriorityTasks, slots);
      const schedule = solver.solve();
      
      expect(schedule.length).toBeGreaterThan(0);
    });

    test('handles very short deadline', () => {
      const urgentTasks = tasks.map(t => ({
        ...t,
        deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)
      }));
      
      const solver = new CSPSolver(urgentTasks, slots);
      const schedule = solver.solve();
      
      expect(schedule.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Integration', () => {
    test('complete scheduling workflow', () => {
      const solver = new CSPSolver(tasks, slots);
      
      // Generate schedule
      const schedule = solver.solve();
      
      // Verify basic properties
      expect(Array.isArray(schedule)).toBe(true);
      expect(schedule.length).toBeGreaterThan(0);
      
      // Verify each schedule item
      schedule.forEach(item => {
        expect(item).toHaveProperty('task');
        expect(item).toHaveProperty('slot');
        expect(item).toHaveProperty('suitability');
        
        // Verify constraints
        expect(item.slot.duration).toBeGreaterThanOrEqual(item.task.duration);
        expect(item.suitability).toBeGreaterThanOrEqual(0);
        expect(item.suitability).toBeLessThanOrEqual(100);
      });
      
      // Verify no overlaps
      const slotKeys = schedule.map(item => solver.getSlotKey(item.slot));
      const uniqueKeys = new Set(slotKeys);
      expect(uniqueKeys.size).toBe(slotKeys.length);
    });
  });
});

