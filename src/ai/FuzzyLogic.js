/**
 * Fuzzy Logic Engine for Priority and Duration Calculation
 * Implements Mamdani-style fuzzy inference system
 */

class FuzzyLogic {
  constructor() {
    this.initializeMembershipFunctions();
  }

  initializeMembershipFunctions() {
    // Membership functions are defined in the methods below
  }

  /**
   * Trapezoidal membership function
   * @param {number} x - Input value
   * @param {number} a - Left foot
   * @param {number} b - Left shoulder
   * @param {number} c - Right shoulder
   * @param {number} d - Right foot
   * @returns {number} Membership degree [0,1]
   */
  trapezoid(x, a, b, c, d) {
    if (x <= a || x >= d) return 0;
    if (x >= b && x <= c) return 1;
    if (x < b) return (x - a) / (b - a);
    return (d - x) / (d - c);
  }

  /**
   * Triangular membership function
   * @param {number} x - Input value
   * @param {number} a - Left foot
   * @param {number} b - Peak
   * @param {number} c - Right foot
   * @returns {number} Membership degree [0,1]
   */
  triangle(x, a, b, c) {
    if (x <= a || x >= c) return 0;
    if (x === b) return 1;
    if (x < b) return (x - a) / (b - a);
    return (c - x) / (c - b);
  }

  /**
   * Fuzzify difficulty value (0-10 scale)
   * Linguistic terms: Easy, Medium, Hard
   */
  fuzzifyDifficulty(value) {
    return {
      easy: Math.max(0, Math.min(1, (4 - value) / 2)),
      medium: this.triangle(value, 3, 5, 7),
      hard: Math.max(0, Math.min(1, (value - 6) / 2))
    };
  }

  /**
   * Fuzzify understanding level (0-100% scale)
   * Linguistic terms: Poor, Fair, Good, Excellent
   */
  fuzzifyUnderstanding(value) {
    return {
      poor: this.trapezoid(value, 0, 0, 30, 50),
      fair: this.triangle(value, 30, 50, 70),
      good: this.triangle(value, 50, 70, 90),
      excellent: this.trapezoid(value, 70, 90, 100, 100)
    };
  }

  /**
   * Fuzzify deadline (days until due)
   * Linguistic terms: Immediate, Near, Moderate, Far
   */
  fuzzifyDeadline(value) {
    return {
      immediate: this.trapezoid(value, 0, 0, 1, 2),
      near: this.triangle(value, 1, 3, 7),
      moderate: this.triangle(value, 5, 10, 15),
      far: this.trapezoid(value, 12, 20, 30, 30)
    };
  }

  /**
   * Apply fuzzy rules and calculate priority score
   * @param {number} difficulty - Task difficulty (0-10)
   * @param {number} understanding - Student understanding (0-100%)
   * @param {number} daysUntilDeadline - Days until task deadline
   * @returns {number} Priority score (0-100)
   */
  calculatePriority(difficulty, understanding, daysUntilDeadline) {
    const diffFuzzy = this.fuzzifyDifficulty(difficulty);
    const underFuzzy = this.fuzzifyUnderstanding(understanding);
    const deadFuzzy = this.fuzzifyDeadline(daysUntilDeadline);

    let priority = 0;
    let totalWeight = 0;

    // Rule 1: Immediate deadline + Poor understanding = Critical (95)
    const r1 = Math.min(deadFuzzy.immediate, underFuzzy.poor);
    priority += r1 * 95;
    totalWeight += r1;

    // Rule 2: Near deadline + Hard difficulty = High (80)
    const r2 = Math.min(deadFuzzy.near, diffFuzzy.hard);
    priority += r2 * 80;
    totalWeight += r2;

    // Rule 3: Near deadline + Easy difficulty = Medium (50)
    const r3 = Math.min(deadFuzzy.near, diffFuzzy.easy);
    priority += r3 * 50;
    totalWeight += r3;

    // Rule 4: Moderate deadline + Good understanding = Medium (45)
    const r4 = Math.min(deadFuzzy.moderate, underFuzzy.good);
    priority += r4 * 45;
    totalWeight += r4;

    // Rule 5: Far deadline + Medium difficulty = Low (25)
    const r5 = Math.min(deadFuzzy.far, diffFuzzy.medium);
    priority += r5 * 25;
    totalWeight += r5;

    // Rule 6: Near deadline + Poor understanding + Hard = Critical (98)
    const r6 = Math.min(deadFuzzy.near, underFuzzy.poor, diffFuzzy.hard);
    priority += r6 * 98;
    totalWeight += r6;

    // Rule 7: Moderate deadline + Fair understanding = High (70)
    const r7 = Math.min(deadFuzzy.moderate, underFuzzy.fair);
    priority += r7 * 70;
    totalWeight += r7;

    // Rule 8: Far deadline + Excellent understanding = Low (20)
    const r8 = Math.min(deadFuzzy.far, underFuzzy.excellent);
    priority += r8 * 20;
    totalWeight += r8;

    // Defuzzification using weighted average
    return totalWeight > 0 ? priority / totalWeight : 50;
  }

