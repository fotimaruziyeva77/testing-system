# Teacher-Student Testing System

A complete web-based testing system built with HTML, CSS, and Vanilla JavaScript. This is a Single Page Application (SPA) that allows teachers to manage students, subjects, and tests, while students can take tests and view their results.

## Features

### Teacher Functions
- ✅ Add students with auto-generated unique passwords
- ✅ Create and delete subjects
- ✅ Create tests with multiple questions (each with 4 options and 1 correct answer)
- ✅ View all test results
- ✅ Warning system for students scoring below 60%

### Student Functions
- ✅ Login with name/email and password
- ✅ Select subject and view available tests
- ✅ Take tests
- ✅ View personal results

## How to Use

### Getting Started
1. Open `index.html` in a web browser
2. No server required - works directly from the file system

### Default Teacher Login
- **Email/Username:** `admin`
- **Password:** `admin123`

### Teacher Workflow
1. Login as Teacher
2. **Add Students:** Click "Add New Student" and fill in name and email. A unique password will be automatically generated.
3. **Create Subjects:** Go to Subjects tab, enter subject name, and click "Add Subject"
4. **Create Tests:** 
   - Go to Tests tab
   - Select a subject
   - Click "Create New Test"
   - Enter test name
   - Add questions (each with 4 options)
   - Mark the correct answer for each question
   - Click "Create Test"
5. **View Results:** Go to Results tab to see all student results. Results below 60% are highlighted with a warning badge.

### Student Workflow
1. Login as Student using the credentials provided by the teacher
2. **Take Tests:**
   - Select a subject (or view all)
   - Click "Take Test" on any available test
   - Answer all questions
   - Submit the test
3. **View Results:** Go to "My Results" tab to see your test scores

## Data Storage

All data is stored in the browser's localStorage:
- `students` - Student accounts
- `subjects` - Subject list
- `tests` - All tests with questions
- `results` - Test results

**Note:** Data persists in the browser until localStorage is cleared.

## Technical Details

- **Pure HTML/CSS/JavaScript** - No frameworks or libraries
- **SPA Architecture** - No page reloads, smooth navigation
- **Responsive Design** - Works on desktop and mobile devices
- **Clean Code** - Well-commented and organized

## Browser Compatibility

Works on all modern browsers:
- Chrome
- Firefox
- Edge
- Safari

## File Structure

```
testing-system/
├── index.html    # Main HTML file
├── style.css     # All styling
├── app.js        # All JavaScript logic
└── README.md     # This file
```

