/**
 * Validation functions for form inputs
 */

export const validators = {
  /**
   * Validate task name
   */
  validateTaskName(name) {
    if (!name || name.trim().length === 0) {
      return { valid: false, error: 'Task name is required' };
    }
    if (name.length > 100) {
      return { valid: false, error: 'Task name must be less than 100 characters' };
    }
    return { valid: true };
  },

  /**
   * Validate course name
   */
  validateCourse(course) {
    if (!course || course.trim().length === 0) {
      return { valid: false, error: 'Course name is required' };
    }
    if (course.length > 100) {
      return { valid: false, error: 'Course name must be less than 100 characters' };
    }
    return { valid: true };
  },

  /**
   * Validate difficulty
   */
  validateDifficulty(difficulty) {
    const num = parseFloat(difficulty);
    if (isNaN(num)) {
      return { valid: false, error: 'Difficulty must be a number' };
    }
    if (num < 0 || num > 10) {
      return { valid: false, error: 'Difficulty must be between 0 and 10' };
    }
    return { valid: true };
  },

  /**
   * Validate understanding percentage
   */
  validateUnderstanding(understanding) {
    const num = parseInt(understanding);
    if (isNaN(num)) {
      return { valid: false, error: 'Understanding must be a number' };
    }
    if (num < 0 || num > 100) {
      return { valid: false, error: 'Understanding must be between 0 and 100' };
    }
    return { valid: true };
  },

  /**
   * Validate days until deadline
   */
  validateDeadline(days) {
    const num = parseInt(days);
    if (isNaN(num)) {
      return { valid: false, error: 'Days must be a number' };
    }
    if (num < 1) {
      return { valid: false, error: 'Deadline must be at least 1 day in the future' };
    }
    if (num > 365) {
      return { valid: false, error: 'Deadline cannot be more than 1 year away' };
    }
    return { valid: true };
  },

  /**
   * Validate entire task form
   */
  validateTaskForm(formData) {
    const errors = {};

    const nameCheck = this.validateTaskName(formData.name);
    if (!nameCheck.valid) errors.name = nameCheck.error;

    const courseCheck = this.validateCourse(formData.course);
    if (!courseCheck.valid) errors.course = courseCheck.error;

    const diffCheck = this.validateDifficulty(formData.difficulty);
    if (!diffCheck.valid) errors.difficulty = diffCheck.error;

    const underCheck = this.validateUnderstanding(formData.understanding);
    if (!underCheck.valid) errors.understanding = underCheck.error;

    const deadlineCheck = this.validateDeadline(formData.daysUntilDeadline);
    if (!deadlineCheck.valid) errors.daysUntilDeadline = deadlineCheck.error;

    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }
};
