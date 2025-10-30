/**
 * Constraint Satisfaction Problem Solver
 * Implements backtracking with forward checking
 */

class CSPSolver {
  constructor(tasks, availableSlots) {
    this.tasks = tasks;
    this.availableSlots = availableSlots;
    this.solutions = [];
  }

  /**
   * Main solve method using greedy approach
   * @returns {Array} Schedule array with task-slot assignments
   */
  solve() {
    // Sort tasks by priority (highest first)
    const sortedTasks = [...this.tasks].sort((a, b) => b.priority - a.priority);
    
    const schedule = [];
    const usedSlots = new Set();

    for (const task of sortedTasks) {
      const bestSlot = this.findBestSlot(task, usedSlots);
      
      if (bestSlot) {
        schedule.push({
          task: task,
          slot: bestSlot,
          suitability: this.calculateSuitability(task, bestSlot)
        });
        usedSlots.add(this.getSlotKey(bestSlot));
      }
    }

    return schedule;
  }

  /**
   * Find best available slot for a task
   */
  findBestSlot(task, usedSlots) {
    let bestSlot = null;
    let bestScore = -1;

    for (const slot of this.availableSlots) {
      const slotKey = this.getSlotKey(slot);
      
      if (usedSlots.has(slotKey)) continue;
      if (slot.duration < task.duration) continue;
      if (!this.satisfiesDeadline(task, slot)) continue;

      const score = this.calculateSlotScore(task, slot);
      
      if (score > bestScore) {
        bestScore = score;
        bestSlot = slot;
      }
    }

    return bestSlot;
  }

  /**
   * Calculate score for task-slot pairing
   */
  calculateSlotScore(task, slot) {
    let score = 0;

    // Hard task in high energy slot
    if (task.difficulty >= 7 && slot.energy === 'high') {
      score += 40;
    }

    // Easy task in low energy slot
    if (task.difficulty <= 4 && slot.energy === 'low') {
      score += 30;
    }

    // Medium task in medium energy slot
    if (task.difficulty >= 4 && task.difficulty <= 7 && slot.energy === 'medium') {
      score += 35;
    }

    // High priority tasks get earlier slots
    if (task.priority >= 80) {
      score += 20;
    }

    // Duration fit bonus
    if (Math.abs(slot.duration - task.duration) <= 30) {
      score += 10;
    }

    return score;
  }

  /**
   * Check if slot satisfies deadline constraint
   */
  satisfiesDeadline(task, slot) {
    const slotDate = this.getSlotDate(slot.day);
    return slotDate <= task.deadline;
  }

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
  }

  /**
   * Get unique key for slot
   */
  getSlotKey(slot) {
    return `${slot.day}-${slot.start}`;
  }

  /**
   * Calculate suitability score
   */
  calculateSuitability(task, slot) {
    let score = 50; // Base score

    // Energy level matching
    if (task.difficulty >= 7 && slot.energy === 'high') score += 30;
    else if (task.difficulty <= 4 && slot.energy === 'low') score += 20;
    else if (task.difficulty >= 4 && task.difficulty <= 7 && slot.energy === 'medium') score += 25;

    // Priority urgency
    if (task.priority >= 80) score += 20;
    else if (task.priority >= 60) score += 10;

    return Math.min(100, score);
  }

  /**
   * Backtracking solver (more advanced - optional)
   */
  solveBacktracking() {
    const assignment = {};
    return this.backtrack(assignment, [...this.tasks]);
  }

  backtrack(assignment, unassignedTasks) {
    if (unassignedTasks.length === 0) {
      return assignment; // Solution found
    }

    // Select unassigned variable (task) - use MRV heuristic
    const task = this.selectUnassignedTask(unassignedTasks, assignment);
    const remainingTasks = unassignedTasks.filter(t => t.id !== task.id);

    // Try each value (time slot)
    for (const slot of this.orderDomainValues(task)) {
      if (this.isConsistent(task, slot, assignment)) {
        assignment[task.id] = slot;

        const result = this.backtrack(assignment, remainingTasks);
        if (result !== null) {
          return result;
        }

        delete assignment[task.id]; // Backtrack
      }
    }

    return null; // No solution
  }

  selectUnassignedTask(tasks, assignment) {
    // MRV: Choose task with fewest legal values
    return tasks.reduce((minTask, task) => {
      const legalValues = this.getLegalValues(task, assignment);
      const minLegal = this.getLegalValues(minTask, assignment);
      return legalValues.length < minLegal.length ? task : minTask;
    });
  }

  orderDomainValues(task) {
    // LCV: Return slots in order of least constraining
    return [...this.availableSlots].sort((a, b) => {
      return this.countConstraints(a) - this.countConstraints(b);
    });
  }

  getLegalValues(task, assignment) {
    return this.availableSlots.filter(slot => 
      this.isConsistent(task, slot, assignment)
    );
  }

  isConsistent(task, slot, assignment) {
    // Check no overlap with assigned slots
    for (const  assignedSlot of Object.values(assignment)) {
      if (this.getSlotKey(slot) === this.getSlotKey(assignedSlot)) {
        return false;
      }
    }

    // Check deadline constraint
    if (!this.satisfiesDeadline(task, slot)) {
      return false;
    }

    // Check duration constraint
    if (slot.duration < task.duration) {
      return false;
    }

    return true;
  }

  countConstraints(slot) {
    // Count how many tasks could potentially use this slot
    return this.tasks.filter(task => 
      slot.duration >= task.duration && 
      this.satisfiesDeadline(task, slot)
    ).length;
  }
}

export default CSPSolver;