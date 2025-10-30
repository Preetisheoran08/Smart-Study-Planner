# Smart Study Planner - User Guide

## Getting Started

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/smart-study-planner.git
cd smart-study-planner
```

2. Install dependencies:
```bash
npm install
```

3. Start the application:
```bash
npm start
```

4. Open browser to `http://localhost:3000`

## Using the Application

### Adding a Task

1. Click "Add Task" button
2. Fill in task details:
   - **Task Name**: e.g., "AI Assignment 1"
   - **Course**: e.g., "Artificial Intelligence"
   - **Difficulty** (0-10): How challenging is this task?
   - **Understanding** (0-100%): Your current grasp of the topic
   - **Days Until Deadline**: When is it due?
   - **Type**: Study, Assignment, Project, Exam Prep, or Quiz Prep

3. Click "Add Task"

### Generating a Schedule

1. Add all your tasks
2. Click "Generate Schedule"
3. The AI will:
   - Calculate priority using fuzzy logic
   - Determine optimal duration
   - Match tasks to time slots using CSP
   - Consider your energy levels
   - Respect all constraints

### Understanding Priority Scores

- **80-100** (Critical): Do immediately!
- **60-79** (High): High priority, schedule soon
- **40-59** (Medium): Important but manageable
- **0-39** (Low): Can be scheduled flexibly

### Interpreting the Schedule

Each scheduled item shows:
- **Day and Time**: When to study
- **Duration**: How long to allocate
- **Energy Level**: Expected energy (High/Medium/Low)
- **Suitability**: How well the slot matches the task (0-100%)

## Tips for Best Results

1. **Be Honest with Difficulty**: Rate tasks based on YOUR perception
2. **Update Understanding**: As you learn, adjust understanding levels
3. **Check Energy Patterns**: The system assumes "Early Bird" pattern by default
4. **Review Recommendations**: AI suggestions are guidance, not rules
5. **Adjust as Needed**: You can always manually modify the schedule

## AI Features Explained

### Fuzzy Logic
- Handles uncertainty in difficulty and understanding
- Smooth priority transitions (no sudden jumps)
