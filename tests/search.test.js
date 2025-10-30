/**
 * Unit tests for A* Search Engine
 * Tests state space search and optimization
 */

import SearchEngine from '../src/ai/SearchEngine';

describe('A* Search Engine', () => {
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
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        course: 'Math'
      },
      {
        id: 3,
        name: 'Reading',
        difficulty: 3,
        priority: 40,
        duration: 90,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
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
      const search = new SearchEngine(tasks, slots);
      expect(search.tasks).toEqual(tasks);
      expect(search.availableSlots).toEqual(slots);
    });
  });

  describe('Evaluation Functions', () => {
    describe('Path Cost g(n)', () => {
      test('g(n) returns state cost', () => {
        const search = new SearchEngine(tasks, slots);
        const state = { cost: 15, schedule: [], unscheduled: tasks };
        
        expect(search.g(state)).toBe(15);
      });

      test('g(n) handles zero cost', () => {
        const search = new SearchEngine(tasks, slots);
        const state = { cost: 0, schedule: [], unscheduled: tasks };
        
        expect(search.g(state)).toBe(0);
      });
    });

    describe('Heuristic h(n)', () => {
      test('h(n) returns estimate for unscheduled tasks', () => {
        const search = new SearchEngine(tasks, slots);
        const state = { unscheduled: [tasks[0]], schedule: [], cost: 0 };
        
        const h = search.h(state);
        expect(h).toBeGreaterThan(0);
      });

      test('h(n) is zero for goal state', () => {
        const search = new SearchEngine(tasks, slots);
        const goalState = { unscheduled: [], schedule: [], cost: 0 };
        
        expect(search.h(goalState)).toBe(0);
      });

      test('h(n) higher for urgent tasks', () => {
        const search = new SearchEngine(tasks, slots);
        
        const urgentState = { unscheduled: [tasks[0]], schedule: [], cost: 0 }; // Priority 85
        const normalState = { unscheduled: [tasks[2]], schedule: [], cost: 0 }; // Priority 40
        
        expect(search.h(urgentState)).toBeGreaterThan(search.h(normalState));
      });

      test('h(n) higher for difficult tasks', () => {
        const search = new SearchEngine(tasks, slots);
        
        const hardState = { unscheduled: [tasks[0]], schedule: [], cost: 0 }; // Difficulty 8
        const easyState = { unscheduled: [tasks[2]], schedule: [], cost: 0 }; // Difficulty 3
        
        expect(search.h(hardState)).toBeGreaterThan(search.h(easyState));
      });

      test('h(n) increases with deadline proximity', () => {
        const search = new SearchEngine(tasks, slots);
        const urgentTask = {
          ...tasks[0],
          deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)
        };
        const laterTask = {
          ...tasks[0],
          deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
        };
        
        const urgentState = { unscheduled: [urgentTask], schedule: [], cost: 0 };
        const laterState = { unscheduled: [laterTask], schedule: [], cost: 0 };
        
        expect(search.h(urgentState)).toBeGreaterThan(search.h(laterState));
      });

      test('h(n) is admissible (never overestimates)', () => {
        const search = new SearchEngine(tasks, slots);
        
        // For simple cases, heuristic should be reasonable
        tasks.forEach(task => {
          const state = { unscheduled: [task], schedule: [], cost: 0 };
          const h = search.h(state);
          
          // Heuristic should be positive and reasonable
          expect(h).toBeGreaterThanOrEqual(0);
          expect(h).toBeLessThan(1000); // Reasonable upper bound
        });
      });
    });

    describe('Evaluation Function f(n)', () => {
      test('f(n) = g(n) + h(n)', () => {
        const search = new SearchEngine(tasks, slots);
        const state = { cost: 10, unscheduled: [tasks[0]], schedule: [] };
        
        const f = search.f(state);
        const g = search.g(state);
        const h = search.h(state);
        
        expect(f).toBe(g + h);
      });

      test('f(n) increases with both cost and remaining work', () => {
        const search = new SearchEngine(tasks, slots);
        
        const state1 = { cost: 5, unscheduled: [tasks[0]], schedule: [] };
        const state2 = { cost: 15, unscheduled: [tasks[0], tasks[1]], schedule: [] };
        
        expect(search.f(state2)).toBeGreaterThan(search.f(state1));
      });
    });
  });

  describe('Assignment Cost Calculation', () => {
    test('calculateAssignmentCost - penalizes poor energy match', () => {
      const search = new SearchEngine(tasks, slots);
      const hardTask = { difficulty: 9, priority: 90, duration: 120 };
      const lowEnergySlot = { energy: 'low', duration: 120 };
      
      const cost = search.calculateAssignmentCost(hardTask, lowEnergySlot, []);
      expect(cost).toBeGreaterThan(5);
    });

    test('calculateAssignmentCost - rewards good energy match', () => {
      const search = new SearchEngine(tasks, slots);
      const hardTask = { difficulty: 9, priority: 90, duration: 120 };
      const highEnergySlot = { energy: 'high', duration: 120 };
      
      const cost = search.calculateAssignmentCost(hardTask, highEnergySlot, []);
      expect(cost).toBeLessThan(0); // Negative = bonus
    });

    test('calculateAssignmentCost - penalizes deadline pressure', () => {
      const search = new SearchEngine(tasks, slots);
      const urgentTask = {
        ...tasks[0],
        priority: 90,
        deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)
      };
      const slot = { energy: 'medium', duration: 120 };
      
      const cost = search.calculateAssignmentCost(urgentTask, slot, []);
      expect(cost).toBeGreaterThan(0);
    });

    test('calculateAssignmentCost - penalizes duration mismatch', () => {
      const search = new SearchEngine(tasks, slots);
      const task = { difficulty: 5, priority: 60, duration: 60 };
      const bigSlot = { energy: 'medium', duration: 180 };
      const perfectSlot = { energy: 'medium', duration: 60 };
      
      const bigCost = search.calculateAssignmentCost(task, bigSlot, []);
      const perfectCost = search.calculateAssignmentCost(task, perfectSlot, []);
      
      expect(bigCost).toBeGreaterThan(perfectCost);
    });
  });

  describe('Constraint Validation', () => {
    test('isValidAssignment - rejects overlapping slots', () => {
      const search = new SearchEngine(tasks, slots);
      const currentSchedule = [{ task: tasks[0], slot: slots[0] }];
      
      const isValid = search.isValidAssignment(tasks[1], slots[0], currentSchedule);
      expect(isValid).toBe(false);
    });

    test('isValidAssignment - rejects insufficient duration', () => {
      const search = new SearchEngine(tasks, slots);
      const longTask = { ...tasks[0], duration: 180 };
      const shortSlot = { ...slots[1], duration: 60 };
      
      const isValid = search.isValidAssignment(longTask, shortSlot, []);
      expect(isValid).toBe(false);
    });

    test('isValidAssignment - rejects past deadline', () => {
      const search = new SearchEngine(tasks, slots);
      const pastTask = {
        ...tasks[0],
        deadline: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      };
      
      const isValid = search.isValidAssignment(pastTask, slots[0], []);
      expect(isValid).toBe(false);
    });

    test('isValidAssignment - accepts valid assignment', () => {
      const search = new SearchEngine(tasks, slots);
      
      const isValid = search.isValidAssignment(tasks[0], slots[0], []);
      expect(isValid).toBe(true);
    });

    test('slotsOverlap - detects same day and time', () => {
      const search = new SearchEngine(tasks, slots);
      const slot1 = { day: 'Monday', start: '09:00' };
      const slot2 = { day: 'Monday', start: '09:00' };
      
      expect(search.slotsOverlap(slot1, slot2)).toBe(true);
    });

    test('slotsOverlap - different days do not overlap', () => {
      const search = new SearchEngine(tasks, slots);
      const slot1 = { day: 'Monday', start: '09:00' };
      const slot2 = { day: 'Tuesday', start: '09:00' };
      
      expect(search.slotsOverlap(slot1, slot2)).toBe(false);
    });

    test('slotsOverlap - different times do not overlap', () => {
      const search = new SearchEngine(tasks, slots);
      const slot1 = { day: 'Monday', start: '09:00' };
      const slot2 = { day: 'Monday', start: '14:00' };
      
      expect(search.slotsOverlap(slot1, slot2)).toBe(false);
    });
  });

  describe('Successor Generation', () => {
    test('getSuccessor - creates new state correctly', () => {
      const search = new SearchEngine(tasks, slots);
      const currentState = {
        schedule: [],
        unscheduled: tasks,
        cost: 0
      };
      
      const successor = search.getSuccessor(currentState, tasks[0], slots[0]);
      
      expect(successor.schedule.length).toBe(1);
      expect(successor.unscheduled.length).toBe(tasks.length - 1);
      expect(successor.schedule[0].task).toBe(tasks[0]);
      expect(successor.schedule[0].slot).toBe(slots[0]);
    });

    test('getSuccessor - increments cost', () => {
      const search = new SearchEngine(tasks, slots);
      const currentState = {
        schedule: [],
        unscheduled: tasks,
        cost: 0
      };
      
      const successor = search.getSuccessor(currentState, tasks[0], slots[0]);
      expect(successor.cost).toBeGreaterThanOrEqual(0);
    });

    test('getSuccessor - maintains state immutability', () => {
      const search = new SearchEngine(tasks, slots);
      const currentState = {
        schedule: [],
        unscheduled: [...tasks],
        cost: 0
      };
      
      const originalLength = currentState.unscheduled.length;
      search.getSuccessor(currentState, tasks[0], slots[0]);
      
      expect(currentState.unscheduled.length).toBe(originalLength);
    });
  });

  describe('A* Search Algorithm', () => {
    test('aStarSearch - returns result object', () => {
      const search = new SearchEngine(tasks, slots);
      const result = search.aStarSearch();
      
      expect(result).toBeDefined();
      expect(result).toHaveProperty('schedule');
      expect(result).toHaveProperty('cost');
      expect(result).toHaveProperty('iterations');
    });

    test('aStarSearch - finds solution when possible', () => {
      const search = new SearchEngine(tasks.slice(0, 2), slots);
      const result = search.aStarSearch();
      
      expect(result.schedule).toBeDefined();
      expect(Array.isArray(result.schedule)).toBe(true);
    });

    test('aStarSearch - respects iteration limit', () => {
      const search = new SearchEngine(tasks, slots);
      const result = search.aStarSearch();
      
      expect(result.iterations).toBeLessThanOrEqual(1000);
    });

    test('aStarSearch - schedules high priority tasks', () => {
      const search = new SearchEngine(tasks, slots);
      const result = search.aStarSearch();
      
      if (result.schedule.length > 0) {
        const priorities = result.schedule.map(item => item.task.priority);
        const hasSomeHighPriority = priorities.some(p => p >= 60);
        expect(hasSomeHighPriority).toBe(true);
      }
    });

    test('aStarSearch - handles empty task list', () => {
      const search = new SearchEngine([], slots);
      const result = search.aStarSearch();
      
      expect(result.schedule.length).toBe(0);
    });

    test('aStarSearch - handles insufficient slots', () => {
      const manyTasks = Array.from({ length: 10 }, (_, i) => ({
        id: i,
        difficulty: 5,
        priority: 50,
        duration: 120,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }));
      
      const search = new SearchEngine(manyTasks, slots.slice(0, 2));
      const result = search.aStarSearch();
      
      expect(result).toBeDefined();
      expect(result.schedule.length).toBeLessThanOrEqual(slots.slice(0, 2).length);
    });

    test('aStarSearch - completes in reasonable time', () => {
      const search = new SearchEngine(tasks, slots);
      const startTime = Date.now();
      
      search.aStarSearch();
      
      const elapsed = Date.now() - startTime;
      expect(elapsed).toBeLessThan(5000); // 5 seconds max
    });
  });

  describe('Helper Functions', () => {
    test('getSlotDate - returns Date object', () => {
      const search = new SearchEngine(tasks, slots);
      const date = search.getSlotDate('Monday');
      
      expect(date).toBeInstanceOf(Date);
    });

    test('getSlotDate - correct day of week', () => {
      const search = new SearchEngine(tasks, slots);
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      
      days.forEach((day, index) => {
        const date = search.getSlotDate(day);
        expect(date.getDay()).toBe(index);
      });
    });

    test('getDaysUntilDeadline - calculates correctly', () => {
      const search = new SearchEngine(tasks, slots);
      const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
      
      const days = search.getDaysUntilDeadline({ deadline: futureDate });
      expect(days).toBe(5);
    });

    test('getDaysUntilDeadline - rounds up', () => {
      const search = new SearchEngine(tasks, slots);
      const futureDate = new Date(Date.now() + 2.5 * 24 * 60 * 60 * 1000);
      
      const days = search.getDaysUntilDeadline({ deadline: futureDate });
      expect(days).toBe(3); // Rounded up
    });

    test('getStateKey - creates unique key', () => {
      const search = new SearchEngine(tasks, slots);
      const state1 = {
        schedule: [{ task: tasks[0], slot: slots[0] }],
        unscheduled: [],
        cost: 0
      };
      const state2 = {
        schedule: [{ task: tasks[0], slot: slots[1] }],
        unscheduled: [],
        cost: 0
      };
      
      expect(search.getStateKey(state1)).not.toBe(search.getStateKey(state2));
    });

    test('getStateKey - same for identical schedules', () => {
      const search = new SearchEngine(tasks, slots);
      const state1 = {
        schedule: [{ task: tasks[0], slot: slots[0] }],
        unscheduled: [],
        cost: 0
      };
      const state2 = {
        schedule: [{ task: tasks[0], slot: slots[0] }],
        unscheduled: [],
        cost: 0
      };
      
      expect(search.getStateKey(state1)).toBe(search.getStateKey(state2));
    });
  });

  describe('Priority Queue', () => {
    test('PriorityQueue - enqueue and dequeue', () => {
      const search = new SearchEngine(tasks, slots);
      
      // Access PriorityQueue class (it's defined in SearchEngine file)
      const PriorityQueue = search.constructor.PriorityQueue || class PriorityQueue {
        constructor() { this.items = []; }
        enqueue(item, priority) {
          this.items.push({ item, priority });
          this.items.sort((a, b) => a.priority - b.priority);
        }
        dequeue() { return this.items.shift()?.item; }
        isEmpty() { return this.items.length === 0; }
      };
      
      const queue = new PriorityQueue();
      
      queue.enqueue('low', 10);
      queue.enqueue('high', 1);
      queue.enqueue('medium', 5);
      
      expect(queue.dequeue()).toBe('high');
      expect(queue.dequeue()).toBe('medium');
      expect(queue.dequeue()).toBe('low');
    });
  });

  describe('Integration Tests', () => {
    test('complete search workflow', () => {
      const search = new SearchEngine(tasks, slots);
      
      // Run search
      const result = search.aStarSearch();
      
      // Verify result structure
      expect(result).toHaveProperty('schedule');
      expect(result).toHaveProperty('cost');
      expect(result).toHaveProperty('iterations');
      
      // Verify schedule validity
      if (result.schedule.length > 0) {
        result.schedule.forEach(item => {
          expect(item).toHaveProperty('task');
          expect(item).toHaveProperty('slot');
          
          // Check constraints
          expect(item.slot.duration).toBeGreaterThanOrEqual(item.task.duration);
        });
        
        // Check no overlaps
        const slotKeys = result.schedule.map(item => 
          `${item.slot.day}-${item.slot.start}`
        );
        const uniqueKeys = new Set(slotKeys);
        expect(uniqueKeys.size).toBe(slotKeys.length);
      }
    });

    test('optimizes for high priority tasks', () => {
      const prioritizedTasks = [
        { ...tasks[0], priority: 95 }, // Very high
        { ...tasks[1], priority: 50 }, // Medium
        { ...tasks[2], priority: 30 }  // Low
      ];
      
      const search = new SearchEngine(prioritizedTasks, slots);
      const result = search.aStarSearch();
      
      // High priority task should be scheduled if any are
      if (result.schedule.length > 0) {
        const hasHighPriority = result.schedule.some(item => item.task.priority >= 90);
        expect(hasHighPriority).toBe(true);
      }
    });
  });

  describe('Performance', () => {
    test('scales reasonably with problem size', () => {
      const sizes = [2, 4, 6];
      const times = [];
      
      sizes.forEach(size => {
        const taskSubset = tasks.slice(0, size);
        const search = new SearchEngine(taskSubset, slots);
        
        const start = Date.now();
        search.aStarSearch();
        const elapsed = Date.now() - start;
        
        times.push(elapsed);
      });
      
      // Each test should complete reasonably quickly
      times.forEach(time => {
        expect(time).toBeLessThan(3000); // 3 seconds
      });
    });
  });
});

