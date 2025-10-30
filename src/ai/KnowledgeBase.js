/**
 * Knowledge Base using Semantic Networks and Frames
 * Stores domain knowledge about courses, topics, and relationships
 */

class KnowledgeBase {
  constructor() {
    this.courses = new Map();
    this.topics = new Map();
    this.relationships = [];
    this.studyTechniques = new Map();
    this.initializeKnowledge();
  }

  initializeKnowledge() {
    // Initialize sample courses
    this.addCourse({
      id: 'AI',
      name: 'Artificial Intelligence',
      difficulty: 8,
      credits: 4,
      topics: ['Search', 'CSP', 'Fuzzy Logic', 'ML'],
      prerequisites: ['DataStructures', 'Probability']
    });

    this.addCourse({
      id: 'DB',
      name: 'Database Systems',
      difficulty: 6,
      credits: 3,
      topics: ['SQL', 'Normalization', 'Transactions'],
      prerequisites: []
    });

    // Initialize study techniques
    this.addStudyTechnique({
      id: 'spaced-repetition',
      name: 'Spaced Repetition',
      bestFor: ['memorization', 'theory'],
      effectiveness: 0.9
    });

    this.addStudyTechnique({
      id: 'practice-problems',
      name: 'Practice Problems',
      bestFor: ['problem-solving', 'programming'],
      effectiveness: 0.95
    });

    this.addStudyTechnique({
      id: 'active-recall',
      name: 'Active Recall',
      bestFor: ['concepts', 'understanding'],
      effectiveness: 0.85
    });
  }

  addCourse(course) {
    this.courses.set(course.id, course);
  }

  addTopic(topic) {
    this.topics.set(topic.id, topic);
  }

  addRelationship(from, to, type) {
    this.relationships.push({ from, to, type });
  }

  addStudyTechnique(technique) {
    this.studyTechniques.set(technique.id, technique);
  }

  /**
   * Get recommended study technique for task
   */
  recommendTechnique(taskType) {
    const techniques = [];

    if (taskType === 'exam' || taskType === 'quiz') {
      techniques.push(this.studyTechniques.get('spaced-repetition'));
      techniques.push(this.studyTechniques.get('active-recall'));
    } else if (taskType === 'assignment' || taskType === 'project') {
      techniques.push(this.studyTechniques.get('practice-problems'));
    } else {
      techniques.push(this.studyTechniques.get('active-recall'));
    }

    return techniques.filter(t => t);
  }

  /**
   * Check prerequisite satisfaction
   */
  hasPrerequisites(courseId, completedCourses) {
    const course = this.courses.get(courseId);
    if (!course || !course.prerequisites) return true;

    return course.prerequisites.every(prereq => 
      completedCourses.includes(prereq)
    );
  }

  /**
   * Get course difficulty
   */
  getCourseDifficulty(courseId) {
    const course = this.courses.get(courseId);
    return course ? course.difficulty : 5;
  }

  /**
   * Infer relationships using semantic network
   */
  inferRelationships(concept) {
    const related = [];
    
    for (const rel of this.relationships) {
      if (rel.from === concept) {
        related.push({
          concept: rel.to,
          relationship: rel.type
        });
      }
    }

    return related;
  }

  /**
   * Production rules for scheduling
   */
  applyRules(task, context) {
    const recommendations = [];

    // Rule: If hard task and morning slot available, recommend it
    if (task.difficulty >= 7 && context.hasHighEnergySlots) {
      recommendations.push({
        rule: 'Hard task + High energy slot',
        action: 'Schedule in morning (9-11am)',
        confidence: 0.9
      });
    }

    // Rule: If exam prep and less than 7 days, increase daily hours
    if (task.type === 'exam' && task.daysUntilDeadline < 7) {
      recommendations.push({
        rule: 'Exam approaching',
        action: 'Increase daily study to 2-3 hours',
        confidence: 0.85
      });
    }

    // Rule: If understanding low, suggest prerequisite review
    if (task.understanding < 50) {
      recommendations.push({
        rule: 'Low understanding detected',
        action: 'Review prerequisite materials first',
        confidence: 0.8
      });
    }

    return recommendations;
  }
}

export default KnowledgeBase;