  /**
   * Calculate recommended study duration
   * @param {number} difficulty - Task difficulty (0-10)
   * @param {number} understanding - Student understanding (0-100%)
   * @returns {number} Duration in minutes
   */
  calculateDuration(difficulty, understanding) {
    const diffFuzzy = this.fuzzifyDifficulty(difficulty);
    const underFuzzy = this.fuzzifyUnderstanding(understanding);

    let duration = 0;
    let totalWeight = 0;

    // Easy + Good = Short (45 min)
    const r1 = Math.min(diffFuzzy.easy, underFuzzy.good);
    duration += r1 * 45;
    totalWeight += r1;

    // Medium + Fair = Medium (90 min)
    const r2 = Math.min(diffFuzzy.medium, underFuzzy.fair);
    duration += r2 * 90;
    totalWeight += r2;

    // Hard + Poor = Extended (180 min)
    const r3 = Math.min(diffFuzzy.hard, underFuzzy.poor);
    duration += r3 * 180;
    totalWeight += r3;

    // Hard + Good = Medium (90 min)
    const r4 = Math.min(diffFuzzy.hard, underFuzzy.good);
    duration += r4 * 90;
    totalWeight += r4;

    // Easy + Poor = Medium (75 min)
    const r5 = Math.min(diffFuzzy.easy, underFuzzy.poor);
    duration += r5 * 75;
    totalWeight += r5;

    return totalWeight > 0 ? Math.round(duration / totalWeight) : 60;
  }

  /**
   * Calculate time slot suitability
   * @param {number} difficulty - Task difficulty
   * @param {string} energyLevel - Slot energy level (low/medium/high)
   * @returns {number} Suitability score (0-100)
   */
  calculateSuitability(difficulty, energyLevel) {
    const diffFuzzy = this.fuzzifyDifficulty(difficulty);
    
    let suitability = 0;
    let totalWeight = 0;

    if (energyLevel === 'high') {
      // Hard task + High energy = Excellent (90)
      const r1 = diffFuzzy.hard;
      suitability += r1 * 90;
      totalWeight += r1;

      // Medium task + High energy = Good (70)
      const r2 = diffFuzzy.medium;
      suitability += r2 * 70;
      totalWeight += r2;

      // Easy task + High energy = Fair (50) - save energy
      const r3 = diffFuzzy.easy;
      suitability += r3 * 50;
      totalWeight += r3;
    } else if (energyLevel === 'medium') {
      // Medium task + Medium energy = Good (80)
      const r1 = diffFuzzy.medium;
      suitability += r1 * 80;
      totalWeight += r1;

      // Hard task + Medium energy = Fair (60)
      const r2 = diffFuzzy.hard;
      suitability += r2 * 60;
      totalWeight += r2;

      // Easy task + Medium energy = Good (75)
      const r3 = diffFuzzy.easy;
      suitability += r3 * 75;
      totalWeight += r3;
    } else { // low energy
      // Easy task + Low energy = Good (85)
      const r1 = diffFuzzy.easy;
      suitability += r1 * 85;
      totalWeight += r1;

      // Medium task + Low energy = Fair (50)
      const r2 = diffFuzzy.medium;
      suitability += r2 * 50;
      totalWeight += r2;

      // Hard task + Low energy = Poor (20)
      const r3 = diffFuzzy.hard;
      suitability += r3 * 20;
      totalWeight += r3;
    }

    return totalWeight > 0 ? Math.round(suitability / totalWeight) : 50;
  }
}

export default FuzzyLogic;
