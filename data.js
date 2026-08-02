/**
 * School Marks Entry System Data & Rules Configuration
 */

// Class configurations: Subjects & Exam Types
const CLASS_CONFIG = {
    // Classes 1 to 5
    ...[1, 2, 3, 4, 5].reduce((acc, cls) => {
        acc[cls] = {
            name: `Class ${cls}`,
            category: 'Primary',
            subjects: [
                { id: 'telugu', name: 'Telugu', code: 'TEL' },
                { id: 'english', name: 'English', code: 'ENG' },
                { id: 'maths', name: 'Mathematics', code: 'MAT' },
                { id: 'evs', name: 'EVS', code: 'EVS' }
            ],
            examTypes: [
                { id: 'FA1', name: 'Formative Assessment 1 (FA1)', isFA: true },
                { id: 'FA2', name: 'Formative Assessment 2 (FA2)', isFA: true },
                { id: 'FA3', name: 'Formative Assessment 3 (FA3)', isFA: true },
                { id: 'FA4', name: 'Formative Assessment 4 (FA4)', isFA: true },
                { id: 'SA1', name: 'Summative Assessment 1 (SA1)', isFA: false, maxMarks: 50 },
                { id: 'SA2', name: 'Summative Assessment 2 (SA2)', isFA: false, maxMarks: 50 }
            ]
        };
        return acc;
    }, {}),

    // Classes 6 and 7
    ...[6, 7].reduce((acc, cls) => {
        acc[cls] = {
            name: `Class ${cls}`,
            category: 'Upper Primary',
            subjects: [
                { id: 'telugu', name: 'Telugu', code: 'TEL' },
                { id: 'hindi', name: 'Hindi', code: 'HIN' },
                { id: 'english', name: 'English', code: 'ENG' },
                { id: 'maths', name: 'Mathematics', code: 'MAT' },
                { id: 'science', name: 'General Science', code: 'SCI' },
                { id: 'social', name: 'Social Studies', code: 'SOC' }
            ],
            examTypes: [
                { id: 'FA1', name: 'Formative Assessment 1 (FA1)', isFA: true },
                { id: 'FA2', name: 'Formative Assessment 2 (FA2)', isFA: true },
                { id: 'FA3', name: 'Formative Assessment 3 (FA3)', isFA: true },
                { id: 'FA4', name: 'Formative Assessment 4 (FA4)', isFA: true },
                { id: 'SA1', name: 'Summative Assessment 1 (SA1)', isFA: false, maxMarks: 50 },
                { id: 'SA2', name: 'Summative Assessment 2 (SA2)', isFA: false, maxMarks: 50 }
            ]
        };
        return acc;
    }, {}),

    // Classes 8 and 9
    ...[8, 9].reduce((acc, cls) => {
        acc[cls] = {
            name: `Class ${cls}`,
            category: 'High School',
            subjects: [
                { id: 'telugu', name: 'Telugu', code: 'TEL' },
                { id: 'hindi', name: 'Hindi', code: 'HIN' },
                { id: 'english', name: 'English', code: 'ENG' },
                { id: 'maths', name: 'Mathematics', code: 'MAT' },
                { id: 'psns', name: 'Physical & Natural Science', code: 'PS & NS' },
                { id: 'social', name: 'Social Studies', code: 'SOC' }
            ],
            examTypes: [
                { id: 'FA1', name: 'Formative Assessment 1 (FA1)', isFA: true },
                { id: 'FA2', name: 'Formative Assessment 2 (FA2)', isFA: true },
                { id: 'FA3', name: 'Formative Assessment 3 (FA3)', isFA: true },
                { id: 'FA4', name: 'Formative Assessment 4 (FA4)', isFA: true },
                { id: 'SA1', name: 'Summative Assessment 1 (SA1)', isFA: false, maxMarks: 80 },
                { id: 'SA2', name: 'Summative Assessment 2 (SA2)', isFA: false, maxMarks: 80 }
            ]
        };
        return acc;
    }, {}),

    // Class 10
    10: {
        name: 'Class 10 (SSC)',
        category: 'Secondary',
        subjects: [
            { id: 'telugu', name: 'Telugu', code: 'TEL' },
            { id: 'hindi', name: 'Hindi', code: 'HIN' },
            { id: 'english', name: 'English', code: 'ENG' },
            { id: 'maths', name: 'Mathematics', code: 'MAT' },
            { id: 'psns', name: 'Physical & Natural Science', code: 'PS & NS' },
            { id: 'social', name: 'Social Studies', code: 'SOC' }
        ],
        examTypes: [
            { id: 'FA1', name: 'Formative Assessment 1 (FA1)', isFA: true },
            { id: 'FA2', name: 'Formative Assessment 2 (FA2)', isFA: true },
            { id: 'FA3', name: 'Formative Assessment 3 (FA3)', isFA: true },
            { id: 'FA4', name: 'Formative Assessment 4 (FA4)', isFA: true },
            { id: 'SA1', name: 'Summative Assessment 1 (SA1)', isFA: false, maxMarks: 100 },
            { id: 'Prefinal', name: 'Prefinal Exam', isFA: false, maxMarks: 100 }
        ]
    }
};

