// Enhanced Testing System with animations and effects

// Initialize data
let currentUser = null;
let currentTest = null;
let currentQuestionIndex = 0;
let testTimer = null;
let timeRemaining = 3600; // 60 minutes in seconds

// Mock data with more realistic content
let students = JSON.parse(localStorage.getItem('students')) || [
    { id: 1, name: 'John Smith', email: 'john@example.com', password: 'student123' },
    { id: 2, name: 'Emma Wilson', email: 'emma@example.com', password: 'student123' },
    { id: 3, name: 'Michael Brown', email: 'michael@example.com', password: 'student123' }
];

let subjects = JSON.parse(localStorage.getItem('subjects')) || [
    'Mathematics',
    'Physics', 
    'Chemistry',
    'Biology',
    'Computer Science',
    'English Literature'
];

let tests = JSON.parse(localStorage.getItem('tests')) || [
    {
        id: 1,
        name: 'Algebra Basics',
        subject: 'Mathematics',
        questions: [
            {
                id: 1,
                text: 'What is the value of x in 2x + 5 = 15?',
                options: { A: '3', B: '5', C: '7', D: '10' },
                correctAnswer: 'B'
            },
            {
                id: 2,
                text: 'Solve: 3(x + 4) = 27',
                options: { A: 'x = 3', B: 'x = 5', C: 'x = 7', D: 'x = 9' },
                correctAnswer: 'B'
            }
        ],
        duration: 30, // minutes
        createdAt: '2024-01-15'
    }
];

let results = JSON.parse(localStorage.getItem('results')) || [
    {
        id: 1,
        studentId: 1,
        studentName: 'John Smith',
        testId: 1,
        testName: 'Algebra Basics',
        score: 85,
        totalQuestions: 2,
        date: '2024-01-20',
        answers: { 1: 'B', 2: 'B' }
    }
];

// Teacher account
const TEACHER_ACCOUNT = {
    username: 'admin',
    password: 'admin123'
};

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Update counts
    updateCounts();
    
    // Initialize time display
    updateTime();
    setInterval(updateTime, 60000);
    
    // Add event listeners for password toggles
    document.querySelectorAll('.toggle-password').forEach(button => {
        button.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const icon = this.querySelector('i');
            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'fas fa-eye-slash';
            } else {
                input.type = 'password';
                icon.className = 'fas fa-eye';
            }
        });
    });
});

// Navigation functions
function showView(viewId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');
    
    // Add specific animations
    if (viewId === 'homePage') {
        document.querySelector('.container').style.animation = 'fadeInUp 0.6s ease';
    }
}

