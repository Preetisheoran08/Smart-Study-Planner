/**
 * Unit tests for Fuzzy Logic Engine
 * Tests membership functions, fuzzification, and inference
 */

import FuzzyLogic from '../src/ai/FuzzyLogic';

describe('FuzzyLogic Engine', () => {
  let fuzzy;

  beforeEach(() => {
    fuzzy = new FuzzyLogic();
  });

  describe('Membership Functions', () => {
    describe('Triangle Function', () => {
      test('returns 1.0 at peak', () => {
        const result = fuzzy.triangle(5, 3, 5, 7);
        expect(result).toBe(1.0);
      });

      test('returns 0 outside range', () => {
        expect(fuzzy.triangle(1, 3, 5, 7)).toBe(0);
        expect(fuzzy.triangle(8, 3, 5, 7)).toBe(0);
      });

      test('returns correct value on left slope', () => {
        const result = fuzzy.triangle(4, 3, 5, 7);
        expect(result).toBeCloseTo(0.5, 1);
      });

      test('returns correct value on right slope', () => {
        const result = fuzzy.triangle(6, 3, 5, 7);
        expect(result).toBeCloseTo(0.5, 1);
      });
    });

    describe('Trapezoid Function', () => {
      test('returns 1.0 in plateau', () => {
        expect(fuzzy.trapezoid(5, 2, 4, 6, 8)).toBe(1.0);
        expect(fuzzy.trapezoid(4.5, 2, 4, 6, 8)).toBe(1.0);
        expect(fuzzy.trapezoid(5.5, 2, 4, 6, 8)).toBe(1.0);
      });

      test('returns 0 outside range', () => {
        expect(fuzzy.trapezoid(1, 2, 4, 6, 8)).toBe(0);
        expect(fuzzy.trapezoid(9, 2, 4, 6, 8)).toBe(0);
      });

      test('returns correct value on slopes', () => {
        expect(fuzzy.trapezoid(3, 2, 4, 6, 8)).toBeCloseTo(0.5, 1);
        expect(fuzzy.trapezoid(7, 2, 4, 6, 8)).toBeCloseTo(0.5, 1);
      });
    });
  });

  describe('Fuzzification', () => {
    describe('Difficulty Fuzzification', () => {
      test('low difficulty classified as easy', () => {
        const result = fuzzy.fuzzifyDifficulty(2);
        expect(result.easy).toBeGreaterThan(0.5);
        expect(result.medium).toBeLessThan(0.5);
        expect(result.hard).toBe(0);
      });

      test('medium difficulty classified correctly', () => {
        const result = fuzzy.fuzzifyDifficulty(5);
        expect(result.easy).toBe(0);
        expect(result.medium).toBe(1.0);
        expect(result.hard).toBe(0);
      });

      test('high difficulty classified as hard', () => {
        const result = fuzzy.fuzzifyDifficulty(8);
        expect(result.easy).toBe(0);
        expect(result.medium).toBeLessThan(0.5);
        expect(result.hard).toBeGreaterThan(0.5);
      });

      test('boundary value 5 is pure medium', () => {
        const result = fuzzy.fuzzifyDifficulty(5);
        expect(result.medium).toBe(1.0);
      });

      test('value 4 has both easy and medium membership', () => {
        const result = fuzzy.fuzzifyDifficulty(4);
        expect(result.easy).toBeGreaterThan(0);
        expect(result.medium).toBeGreaterThan(0);
        expect(result.hard).toBe(0);
      });
    });

    describe('Understanding Fuzzification', () => {
      test('low understanding classified as poor', () => {
        const result = fuzzy.fuzzifyUnderstanding(30);
        expect(result.poor).toBeGreaterThan(0);
        expect(result.excellent).toBe(0);
      });

      test('medium understanding classified as fair/good', () => {
        const result = fuzzy.fuzzifyUnderstanding(60);
        expect(result.fair).toBeGreaterThan(0);
        expect(result.good).toBeGreaterThan(0);
      });

      test('high understanding classified as excellent', () => {
        const result = fuzzy.fuzzifyUnderstanding(90);
        expect(result.excellent).toBeGreaterThan(0);
        expect(result.poor).toBe(0);
      });

      test('50% understanding is peak of fair', () => {
        const result = fuzzy.fuzzifyUnderstanding(50);
        expect(result.fair).toBeGreaterThanOrEqual(0.8);
      });
    });

    describe('Deadline Fuzzification', () => {
      test('1 day deadline classified as immediate', () => {
        const result = fuzzy.fuzzifyDeadline(1);
        expect(result.immediate).toBeGreaterThan(0.5);
        expect(result.far).toBe(0);
      });

      test('3 days deadline classified as near', () => {
        const result = fuzzy.fuzzifyDeadline(3);
        expect(result.near).toBeGreaterThanOrEqual(0.8);
      });

      test('10 days deadline classified as moderate', () => {
        const result = fuzzy.fuzzifyDeadline(10);
        expect(result.moderate).toBeGreaterThanOrEqual(0.8);
      });

      test('20+ days deadline classified as far', () => {
        const result = fuzzy.fuzzifyDeadline(20);
        expect(result.far).toBeGreaterThan(0.5);
        expect(result.immediate).toBe(0);
      });
    });
  });

  describe('Priority Calculation', () => {
    test('urgent + hard + poor understanding = critical priority', () => {
      const priority = fuzzy.calculatePriority(9, 30, 1);
      expect(priority).toBeGreaterThan(85);
    });

    test('near deadline + hard difficulty = high priority', () => {
      const priority = fuzzy.calculatePriority(8, 60, 3);
      expect(priority).toBeGreaterThan(70);
      expect(priority).toBeLessThan(90);
    });

    test('near deadline + easy difficulty = medium priority', () => {
      const priority = fuzzy.calculatePriority(3, 60, 3);
      expect(priority).toBeGreaterThan(40);
      expect(priority).toBeLessThan(70);
    });

    test('far deadline + easy + excellent understanding = low priority', () => {
      const priority = fuzzy.calculatePriority(3, 90, 20);
      expect(priority).toBeLessThan(40);
    });

    test('moderate deadline + good understanding = medium priority', () => {
      const priority = fuzzy.calculatePriority(5, 75, 10);
      expect(priority).toBeGreaterThan(30);
      expect(priority).toBeLessThan(70);
    });

    test('priority always between 0 and 100', () => {
      for (let d = 0; d <= 10; d += 2) {
        for (let u = 0; u <= 100; u += 25) {
          for (let deadline = 1; deadline <= 30; deadline += 5) {
            const priority = fuzzy.calculatePriority(d, u, deadline);
            expect(priority).toBeGreaterThanOrEqual(0);
            expect(priority).toBeLessThanOrEqual(100);
          }
        }
      }
    });

    test('same inputs produce same output', () => {
      const p1 = fuzzy.calculatePriority(7, 50, 5);
      const p2 = fuzzy.calculatePriority(7, 50, 5);
      expect(p1).toBe(p2);
    });
  });

  describe('Duration Calculation', () => {
    test('easy + good understanding = short duration', () => {
      const duration = fuzzy.calculateDuration(3, 80);
      expect(duration).toBeLessThan(60);
      expect(duration).toBeGreaterThan(30);
    });

    test('hard + poor understanding = extended duration', () => {
      const duration = fuzzy.calculateDuration(9, 25);
      expect(duration).toBeGreaterThan(150);
    });

    test('medium + fair = medium duration', () => {
      const duration = fuzzy.calculateDuration(5, 50);
      expect(duration).toBeGreaterThanOrEqual(70);
      expect(duration).toBeLessThanOrEqual(110);
    });

    test('hard + good understanding = medium duration', () => {
      const duration = fuzzy.calculateDuration(8, 75);
      expect(duration).toBeGreaterThan(60);
      expect(duration).toBeLessThan(120);
    });

    test('easy + poor understanding = medium duration', () => {
      const duration = fuzzy.calculateDuration(3, 30);
      expect(duration).toBeGreaterThan(60);
      expect(duration).toBeLessThan(100);
    });

    test('duration always positive', () => {
      for (let d = 0; d <= 10; d += 2) {
        for (let u = 0; u <= 100; u += 25) {
          const duration = fuzzy.calculateDuration(d, u);
          expect(duration).toBeGreaterThan(0);
        }
      }
    });

    test('duration is integer', () => {
      const duration = fuzzy.calculateDuration(6.5, 55);
      expect(Number.isInteger(duration)).toBe(true);
    });
  });

  describe('Suitability Calculation', () => {
    test('hard task + high energy = high suitability', () => {
      const suitability = fuzzy.calculateSuitability(8, 'high');
      expect(suitability).toBeGreaterThan(75);
    });

    test('easy task + low energy = good suitability', () => {
      const suitability = fuzzy.calculateSuitability(3, 'low');
      expect(suitability).toBeGreaterThan(70);
    });

    test('hard task + low energy = poor suitability', () => {
      const suitability = fuzzy.calculateSuitability(9, 'low');
      expect(suitability).toBeLessThan(40);
    });

    test('medium task + medium energy = good suitability', () => {
      const suitability = fuzzy.calculateSuitability(5, 'medium');
      expect(suitability).toBeGreaterThan(60);
    });

    test('easy task + high energy = moderate (saves energy)', () => {
      const suitability = fuzzy.calculateSuitability(3, 'high');
      expect(suitability).toBeLessThan(70);
      expect(suitability).toBeGreaterThan(40);
    });

    test('suitability always between 0 and 100', () => {
      const energyLevels = ['low', 'medium', 'high'];
      for (let d = 0; d <= 10; d += 2) {
        for (const energy of energyLevels) {
          const suitability = fuzzy.calculateSuitability(d, energy);
          expect(suitability).toBeGreaterThanOrEqual(0);
          expect(suitability).toBeLessThanOrEqual(100);
        }
      }
    });
  });

  describe('Edge Cases', () => {
    test('handles zero difficulty', () => {
      const priority = fuzzy.calculatePriority(0, 50, 5);
      expect(priority).toBeGreaterThanOrEqual(0);
      expect(priority).toBeLessThanOrEqual(100);
    });

    test('handles maximum difficulty', () => {
      const priority = fuzzy.calculatePriority(10, 50, 5);
      expect(priority).toBeGreaterThanOrEqual(0);
      expect(priority).toBeLessThanOrEqual(100);
    });

    test('handles zero understanding', () => {
      const priority = fuzzy.calculatePriority(5, 0, 5);
      expect(priority).toBeGreaterThan(0);
    });

    test('handles 100% understanding', () => {
      const priority = fuzzy.calculatePriority(5, 100, 5);
      expect(priority).toBeGreaterThanOrEqual(0);
    });

    test('handles 1 day deadline', () => {
      const priority = fuzzy.calculatePriority(5, 50, 1);
      expect(priority).toBeGreaterThan(50);
    });

    test('handles 30 day deadline', () => {
      const priority = fuzzy.calculatePriority(5, 50, 30);
      expect(priority).toBeLessThan(50);
    });
  });
});
