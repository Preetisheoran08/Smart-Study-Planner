/**
 * Unit tests for Knowledge Base
 * Tests semantic networks, frames, and production rules
 */

import KnowledgeBase from '../src/ai/KnowledgeBase';

describe('Knowledge Base', () => {
  let kb;

  beforeEach(() => {
    kb = new KnowledgeBase();
  });

  describe('Initialization', () => {
    test('initializes with sample data', () => {
      expect(kb.courses.size).toBeGreaterThan(0);
      expect(kb.studyTechniques.size).toBeGreaterThan(0);
    });

    test('has AI course in knowledge base', () => {
      const aiCourse = kb.courses.get('AI');
      expect(aiCourse).toBeDefined();
      expect(aiCourse.name).toBe('Artificial Intelligence');
    });

    test('has study techniques', () => {
      expect(kb.studyTechniques.has('spaced-repetition')).toBe(true);
      expect(kb.studyTechniques.has('practice-problems')).toBe(true);
    });
  });

  describe('Study Technique Recommendations', () => {
    test('recommendTechnique - returns array', () => {
      const techniques = kb.recommendTechnique('exam', 7);
      expect(Array.isArray(techniques)).toBe(true);
    });

    test('recommendTechnique - exam prep gets spaced repetition', () => {
      const techniques = kb.recommendTechnique('exam', 7);
      const hasSpacedRep = techniques.some(t => t.id === 'spaced-repetition');
      expect(hasSpacedRep).toBe(true);
    });

    test('recommendTechnique - assignment gets practice problems', () => {
      const techniques = kb.recommendTechnique('assignment', 7);
      const hasPractice = techniques.some(t => t.id === 'practice-problems');
      expect(hasPractice).toBe(true);
    });

    test('recommendTechnique - quiz prep gets active recall', () => {
      const techniques = kb.recommendTechnique('quiz', 5);
      const hasActiveRecall = techniques.some(t => t.id === 'active-recall');
      expect(hasActiveRecall).toBe(true);
    });

    test('recommendTechnique - filters out undefined techniques', () => {
      const techniques = kb.recommendTechnique('unknown', 5);
      const allDefined = techniques.every(t => t !== undefined && t !== null);
      expect(allDefined).toBe(true);
    });
  });

  describe('Course Management', () => {
    test('addCourse - adds new course', () => {
      const newCourse = {
        id: 'ML',
        name: 'Machine Learning',
        difficulty: 9,
        credits: 4,
        topics: ['Neural Networks', 'Deep Learning'],
        prerequisites: ['AI']
      };
      
      kb.addCourse(newCourse);
      expect(kb.courses.has('ML')).toBe(true);
      expect(kb.courses.get('ML').name).toBe('Machine Learning');
    });

    test('getCourseDifficulty - returns difficulty', () => {
      const difficulty = kb.getCourseDifficulty('AI');
      expect(difficulty).toBe(8);
    });

    test('getCourseDifficulty - returns default for unknown course', () => {
      const difficulty = kb.getCourseDifficulty('Unknown');
      expect(difficulty).toBe(5);
    });
  });

  describe('Prerequisite Checking', () => {
    test('hasPrerequisites - returns true when met', () => {
      const hasPre = kb.hasPrerequisites('AI', ['DataStructures', 'Probability']);
      expect(hasPre).toBe(true);
    });

    test('hasPrerequisites - returns false when not met', () => {
      const hasPre = kb.hasPrerequisites('AI', ['DataStructures']);
      expect(hasPre).toBe(false);
    });

    test('hasPrerequisites - returns true for no prerequisites', () => {
      const hasPre = kb.hasPrerequisites('DB', []);
      expect(hasPre).toBe(true);
    });

    test('hasPrerequisites - handles unknown course', () => {
      const hasPre = kb.hasPrerequisites('Unknown', []);
      expect(hasPre).toBe(true);
    });
  });

  describe('Production Rules', () => {
    test('applyRules - returns recommendations array', () => {
      const task = { difficulty: 8, type: 'exam', understanding: 40, daysUntilDeadline: 3 };
      const context = { hasHighEnergySlots: true };
      
      const recommendations = kb.applyRules(task, context);
      expect(Array.isArray(recommendations)).toBe(true);
    });

    test('applyRules - recommends morning for hard tasks', () => {
      const task = { difficulty: 8, type: 'study', understanding: 60, daysUntilDeadline: 5 };
      const context = { hasHighEnergySlots: true };
      
      const recommendations = kb.applyRules(task, context);
      const hasMorningRec = recommendations.some(r => 
        r.action.includes('morning') || r.action.includes('9-11am')
      );
      expect(hasMorningRec).toBe(true);
    });

    test('applyRules - increases study hours for approaching exams', () => {
      const task = { difficulty: 7, type: 'exam', understanding: 60, daysUntilDeadline: 5 };
      const context = { hasHighEnergySlots: true };
      
      const recommendations = kb.applyRules(task, context);
      const hasStudyHourRec = recommendations.some(r => 
        r.rule.includes('Exam approaching') || r.action.includes('daily study')
      );
      expect(hasStudyHourRec).toBe(true);
    });

    test('applyRules - suggests prerequisite review for low understanding', () => {
      const task = { difficulty: 7, type: 'assignment', understanding: 40, daysUntilDeadline: 5 };
      const context = { hasHighEnergySlots: false };
      
      const recommendations = kb.applyRules(task, context);
      const hasPrereqRec = recommendations.some(r => 
        r.action.includes('prerequisite') || r.action.includes('Review')
      );
      expect(hasPrereqRec).toBe(true);
    });

    test('applyRules - includes confidence scores', () => {
      const task = { difficulty: 8, type: 'exam', understanding: 40, daysUntilDeadline: 3 };
      const context = { hasHighEnergySlots: true };
      
      const recommendations = kb.applyRules(task, context);
      
      if (recommendations.length > 0) {
        recommendations.forEach(rec => {
          expect(rec).toHaveProperty('confidence');
          expect(rec.confidence).toBeGreaterThan(0);
          expect(rec.confidence).toBeLessThanOrEqual(1);
        });
      }
    });
  });

  describe('Relationship Inference', () => {
    test('addRelationship - adds new relationship', () => {
      kb.addRelationship('AI', 'ML', 'prerequisite');
      
      const relationships = kb.inferRelationships('AI');
      const hasMl = relationships.some(r => r.concept === 'ML');
      expect(hasMl).toBe(true);
    });

    test('inferRelationships - returns related concepts', () => {
      kb.addRelationship('Programming', 'AI', 'requires');
      kb.addRelationship('Math', 'AI', 'requires');
      
      const related = kb.inferRelationships('AI');
      expect(Array.isArray(related)).toBe(true);
    });

    test('inferRelationships - returns empty for unknown concept', () => {
      const related = kb.inferRelationships('Unknown');
      expect(related).toEqual([]);
    });
  });

  describe('Study Technique Management', () => {
    test('addStudyTechnique - adds new technique', () => {
      const technique = {
        id: 'pomodoro',
        name: 'Pomodoro Technique',
        bestFor: ['focus', 'time-management'],
        effectiveness: 0.85
      };
      
      kb.addStudyTechnique(technique);
      expect(kb.studyTechniques.has('pomodoro')).toBe(true);
    });

    test('study techniques have effectiveness scores', () => {
      const spacedRep = kb.studyTechniques.get('spaced-repetition');
      expect(spacedRep.effectiveness).toBeGreaterThan(0);
      expect(spacedRep.effectiveness).toBeLessThanOrEqual(1);
    });
  });

  describe('Integration', () => {
    test('complete knowledge base workflow', () => {
      // Add course
      const course = {
        id: 'OS',
        name: 'Operating Systems',
        difficulty: 7,
        credits: 3,
        topics: ['Processes', 'Memory', 'File Systems'],
        prerequisites: ['DataStructures']
      };
      kb.addCourse(course);
      
      // Check prerequisites
      const hasPre = kb.hasPrerequisites('OS', ['DataStructures']);
      expect(hasPre).toBe(true);
      
      // Get recommendations
      const task = { difficulty: 7, type: 'exam', understanding: 50, daysUntilDeadline: 7 };
      const context = { hasHighEnergySlots: true };
      const recommendations = kb.applyRules(task, context);
      
      expect(recommendations.length).toBeGreaterThan(0);
      
      // Get study techniques
      const techniques = kb.recommendTechnique('exam', 7);
      expect(techniques.length).toBeGreaterThan(0);
    });
  });
});