// FA Breakdown Constants
const FA_RULES = {
    writtenMax: 35,
    internalMax: 15,
    totalMax: 50
};

// Pass percentage rule
const PASS_PERCENTAGE = 35; // 35% minimum required

// Initial Preloaded Student Rosters
const INITIAL_STUDENTS = {
    1: [
        { rollNo: 101, name: "Aarav Sharma", gender: "M" },
        { rollNo: 102, name: "Ananya Reddy", gender: "F" },
        { rollNo: 103, name: "Bhavya Sri", gender: "F" },
        { rollNo: 104, name: "Charan Tej", gender: "M" },
        { rollNo: 105, name: "Deepika Rao", gender: "F" },
        { rollNo: 106, name: "Eshwar Kumar", gender: "M" }
    ],
    2: [
        { rollNo: 201, name: "Gautam Varma", gender: "M" },
        { rollNo: 202, name: "Harini Priya", gender: "F" },
        { rollNo: 203, name: "Ishaan Naidu", gender: "M" },
        { rollNo: 204, name: "Jyothi Krishna", gender: "F" },
        { rollNo: 205, name: "Karthik Raja", gender: "M" }
    ],
    3: [
        { rollNo: 301, name: "Lohith Sai", gender: "M" },
        { rollNo: 302, name: "Manasa Devi", gender: "F" },
        { rollNo: 303, name: "Nikhil Chowdary", gender: "M" },
        { rollNo: 304, name: "Pranathi Reddy", gender: "F" },
        { rollNo: 305, name: "Rahul Verma", gender: "M" }
    ],
    4: [
        { rollNo: 401, name: "Sai Ram", gender: "M" },
        { rollNo: 402, name: "Sravani Gupta", gender: "F" },
        { rollNo: 403, name: "Tarun Kumar", gender: "M" },
        { rollNo: 404, name: "Vaishnavi P", gender: "F" },
        { rollNo: 405, name: "Yashwanth K", gender: "M" }
    ],
    5: [
        { rollNo: 501, name: "Abhinav B", gender: "M" },
        { rollNo: 502, name: "Bindu Madhavi", gender: "F" },
        { rollNo: 503, name: "Chaitanya M", gender: "M" },
        { rollNo: 504, name: "Divya Teja", gender: "F" },
        { rollNo: 505, name: "Ganesh Reddy", gender: "M" },
        { rollNo: 506, name: "Hema Latha", gender: "F" }
    ],
    6: [
        { rollNo: 601, name: "Aditya Hegde", gender: "M" },
        { rollNo: 602, name: "Bhargavi Rao", gender: "F" },
        { rollNo: 603, name: "Dhanush Reddy", gender: "M" },
        { rollNo: 604, name: "Gayathri Devi", gender: "F" },
        { rollNo: 605, name: "Hemant Varma", gender: "M" },
        { rollNo: 606, name: "Indu Sree", gender: "F" }
    ],
    7: [
        { rollNo: 701, name: "Jagadeesh K", gender: "M" },
        { rollNo: 702, name: "Keerthi Suresh", gender: "F" },
        { rollNo: 703, name: "Lokesh N", gender: "M" },
        { rollNo: 704, name: "Meghana Roy", gender: "F" },
        { rollNo: 705, name: "Nandini R", gender: "F" },
        { rollNo: 706, name: "Omkar Joshi", gender: "M" }
    ],
    8: [
        { rollNo: 801, name: "Pawan Kalyan", gender: "M" },
        { rollNo: 802, name: "Riya Sharma", gender: "F" },
        { rollNo: 803, name: "Siddharth V", gender: "M" },
        { rollNo: 804, name: "Tanmayi S", gender: "F" },
        { rollNo: 805, name: "Uday Kumar", gender: "M" },
        { rollNo: 806, name: "Veda Prasanna", gender: "F" }
    ],
    9: [
        { rollNo: 901, name: "Aman Verma", gender: "M" },
        { rollNo: 902, name: "Bhavana V", gender: "F" },
        { rollNo: 903, name: "Chetan Reddy", gender: "M" },
        { rollNo: 904, name: "Dharani Sri", gender: "F" },
        { rollNo: 905, name: "Farhan Ahmed", gender: "M" },
        { rollNo: 906, name: "Geetha Rani", gender: "F" }
    ],
    10: [
        { rollNo: 1001, name: "Akhil Kumar", gender: "M" },
        { rollNo: 1002, name: "Bhavya Shree", gender: "F" },
        { rollNo: 1003, name: "Charan Ram", gender: "M" },
        { rollNo: 1004, name: "Deepthi M", gender: "F" },
        { rollNo: 1005, name: "Eeshwar Naidu", gender: "M" },
        { rollNo: 1006, name: "Farzana Begum", gender: "F" },
        { rollNo: 1007, name: "Gowtham Raju", gender: "M" },
        { rollNo: 1008, name: "Haritha Reddy", gender: "F" }
    ]
};