function showTeacherView(section) {
    document.querySelectorAll('.dashboard-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const sectionId = `teacher${section.charAt(0).toUpperCase() + section.slice(1)}`;
    document.getElementById(sectionId).classList.add('active');
    event.target.classList.add('active');
    
    // Update dashboard title
    const titles = {
        students: 'Students Management',
        subjects: 'Subjects',
        tests: 'Tests Management',
        results: 'Test Results'
    };
    document.getElementById('dashboardTitle').textContent = titles[section];
    
    // Load data
    switch(section) {
        case 'students':
            loadStudents();
            break;
        case 'subjects':
            loadSubjects();
            break;
        case 'tests':
            loadSubjectsForTest();
            loadTestsForSubject();
            break;
        case 'results':
            loadResults();
            break;
    }
}

function showStudentView(section) {
    document.querySelectorAll('.dashboard-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const sectionId = `student${section.charAt(0).toUpperCase() + section.slice(1)}`;
    document.getElementById(sectionId).classList.add('active');
    event.target.classList.add('active');
    
    // Update dashboard title
    const titles = {
        availableTests: 'Available Tests',
        myResults: 'My Results',
        progress: 'Learning Progress'
    };
    document.getElementById('studentDashboardTitle').textContent = titles[section];
    
    // Load data
    switch(section) {
        case 'availableTests':
            loadStudentSubjects();
            loadAvailableTests();
            break;
        case 'myResults':
            loadStudentResults();
            break;
        case 'progress':
            loadProgressChart();
            break;
    }
}

// Authentication
function handleTeacherLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('teacherEmail').value;
    const password = document.getElementById('teacherPassword').value;
    
    if (email === TEACHER_ACCOUNT.username && password === TEACHER_ACCOUNT.password) {
        currentUser = { role: 'teacher', username: email, name: 'Teacher' };
        showToast('Welcome back, Teacher!', 'success');
        showView('teacherDashboard');
        updateCounts();
    } else {
        showToast('Invalid credentials! Use admin / admin123', 'error');
    }
}

function handleStudentLogin(event) {
    event.preventDefault();
    
    const name = document.getElementById('studentLoginName').value;
    const password = document.getElementById('studentLoginPassword').value;
    
    const student = students.find(s => 
        (s.name === name || s.email === name) && s.password === password
    );
    
    if (student) {
        currentUser = { role: 'student', ...student };
        showToast(`Welcome back, ${student.name}!`, 'success');
        showView('studentDashboard');
        
        // Update student info
        document.getElementById('studentName').textContent = student.name;
        updateStudentStats();
    } else {
        showToast('Invalid credentials! Please check your name and password.', 'error');
    }
}

function handleLogout() {
    currentUser = null;
    showToast('Logged out successfully', 'success');
    showView('homePage');
}

// Student Management
function showAddStudentForm() {
    document.getElementById('studentName').value = '';
    document.getElementById('studentEmail').value = '';
    showModal('addStudentModal');
}

function handleAddStudent(event) {
    event.preventDefault();
    
    const name = document.getElementById('studentName').value;
    const email = document.getElementById('studentEmail').value;
    
    const newStudent = {
        id: Date.now(),
        name,
        email,
        password: 'student123'
    };
    
    students.push(newStudent);
    localStorage.setItem('students', JSON.stringify(students));
    
    showToast('Student added successfully!', 'success');
    loadStudents();
    updateCounts();
    closeModal('addStudentModal');
}

function loadStudents() {
    const container = document.getElementById('studentsList');
    container.innerHTML = '';
    
    if (students.length === 0) {
        container.innerHTML = `
            <div class="card">
                <div class="card-content">
                    <p>No students added yet. Add your first student!</p>
                </div>
            </div>
        `;
        return;
    }
    
    students.forEach(student => {
        const studentResults = results.filter(r => r.studentId === student.id);
        const avgScore = studentResults.length > 0 
            ? Math.round(studentResults.reduce((sum, r) => sum + r.score, 0) / studentResults.length)
            : 'N/A';
        
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-header">
                <div class="card-title">${student.name}</div>
                <div class="card-badge">ID: ${student.id}</div>
            </div>
            <div class="card-content">
                <p><i class="fas fa-envelope"></i> ${student.email}</p>
                <p><i class="fas fa-key"></i> Password: ${student.password}</p>
                <p><i class="fas fa-chart-line"></i> Average Score: ${avgScore}%</p>
                <p><i class="fas fa-book"></i> Tests Taken: ${studentResults.length}</p>
            </div>
            <div class="card-footer">
                <button class="btn btn-secondary btn-sm">Edit</button>
                <button class="btn btn-danger btn-sm">Remove</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Subject Management
function addSubject() {
    const subjectInput = document.getElementById('newSubjectName');
    const subjectName = subjectInput.value.trim();
    
    if (subjectName && !subjects.includes(subjectName)) {
        subjects.push(subjectName);
        localStorage.setItem('subjects', JSON.stringify(subjects));
        
        showToast(`Subject "${subjectName}" added successfully`, 'success');
        loadSubjects();
        loadSubjectsForTest();
        subjectInput.value = '';
    } else if (subjects.includes(subjectName)) {
        showToast('Subject already exists', 'error');
    }
}

function loadSubjects() {
    const container = document.getElementById('subjectsList');
    container.innerHTML = '';
    
    subjects.forEach(subject => {
        const subjectTests = tests.filter(t => t.subject === subject);
        
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-header">
                <div class="card-title">
                    <i class="fas fa-book"></i> ${subject}
                </div>
                <div class="card-badge">${subjectTests.length} tests</div>
            </div>
            <div class="card-content">
                <p>Contains ${subjectTests.length} tests with total of 
                   ${subjectTests.reduce((sum, test) => sum + test.questions.length, 0)} questions</p>
            </div>
            <div class="card-footer">
                <button class="btn btn-secondary btn-sm" onclick="editSubject('${subject}')">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteSubject('${subject}')">Delete</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Test Management
function loadSubjectsForTest() {
    const select = document.getElementById('testSubjectSelect');
    select.innerHTML = '<option value="">All Subjects</option>';
    
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject;
        option.textContent = subject;
        select.appendChild(option);
    });
}

function showCreateTestForm() {
    const subject = document.getElementById('testSubjectSelect').value;
    if (!subject) {
        showToast('Please select a subject first', 'error');
        return;
    }
    
    document.getElementById('testName').value = '';
    document.getElementById('questionsContainer').innerHTML = '';
    addQuestion();
    showModal('createTestModal');
}

function addQuestion() {
    const container = document.getElementById('questionsContainer');
    const questionIndex = container.children.length;
    
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-item card';
    questionDiv.innerHTML = `
        <div class="card-header">
            <div class="card-title">Question ${questionIndex + 1}</div>
            <button type="button" class="btn btn-danger btn-sm" onclick="this.closest('.question-item').remove()">
                <i class="fas fa-trash"></i>
            </button>
        </div>
        <div class="card-content">
            <div class="input-group">
                <label>Question Text</label>
                <input type="text" class="question-text" placeholder="Enter your question here..." required>
            </div>
            <div class="options-grid">
                <div class="input-group">
                    <label>Option A</label>
                    <input type="text" class="option-a" placeholder="Option A" required>
                </div>
                <div class="input-group">
                    <label>Option B</label>
                    <input type="text" class="option-b" placeholder="Option B" required>
                </div>
                <div class="input-group">
                    <label>Option C</label>
                    <input type="text" class="option-c" placeholder="Option C" required>
                </div>
                <div class="input-group">
                    <label>Option D</label>
                    <input type="text" class="option-d" placeholder="Option D" required>
                </div>
            </div>
            <div class="input-group">
                <label>Correct Answer</label>
                <select class="correct-answer" required>
                    <option value="">Select correct option</option>
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                </select>
            </div>
        </div>
    `;
    
    container.appendChild(questionDiv);
}

function handleCreateTest(event) {
    event.preventDefault();
    
    const subject = document.getElementById('testSubjectSelect').value;
    const testName = document.getElementById('testName').value;
    
    const questions = [];
    const questionElements = document.querySelectorAll('.question-item');
    
    questionElements.forEach((element, index) => {
        const question = {
            id: index + 1,
            text: element.querySelector('.question-text').value,
            options: {
                A: element.querySelector('.option-a').value,
                B: element.querySelector('.option-b').value,
                C: element.querySelector('.option-c').value,
                D: element.querySelector('.option-d').value
            },
            correctAnswer: element.querySelector('.correct-answer').value
        };
        questions.push(question);
    });
    
    const newTest = {
        id: Date.now(),
        name: testName,
        subject: subject,
        questions: questions,
        duration: 60, // Default 60 minutes
        createdAt: new Date().toISOString().split('T')[0]
    };
    
    tests.push(newTest);
    localStorage.setItem('tests', JSON.stringify(tests));
    
    showToast(`Test "${testName}" created successfully!`, 'success');
    loadTestsForSubject();
    updateCounts();
    closeModal('createTestModal');
}

function loadTestsForSubject() {
    const subject = document.getElementById('testSubjectSelect').value;
    const container = document.getElementById('testsList');
    
    const filteredTests = subject ? tests.filter(t => t.subject === subject) : tests;
    
    container.innerHTML = '';
    
    if (filteredTests.length === 0) {
        container.innerHTML = `
            <div class="card">
                <div class="card-content">
                    <p>No tests found. Create your first test!</p>
                </div>
            </div>
        `;
        return;
    }
    
    filteredTests.forEach(test => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-header">
                <div class="card-title">
                    <i class="fas fa-file-alt"></i> ${test.name}
                </div>
                <div class="card-badge">${test.subject}</div>
            </div>
            <div class="card-content">
                <p><i class="fas fa-question-circle"></i> ${test.questions.length} Questions</p>
                <p><i class="fas fa-clock"></i> ${test.duration} Minutes</p>
                <p><i class="fas fa-calendar"></i> Created: ${test.createdAt}</p>
            </div>
            <div class="card-footer">
                <button class="btn btn-primary btn-sm" onclick="editTest(${test.id})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteTest(${test.id})">Delete</button>
                <button class="btn btn-secondary btn-sm" onclick="viewTestResults(${test.id})">Results</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Results Management
function loadResults() {
    const container = document.getElementById('resultsTableBody');
    container.innerHTML = '';
    
    if (results.length === 0) {
        container.innerHTML = `
            <div class="table-row">
                <div colspan="5" style="text-align: center; padding: 40px; color: #666;">
                    <i class="fas fa-chart-bar" style="font-size: 3rem; margin-bottom: 20px; display: block;"></i>
                    <p>No test results yet. Students will appear here after taking tests.</p>
                </div>
            </div>
        `;
        return;
    }
    
    results.forEach(result => {
        const statusClass = result.score >= 70 ? 'status-pass' : result.score >= 50 ? 'status-average' : 'status-fail';
        const statusText = result.score >= 70 ? 'Pass' : result.score >= 50 ? 'Average' : 'Fail';
        
        const row = document.createElement('div');
        row.className = 'table-row';
        row.innerHTML = `
            <div>${result.studentName}</div>
            <div>${result.testName}</div>
            <div><strong>${result.score}%</strong></div>
            <div>${result.date}</div>
            <div><span class="status ${statusClass}">${statusText}</span></div>
        `;
        container.appendChild(row);
    });
}

// Student Functions
function loadStudentSubjects() {
    const select = document.getElementById('studentSubjectSelect');
    select.innerHTML = '<option value="">All Subjects</option>';
    
    const studentSubjects = [...new Set(tests.map(t => t.subject))];
    studentSubjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject;
        option.textContent = subject;
        select.appendChild(option);
    });
}

function loadAvailableTests() {
    const subject = document.getElementById('studentSubjectSelect').value;
    const container = document.getElementById('availableTestsList');
    
    const filteredTests = subject ? tests.filter(t => t.subject === subject) : tests;
    const studentTestsTaken = results.filter(r => r.studentId === currentUser?.id).map(r => r.testId);
    
    container.innerHTML = '';
    
    if (filteredTests.length === 0) {
        container.innerHTML = `
            <div class="card">
                <div class="card-content">
                    <p>No tests available at the moment. Check back later!</p>
                </div>
            </div>
        `;
        return;
    }
    
    filteredTests.forEach(test => {
        const isTaken = studentTestsTaken.includes(test.id);
        
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-header">
                <div class="card-title">
                    <i class="fas fa-file-alt"></i> ${test.name}
                </div>
                <div class="card-badge">${test.subject}</div>
            </div>
            <div class="card-content">
                <p><i class="fas fa-question-circle"></i> ${test.questions.length} Questions</p>
                <p><i class="fas fa-clock"></i> ${test.duration} Minutes</p>
                <p><i class="fas fa-chart-line"></i> Difficulty: Medium</p>
            </div>
            <div class="card-footer">
                ${isTaken ? 
                    `<button class="btn btn-secondary btn-sm" disabled>Already Taken</button>
                     <button class="btn btn-primary btn-sm" onclick="reviewTest(${test.id})">Review</button>` :
                    `<button class="btn btn-primary btn-sm" onclick="startTest(${test.id})">Start Test</button>`
                }
            </div>
        `;
        container.appendChild(card);
    });
}

function startTest(testId) {
    const test = tests.find(t => t.id === testId);
    if (!test) return;
    
    currentTest = {
        ...test,
        studentAnswers: {},
        startTime: new Date()
    };
    
    currentQuestionIndex = 0;
    timeRemaining = test.duration * 60;
    
    showTestQuestion();
    startTimer();
    showModal('takeTestModal');
}

function showTestQuestion() {
    const question = currentTest.questions[currentQuestionIndex];
    const container = document.getElementById('testQuestionsContainer');
    const totalQuestions = currentTest.questions.length;
    
    container.innerHTML = `
        <div class="question-container">
            <div class="question-text">${currentQuestionIndex + 1}. ${question.text}</div>
            <div class="options-grid">
                ${Object.entries(question.options).map(([letter, text]) => `
                    <button type="button" class="option-btn ${currentTest.studentAnswers[question.id] === letter ? 'selected' : ''}"
                            onclick="selectAnswer('${letter}')">
                        <div class="option-letter">${letter}</div>
                        <div class="option-text">${text}</div>
                    </button>
                `).join('')}
            </div>
        </div>
    `;
    
    // Update progress
    document.getElementById('currentQuestion').textContent = currentQuestionIndex + 1;
    document.getElementById('totalQuestions').textContent = totalQuestions;
    document.getElementById('testProgress').style.width = `${((currentQuestionIndex + 1) / totalQuestions) * 100}%`;
    document.getElementById('testTitle').textContent = currentTest.name;
}

function selectAnswer(answer) {
    const question = currentTest.questions[currentQuestionIndex];
    currentTest.studentAnswers[question.id] = answer;
    
    // Update UI
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    event.target.classList.add('selected');
}

function nextQuestion() {
    if (currentQuestionIndex < currentTest.questions.length - 1) {
        currentQuestionIndex++;
        showTestQuestion();
    }
}

function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        showTestQuestion();
    }
}

function startTimer() {
    if (testTimer) clearInterval(testTimer);
    
    testTimer = setInterval(() => {
        timeRemaining--;
        
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;
        document.getElementById('timer').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        if (timeRemaining <= 0) {
            clearInterval(testTimer);
            handleSubmitTest();
        }
    }, 1000);
}

function handleSubmitTest(event) {
    if (event) event.preventDefault();
    
    clearInterval(testTimer);
    
    // Calculate score
    let correctAnswers = 0;
    currentTest.questions.forEach(question => {
        if (currentTest.studentAnswers[question.id] === question.correctAnswer) {
            correctAnswers++;
        }
    });
    
    const score = Math.round((correctAnswers / currentTest.questions.length) * 100);
    
    // Save result
    const result = {
        id: Date.now(),
        studentId: currentUser.id,
        studentName: currentUser.name,
        testId: currentTest.id,
        testName: currentTest.name,
        score: score,
        totalQuestions: currentTest.questions.length,
        date: new Date().toISOString().split('T')[0],
        answers: { ...currentTest.studentAnswers }
    };
    
    results.push(result);
    localStorage.setItem('results', JSON.stringify(results));
    
    // Show result
    closeModal('takeTestModal');
    showToast(`Test completed! Your score: ${score}%`, 'success');
    
    // Update student stats
    updateStudentStats();
}

function loadStudentResults() {
    if (!currentUser) return;
    
    const studentResults = results.filter(r => r.studentId === currentUser.id);
    const container = document.getElementById('myResultsList');
    
    if (studentResults.length === 0) {
        container.innerHTML = `
            <div class="card">
                <div class="card-content">
                    <p>You haven't taken any tests yet. Start with an available test!</p>
                </div>
            </div>
        `;
        return;
    }
    
    // Update stats
    const testsTaken = studentResults.length;
    const highScore = Math.max(...studentResults.map(r => r.score));
    const avgScore = Math.round(studentResults.reduce((sum, r) => sum + r.score, 0) / testsTaken);
    
    document.getElementById('testsTaken').textContent = testsTaken;
    document.getElementById('highScore').textContent = highScore + '%';
    document.getElementById('avgResult').textContent = avgScore + '%';
    
    // Create results table
    let tableHTML = `
        <div class="table-container">
            <div class="table-header">
                <div>Test Name</div>
                <div>Subject</div>
                <div>Score</div>
                <div>Date</div>
                <div>Status</div>
            </div>
    `;
    
    studentResults.forEach(result => {
        const test = tests.find(t => t.id === result.testId);
        const statusClass = result.score >= 70 ? 'status-pass' : result.score >= 50 ? 'status-average' : 'status-fail';
        const statusText = result.score >= 70 ? 'Pass' : result.score >= 50 ? 'Average' : 'Fail';
        
        tableHTML += `
            <div class="table-row">
                <div>${result.testName}</div>
                <div>${test?.subject || 'N/A'}</div>
                <div><strong>${result.score}%</strong></div>
                <div>${result.date}</div>
                <div><span class="status ${statusClass}">${statusText}</span></div>
            </div>
        `;
    });
    
    tableHTML += '</div>';
    container.innerHTML = tableHTML;
}

function loadProgressChart() {
    if (!currentUser) return;
    
    const studentResults = results.filter(r => r.studentId === currentUser.id);
    const ctx = document.getElementById('progressChart').getContext('2d');
    
    const labels = studentResults.map(r => r.testName);
    const scores = studentResults.map(r => r.score);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Test Scores',
                data: scores,
                borderColor: '#4361ee',
                backgroundColor: 'rgba(67, 97, 238, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Helper functions
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.body.style.overflow = 'auto';
    
    if (modalId === 'takeTestModal') {
        clearInterval(testTimer);
    }
}

function showToast(message, type) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <div>${message}</div>
    `;
    
    container.appendChild(toast);
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function updateCounts() {
    document.getElementById('studentCount').textContent = students.length;
    document.getElementById('testCount').textContent = tests.length;
    document.getElementById('availableTestsCount').textContent = tests.length;
}

function updateStudentStats() {
    if (!currentUser || currentUser.role !== 'student') return;
    
    const studentResults = results.filter(r => r.studentId === currentUser.id);
    if (studentResults.length === 0) return;
    
    const avgScore = Math.round(studentResults.reduce((sum, r) => sum + r.score, 0) / studentResults.length);
    document.getElementById('avgScore').textContent = avgScore + '%';
    
    // Update score circle
    const scoreCircle = document.querySelector('.score-circle');
    scoreCircle.style.background = `conic-gradient(var(--success) ${avgScore}%, #eee 0)`;
}

function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    document.getElementById('currentTime').textContent = timeString;
}

// Add some CSS for status badges
const style = document.createElement('style');
style.textContent = `
    .status {
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
    }
    
    .status-pass {
        background: rgba(76, 201, 240, 0.2);
        color: #4cc9f0;
    }
    
    .status-average {
        background: rgba(248, 150, 30, 0.2);
        color: #f8961e;
    }
    
    .status-fail {
        background: rgba(247, 37, 133, 0.2);
        color: #f72585;
    }
    
    .btn-sm {
        padding: 8px 16px;
        font-size: 0.9rem;
    }
`;
document.head.appendChild(style);