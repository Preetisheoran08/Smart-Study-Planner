class PatternRecognition {
  constructor() {
    this.history = [];
    this.patterns = {
      procrastination: 0,
      optimalTimes: {},
      subjectAffinities: {},
      burnoutRisk: 0
    };
  }

  /**
   * Add completed task to history
   */
  addToHistory(task, actualDuration, quality) {
    this.history.push({
      task,
      actualDuration,
      quality,
      timestamp: new Date()
    });

    this.analyzePatterns();
  }

  /**
   * Analyze study patterns from history
   */
  analyzePatterns() {
    if (this.history.length < 5) return; // Need minimum data

    this.detectProcrastination();
    this.findOptimalTimes();
    this.analyzeSubjectAffinities();
    this.assessBurnoutRisk();
  }

  /**
   * Detect procrastination tendency
   */
  detectProcrastination() {
    const recentTasks = this.history.slice(-10);
    let lastMinuteTasks = 0;

    recentTasks.forEach(record => {
      const daysBeforeDeadline = this.getDaysUntilDeadline(record.task.deadline, record.timestamp);
      if (daysBeforeDeadline < 2) {
        lastMinuteTasks++;
      }
    });

    this.patterns.procrastination = lastMinuteTasks / recentTasks.length;
  }

  /**
   * Find optimal study times based on quality
   */
  findOptimalTimes() {
    const timePerformance = {};

    this.history.forEach(record => {
      const hour = record.timestamp.getHours();
      const timeSlot = this.getTimeSlot(hour);

      if (!timePerformance[timeSlot]) {
        timePerformance[timeSlot] = { total: 0, count: 0 };
      }

      timePerformance[timeSlot].total += record.quality || 0;
      timePerformance[timeSlot].count++;
    });

    // Calculate average quality per time slot
    Object.keys(timePerformance).forEach(slot => {
      const data = timePerformance[slot];
      this.patterns.optimalTimes[slot] = data.total / data.count;
    });
  }

  /**
   * Analyze subject-specific patterns
   */
  analyzeSubjectAffinities() {
    const subjectData = {};

    this.history.forEach(record => {
      const course = record.task.course;

      if (!subjectData[course]) {
        subjectData[course] = {
          estimatedDuration: [],
          actualDuration: [],
          quality: []
        };
      }

      subjectData[course].estimatedDuration.push(record.task.duration);
      subjectData[course].actualDuration.push(record.actualDuration);
      subjectData[course].quality.push(record.quality || 0);
    });

    // Calculate affinity scores
    Object.keys(subjectData).forEach(course => {
      const data = subjectData[course];
      const avgQuality = this.average(data.quality);
      const durationAccuracy = this.calculateAccuracy(data.estimatedDuration, data.actualDuration);

      this.patterns.subjectAffinities[course] = {
        quality: avgQuality,
        accuracy: durationAccuracy
      };
    });
  }

  /**
   * Assess burnout risk
   */
  assessBurnoutRisk() {
    const recentWeek = this.history.filter(record => {
      const daysSince = (new Date() - record.timestamp) / (1000 * 60 * 60 * 24);
      return daysSince <= 7;
    });

    const totalHours = recentWeek.reduce((sum, record) => sum + record.actualDuration, 0) / 60;
    const avgQuality = this.average(recentWeek.map(r => r.quality || 0));

    // High hours + low quality = burnout risk
    if (totalHours > 40 && avgQuality < 0.6) {
      this.patterns.burnoutRisk = 0.8;
    } else if (totalHours > 50) {
      this.patterns.burnoutRisk = 0.6;
    } else {
      this.patterns.burnoutRisk = 0.2;
    }
  }

  /**
   * Get recommendations based on patterns
   */
  getRecommendations() {
    const recommendations = [];

    if (this.patterns.procrastination > 0.6) {
      recommendations.push({
        type: 'warning',
        message: 'Procrastination pattern detected. Try scheduling tasks earlier.',
        confidence: this.patterns.procrastination
      });
    }

    if (this.patterns.burnoutRisk > 0.6) {
      recommendations.push({
        type: 'alert',
        message: 'High burnout risk detected. Consider reducing workload and taking breaks.',
        confidence: this.patterns.burnoutRisk
      });
    }

    // Recommend best study times
    const bestTime = this.getBestTimeSlot();
    if (bestTime) {
      recommendations.push({
        type: 'info',
        message: `You perform best during ${bestTime}. Schedule difficult tasks then.`,
        confidence: 0.8
      });
    }

    return recommendations;
  }

  /**
   * Get best performing time slot
   */
  getBestTimeSlot() {
    let bestSlot = null;
    let bestScore = 0;

    Object.keys(this.patterns.optimalTimes).forEach(slot => {
      if (this.patterns.optimalTimes[slot] > bestScore) {
        bestScore = this.patterns.optimalTimes[slot];
        bestSlot = slot;
      }
    });

    return bestSlot;
  }

  /**
   * Predict actual duration for a task
   */
  predictDuration(task) {
    const courseData = this.patterns.subjectAffinities[task.course];
    
    if (!courseData) {
      return task.duration; // No data, use estimate
    }

    // Adjust based on historical accuracy
    const adjustmentFactor = courseData.accuracy || 1.0;
    return Math.round(task.duration * adjustmentFactor);
  }

  // Helper methods
  getTimeSlot(hour) {
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 18) return 'afternoon';
    if (hour >= 18 && hour < 22) return 'evening';
    return 'night';
  }

  getDaysUntilDeadline(deadline, startDate) {
    return Math.ceil((deadline - startDate) / (1000 * 60 * 60 * 24));
  }

  average(arr) {
    if (arr.length === 0) return 0;
    return arr.reduce((sum, val) => sum + val, 0) / arr.length;
  }

  calculateAccuracy(estimated, actual) {
    if (estimated.length === 0) return 1.0;
    
    const differences = estimated.map((est, idx) => 
      Math.abs(est - actual[idx]) / est
    );
    
    const avgDifference = this.average(differences);
    return 1.0 - Math.min(avgDifference, 1.0);
  }
}

export default PatternRecognition;