/**
 * Sample realistic initial marks generator for quick visualization
 */
function getSampleMarks(classId, examId, studentId) {
    const isFA = examId.startsWith('FA');
    const config = CLASS_CONFIG[classId];
    if (!config) return {};
    const subjects = config.subjects;
    const marksData = {};

    let seed = (classId * 107 + (studentId || 1) * 19 + (examId ? examId.charCodeAt(0) : 65)) % 97;

    subjects.forEach((sub, index) => {
        // Ensure every subject has realistic non-zero sample marks (15% to 95%)
        let basePerc = 15 + ((seed * 17 + (index + 1) * 23) % 80);
        
        if (isFA) {
            let examMark = Math.max(5, Math.min(35, Math.round((basePerc / 100) * 35)));
            let internalMark = Math.max(2, Math.min(15, Math.round((basePerc / 100) * 15)));
            marksData[sub.id] = {
                exam: examMark,
                internal: internalMark,
                total: examMark + internalMark
            };
        } else {
            const examObj = (config.examTypes || []).find(e => e.id === examId) || { maxMarks: 50 };
            let maxM = examObj.maxMarks || 50;
            let total = Math.max(5, Math.min(maxM, Math.round((basePerc / 100) * maxM)));
            marksData[sub.id] = {
                total: total
            };
        }
    });

    return marksData;
}

/**
 * Grading System Helper
 * @param {number} percentage 
 */
function calculateGrade(percentage) {
    if (percentage >= 91) return { grade: 'A1', points: 10, color: '#10b981' };
    if (percentage >= 81) return { grade: 'A2', points: 9, color: '#059669' };
    if (percentage >= 71) return { grade: 'B1', points: 8, color: '#3b82f6' };
    if (percentage >= 61) return { grade: 'B2', points: 7, color: '#2563eb' };
    if (percentage >= 51) return { grade: 'C1', points: 6, color: '#f59e0b' };
    if (percentage >= 41) return { grade: 'C2', points: 5, color: '#d97706' };
    if (percentage >= 35) return { grade: 'D', points: 4, color: '#8b5cf6' };
    return { grade: 'F', points: 0, color: '#ef4444' };
}
