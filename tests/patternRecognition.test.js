/**
 * Unit tests for Pattern Recognition
 * Tests learning and pattern detection
 */

import PatternRecognition from '../src/ai/PatternRecognition';

describe('Pattern Recognition', () => {
  let pr;

  beforeEach(() => {
    pr = new PatternRecognition();
  });

  describe('Initialization', () => {
    test('initializes with empty history', () => {
      expect(pr.history).toEqual([]);
    });

    test('initializes with default patterns', () => {
      expect(pr.patterns).toHaveProperty('procrastination');
      expect(pr.patterns).toHaveProperty('optimalTimes');
      expect(pr.patterns).toHaveProperty('subjectAffinities');
      expect(pr.patterns).toHaveProperty('burnoutRisk');
    });
  });

  describe('History Management', () => {
    test('addToHistory - adds record', () => {
      const task = { id: 1, name: 'Test', course: 'AI', deadline: new Date(), duration: 60 };
      pr.addToHistory(task, 65, 0.8);
      
      expect(pr.history.length).toBe(1);
    });

    test('addToHistory - stores complete record', () => {
      const task = { id: 1, name: 'Test', course: 'AI', deadline: new Date(), duration: 60 };
      pr.addToHistory(task, 65, 0.85);
      
      const record = pr.history[0];
      expect(record).toHaveProperty('task');
      expect(record).toHaveProperty('actualDuration');
      expect(record).toHaveProperty('quality');
      expect(record).toHaveProperty('timestamp');
    });
  });

  describe('Procrastination Detection', () => {
    test('detectProcrastination - identifies last-minute pattern', () => {
      // Add 10 tasks, 8 completed within 2 days of deadline
      for (let i = 0; i < 8; i++) {
        const deadline = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);
        const completed = new Date();
        const task = { id: i, deadline, duration: 60 };
        pr.history.push({ task, actualDuration: 60, quality: 0.7, timestamp: completed });
      }
      
      // Add 2 tasks completed early
      for (let i = 8; i < 10; i++) {
        const deadline = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
        const completed = new Date();
        const task = { id: i, deadline, duration: 60 };
        pr.history.push({ task, actualDuration: 60, quality: 0.7, timestamp: completed });
      }
      
      pr.detectProcrastination();
      expect(pr.patterns.procrastination).toBeGreaterThan(0.5);
    });

    test('detectProcrastination - low score for early completion', () => {
      // Add 10 tasks completed well before deadline
      for (let i = 0; i < 10; i++) {
        const deadline = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
        const completed = new Date();
        const task = { id: i, deadline, duration: 60 };
        pr.history.push({ task, actualDuration: 60, quality: 0.8, timestamp: completed });
      }
      
      pr.detectProcrastination();
      expect(pr.patterns.procrastination).toBeLessThan(0.3);
    });
  });

  describe('Optimal Time Detection', () => {
    test('findOptimalTimes - identifies best performance times', () => {
      // Add tasks with varying quality by time of day
      // Morning tasks - high quality
      for (let i = 0; i < 5; i++) {
        const timestamp = new Date();
        timestamp.setHours(9);
        pr.history.push({
          task: { id: i },
          actualDuration: 60,
          quality: 0.9,
          timestamp
        });
      }
      
      // Evening tasks - lower quality
      for (let i = 5; i < 10; i++) {
        const timestamp = new Date();
        timestamp.setHours(19);
        pr.history.push({
          task: { id: i },
          actualDuration: 60,
          quality: 0.5,
          timestamp
        });
      }
      
      pr.findOptimalTimes();
      expect(pr.patterns.optimalTimes['morning']).toBeGreaterThan(
        pr.patterns.optimalTimes['evening']
      );
    });

    test('getBestTimeSlot - returns highest performing time', () => {
      pr.patterns.optimalTimes = {
        morning: 0.9,
        afternoon: 0.7,
        evening: 0.5
      };
      
      const best = pr.getBestTimeSlot();
      expect(best).toBe('morning');
    });
  });

  describe('Subject Affinity Analysis', () => {
    test('analyzeSubjectAffinities - tracks course performance', () => {
      // Add AI tasks with good performance
      for (let i = 0; i < 5; i++) {
        pr.history.push({
          task: { id: i, course: 'AI', duration: 60 },
          actualDuration: 60,
          quality: 0.85,
          timestamp: new Date()
        });
      }
      
      // Add Math tasks with lower performance
      for (let i = 5; i < 10; i++) {
        pr.history.push({
          task: { id: i, course: 'Math', duration: 60 },
          actualDuration: 90, // Underestimated
          quality: 0.6,
          timestamp: new Date()
        });
      }
      
      pr.analyzeSubjectAffinities();
      
      expect(pr.patterns.subjectAffinities['AI'].quality).toBeGreaterThan(
        pr.patterns.subjectAffinities['Math'].quality
      );
    });

    test('analyzeSubjectAffinities - calculates duration accuracy', () => {
      for (let i = 0; i < 5; i++) {
        pr.history.push({
          task: { id: i, course: 'CS', duration: 60 },
          actualDuration: 60, // Accurate
          quality: 0.8,
          timestamp: new Date()
        });
      }
      
      pr.analyzeSubjectAffinities();
      expect(pr.patterns.subjectAffinities['CS'].accuracy).toBeGreaterThan(0.9);
    });
  });

  describe('Burnout Risk Assessment', () => {
    test('assessBurnoutRisk - high hours + low quality = high risk', () => {
      const now = new Date();
      
      // Add 50+ hours in past week with poor quality
      for (let i = 0; i < 10; i++) {
        const timestamp = new Date(now - i * 24 * 60 * 60 * 1000);
        pr.history.push({
          task: { id: i },
          actualDuration: 360, // 6 hours each
          quality: 0.4,
          timestamp
        });
      }
      
      pr.assessBurnoutRisk();
      expect(pr.patterns.burnoutRisk).toBeGreaterThan(0.6);
    });

    test('assessBurnoutRisk - reasonable hours = low risk', () => {
      const now = new Date();
      
      // Add 20 hours in past week with good quality
      for (let i = 0; i < 5; i++) {
        const timestamp = new Date(now - i * 24 * 60 * 60 * 1000);
        pr.history.push({
          task: { id: i },
          actualDuration: 240, // 4 hours each
          quality: 0.8,
          timestamp
        });
      }
      
      pr.assessBurnoutRisk();
      expect(pr.patterns.burnoutRisk).toBeLessThan(0.4);
    });
  });

  describe('Recommendations', () => {
    test('getRecommendations - returns array', () => {
      const recommendations = pr.getRecommendations();
      expect(Array.isArray(recommendations)).toBe(true);
    });

    test('getRecommendations - warns about procrastination', () => {
      pr.patterns.procrastination = 0.7;
      const recommendations = pr.getRecommendations();
      
      const hasProcrastinationWarning = recommendations.some(r => 
        r.message.toLowerCase().includes('procrastination')
      );
      expect(hasProcrastinationWarning).toBe(true);
    });

    test('getRecommendations - alerts about burnout', () => {
      pr.patterns.burnoutRisk = 0.8;
      const recommendations = pr.getRecommendations();
      
      const hasBurnoutAlert = recommendations.some(r => 
        r.message.toLowerCase().includes('burnout')
      );
      expect(hasBurnoutAlert).toBe(true);
    });

    test('getRecommendations - suggests best study times', () => {
      pr.patterns.optimalTimes = { morning: 0.9, evening: 0.5 };
      const recommendations = pr.getRecommendations();
      
      const hasTimeRecommendation = recommendations.some(r => 
        r.message.toLowerCase().includes('morning')
      );
      expect(hasTimeRecommendation).toBe(true);
    });

    test('getRecommendations - includes confidence scores', () => {
      pr.patterns.procrastination = 0.7;
      const recommendations = pr.getRecommendations();
      
      if (recommendations.length > 0) {
        recommendations.forEach(rec => {
          expect(rec).toHaveProperty('confidence');
          expect(rec.confidence).toBeGreaterThan(0);
        });
      }
    });
  });

  describe('Duration Prediction', () => {
    test('predictDuration - returns estimate for unknown course', () => {
      const task = { course: 'Unknown', duration: 60 };
      const predicted = pr.predictDuration(task);
      
      expect(predicted).toBe(60); // Returns original estimate
    });

    test('predictDuration - adjusts based on historical accuracy', () => {
      // Set up pattern: Math tasks take 1.5x longer than estimated
      pr.patterns.subjectAffinities = {
        Math: { quality: 0.7, accuracy: 0.67 } // 33% underestimation
      };
      
      const task = { course: 'Math', duration: 60 };
      const predicted = pr.predictDuration(task);
      
      expect(predicted).toBeGreaterThan(60);
    });

    test('predictDuration - handles accurate estimates', () => {
      pr.patterns.subjectAffinities = {
        CS: { quality: 0.8, accuracy: 0.95 }
      };
      
      const task = { course: 'CS', duration: 60 };
      const predicted = pr.predictDuration(task);
      
      expect(predicted).toBeCloseTo(60, -1);
    });
  });

  describe('Helper Functions', () => {
    test('getTimeSlot - classifies hours correctly', () => {
      expect(pr.getTimeSlot(9)).toBe('morning');
      expect(pr.getTimeSlot(14)).toBe('afternoon');
      expect(pr.getTimeSlot(19)).toBe('evening');
      expect(pr.getTimeSlot(23)).toBe('night');
    });

    test('getDaysUntilDeadline - calculates correctly', () => {
      const deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
      const start = new Date();
      
      const days = pr.getDaysUntilDeadline(deadline, start);
      expect(days).toBe(5);
    });

    test('average - calculates mean', () => {
      const avg = pr.average([10, 20, 30, 40]);
      expect(avg).toBe(25);
    });

    test('average - handles empty array', () => {
      const avg = pr.average([]);
      expect(avg).toBe(0);
    });

    test('calculateAccuracy - perfect accuracy returns 1.0', () => {
      const estimated = [60, 90, 120];
      const actual = [60, 90, 120];
      
      const accuracy = pr.calculateAccuracy(estimated, actual);
      expect(accuracy).toBe(1.0);
    });

    test('calculateAccuracy - poor accuracy returns low value', () => {
      const estimated = [60, 60, 60];
      const actual = [120, 120, 120]; // 100% underestimation
      
      const accuracy = pr.calculateAccuracy(estimated, actual);
      expect(accuracy).toBeLessThan(0.3);
    });
  });

  describe('Integration', () => {
    test('complete pattern recognition workflow', () => {
      // Add diverse task history
      for (let i = 0; i < 15; i++) {
        const hour = i < 5 ? 9 : 19; // Morning vs evening
        const timestamp = new Date();
        timestamp.setHours(hour);
        timestamp.setDate(timestamp.getDate() - Math.floor(i / 3));
        
        const course = i % 2 === 0 ? 'AI' : 'Math';
        const quality = hour === 9 ? 0.85 : 0.6;
        const deadline = new Date(timestamp);
        deadline.setDate(deadline.getDate() + (i < 10 ? 2 : 10));
        
        pr.history.push({
          task: { 
            id: i, 
            course, 
            deadline, 
            duration: 60 
          },
          actualDuration: 60,
          quality,
          timestamp
        });
      }
      
      // Analyze patterns
      pr.analyzePatterns();
      
      // Verify patterns detected
      expect(pr.patterns.procrastination).toBeGreaterThan(0);
      expect(Object.keys(pr.patterns.optimalTimes).length).toBeGreaterThan(0);
      expect(Object.keys(pr.patterns.subjectAffinities).length).toBeGreaterThan(0);
      expect(pr.patterns.burnoutRisk).toBeGreaterThanOrEqual(0);
      
      // Get recommendations
      const recommendations = pr.getRecommendations();
      expect(recommendations.length).toBeGreaterThan(0);
    });
  });
});


