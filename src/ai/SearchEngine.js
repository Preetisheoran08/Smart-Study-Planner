/**
 * A* Search Algorithm for Schedule Optimization
 * State space search implementation
 */

class SearchEngine {
  constructor(tasks, availableSlots) {
    this.tasks = tasks;
    this.availableSlots = availableSlots;
  }

  /**
   * A* Search Algorithm
   * @returns {Object} Optimal schedule
   */
  aStarSearch() {
    const initialState = {
      schedule: [],
      unscheduled: [...this.tasks],
      cost: 0
    };

    const frontier = new PriorityQueue();
    frontier.enqueue(initialState, this.f(initialState));
    
    const explored = new Set();
    let iterations = 0;
    const maxIterations = 1000;

    while (!frontier.isEmpty() && iterations < maxIterations) {
      iterations++;
      const current = frontier.dequeue();

      // Goal test
      if (current.unscheduled.length === 0) {
        return {
          schedule: current.schedule,
          cost: current.cost,
          iterations: iterations
        };
      }

      const stateKey = this.getStateKey(current);
      if (explored.has(stateKey)) continue;
      explored.add(stateKey);

      // Expand current state
      const nextTask = current.unscheduled[0];
      
      for (const slot of this.availableSlots) {
        if (this.isValidAssignment(nextTask, slot, current.schedule)) {
          const successor = this.getSuccessor(current, nextTask, slot);
          const fValue = this.f(successor);
          frontier.enqueue(successor, fValue);
        }
      }
    }

    // No complete solution found, return best partial
    return {
      schedule: [],
      cost: Infinity,
      iterations: iterations
    };
  }

  /**
   * Evaluation function f(n) = g(n) + h(n)
   */
  f(state) {
    return this.g(state) + this.h(state);
  }

  /**
   * Actual cost g(n)
   */
  g(state) {
    return state.cost;
  }

  /**
   * Heuristic h(n) - estimated cost to goal
   */
  h(state) {
    let estimate = 0;

    for (const task of state.unscheduled) {
      // Penalty for high priority unscheduled tasks
      estimate += (task.priority / 100) * 10;

      // Penalty for tasks with close deadlines
      const daysUntil = this.getDaysUntilDeadline(task);
      estimate += Math.max(0, (7 - daysUntil) * 2);

      // Penalty for difficult tasks
      estimate += task.difficulty * 0.5;
    }

    return estimate;
  }

  /**
   * Generate successor state
   */
  getSuccessor(state, task, slot) {
    const newSchedule = [
      ...state.schedule,
      { task, slot, time: new Date() }
    ];

    const newUnscheduled = state.unscheduled.filter(t => t.id !== task.id);

    // Calculate cost of this assignment
    const assignmentCost = this.calculateAssignmentCost(task, slot, state.schedule);

    return {
      schedule: newSchedule,
      unscheduled: newUnscheduled,
      cost: state.cost + assignmentCost
    };
  }

  /**
   * Calculate cost of assigning task to slot
   */
  calculateAssignmentCost(task, slot, currentSchedule) {
    let cost = 0;

    // Cost for poor energy matching
    if (task.difficulty >= 7 && slot.energy !== 'high') {
      cost += 10;
    }
    if (task.difficulty <= 4 && slot.energy === 'high') {
      cost += 5; // Wasting high energy slot
    }

    // Cost for deadline pressure
    const daysUntil = this.getDaysUntilDeadline(task);
    if (daysUntil <= 2 && task.priority >= 80) {
      cost += 15; // Cutting it close
    }

    // Cost for duration mismatch
    const durationDiff = Math.abs(slot.duration - task.duration);
    cost += durationDiff / 30; // Penalty for wasted time

    // Bonus for good matches (negative cost)
    if (task.difficulty >= 7 && slot.energy === 'high') {
      cost -= 5;
    }

    return cost;
  }

  /**
   * Check if assignment is valid (satisfies hard constraints)
   */
  isValidAssignment(task, slot, currentSchedule) {
    // Check no overlap
    for (const item of currentSchedule) {
      if (this.slotsOverlap(slot, item.slot)) {
        return false;
      }
    }

    // Check duration
    if (slot.duration < task.duration) {
      return false;
    }

    // Check deadline
    const slotDate = this.getSlotDate(slot.day);
    if (slotDate > task.deadline) {
      return false;
    }

    return true;
  }

  /**
   * Check if two slots overlap
   */
  slotsOverlap(slot1, slot2) {
    return slot1.day === slot2.day && slot1.start === slot2.start;
  }

  /**
   * Get date for slot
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
  }

  /**
   * Get days until task deadline
   */
  getDaysUntilDeadline(task) {
    const now = new Date();
    const diffTime = task.deadline - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Get unique key for state
   */
  getStateKey(state) {
    return state.schedule.map(item => 
      `${item.task.id}-${item.slot.day}-${item.slot.start}`
    ).join('|');
  }
}

/**
 * Priority Queue implementation for A*
 */
class PriorityQueue {
  constructor() {
    this.items = [];
  }

  enqueue(item, priority) {
    this.items.push({ item, priority });
    this.items.sort((a, b) => a.priority - b.priority);
  }

  dequeue() {
    return this.items.shift()?.item;
  }

  isEmpty() {
    return this.items.length === 0;
  }
}

export default SearchEngine;