/**
 * EduMark Pro - Main Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Application State ---
    let currentClassId = 1;
    let currentExamId = 'FA1';
    let searchQuery = '';
    let subjectRangeFilters = {};

    // Load or initialize Students data
    let students = loadFromStorage('edumark_students');
    if (!students || typeof students !== 'object' || !students[1] || !Array.isArray(students[1]) || students[1].length === 0) {
        students = JSON.parse(JSON.stringify(INITIAL_STUDENTS));
        saveToStorage('edumark_students', students);
    }
    
    // Load or initialize Marks data: structure { [classId]: { [examId]: { [studentRoll]: { subjectId: { exam, internal, total } } } } }
    let marks = loadFromStorage('edumark_marks') || {};

    // Initialize sample marks if empty
    initializeSampleMarks();

    // --- DOM Elements ---
    const classSelect = document.getElementById('class-select');
    const examSelect = document.getElementById('exam-select');
    const searchInput = document.getElementById('search-student');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const resetDataBtn = document.getElementById('reset-data-btn');
    const exportCsvBtn = document.getElementById('export-csv-btn');
    const openAddModalBtn = document.getElementById('open-add-student-modal');
    const closeAddModalBtn = document.getElementById('close-add-modal');
    const cancelAddBtn = document.getElementById('cancel-add-btn');
    const addStudentForm = document.getElementById('add-student-form');
    const addStudentModal = document.getElementById('add-student-modal');
    const reportModal = document.getElementById('report-modal');
    const closeReportModalBtn = document.getElementById('close-report-modal');
    const printReportBtn = document.getElementById('print-report-btn');
    const reportCardContent = document.getElementById('report-card-content');
    const marksTable = document.getElementById('marks-entry-table');
    const rangeSummaryTable = document.getElementById('range-summary-table');
    const rangeExamBadge = document.getElementById('range-exam-badge');

    const studentCountBadge = document.getElementById('student-count-badge');
    const activeClassTitle = document.getElementById('active-class-title');
    const activeExamSubtitle = document.getElementById('active-exam-subtitle');
    const ruleDetailsText = document.getElementById('rule-details-text');

    // Initialize UI
    initTheme();
    updateExamOptions();
    renderTableAndStats();

    // --- Event Listeners ---
    classSelect.addEventListener('change', (e) => {
        currentClassId = parseInt(e.target.value);
        subjectRangeFilters = {};
        updateExamOptions();
        renderTableAndStats();
    });

    examSelect.addEventListener('change', (e) => {
        currentExamId = e.target.value;
        subjectRangeFilters = {};
        renderTableAndStats();
    });

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderTableAndStats();
    });

    if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);

    if (resetDataBtn) {
        resetDataBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all marks and student rosters to default data?')) {
                localStorage.removeItem('edumark_students');
                localStorage.removeItem('edumark_marks');
                students = JSON.parse(JSON.stringify(INITIAL_STUDENTS));
                marks = {};
                initializeSampleMarks();
                renderTableAndStats();
                showToast('All marks entry data reset to defaults.', 'success');
            }
        });
    }

    if (exportCsvBtn) exportCsvBtn.addEventListener('click', exportToCSV);

    if (openAddModalBtn) {
        openAddModalBtn.addEventListener('click', () => {
            document.getElementById('new-student-name').value = '';
            addStudentModal.classList.add('active');
        });
    }

    closeAddModalBtn.addEventListener('click', () => addStudentModal.classList.remove('active'));
    cancelAddBtn.addEventListener('click', () => addStudentModal.classList.remove('active'));

    addStudentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('new-student-name').value.trim();
        const gender = document.getElementById('new-student-gender').value;

        if (!students[currentClassId]) {
            students[currentClassId] = [];
        }

        const currentRoster = students[currentClassId];
        const maxRoll = currentRoster.reduce((max, s) => Math.max(max, s.rollNo || 0), currentClassId * 100);
        const newRollNo = maxRoll + 1;

        students[currentClassId].push({ rollNo: newRollNo, name, gender });
        saveToStorage('edumark_students', students);

        ensureStudentMarks(currentClassId, currentExamId, newRollNo);

        addStudentModal.classList.remove('active');
        renderTableAndStats();
        showToast(`Student ${name} added successfully to Class ${currentClassId}!`, 'success');
    });

    closeReportModalBtn.addEventListener('click', () => reportModal.classList.remove('active'));
    printReportBtn.addEventListener('click', () => window.print());

    // --- Helper Logic & Rendering Functions ---

    function initializeSampleMarks() {
        Object.keys(CLASS_CONFIG).forEach(cId => {
            const classId = parseInt(cId);
            const classRoster = students[classId] || [];
            const config = CLASS_CONFIG[classId];
            const examTypes = config.examTypes;

            if (!marks[classId]) marks[classId] = {};

            examTypes.forEach(examObj => {
                const examId = examObj.id;
                if (!marks[classId][examId]) marks[classId][examId] = {};

                classRoster.forEach(student => {
                    const existing = marks[classId][examId][student.rollNo];
                    if (!existing || Object.keys(existing).length === 0) {
                        marks[classId][examId][student.rollNo] = getSampleMarks(classId, examId, student.rollNo);
                    } else {
                        // Ensure all subjects have non-zero marks
                        const samples = getSampleMarks(classId, examId, student.rollNo);
                        config.subjects.forEach(sub => {
                            if (!existing[sub.id] || (existing[sub.id].exam === undefined && existing[sub.id].total === undefined)) {
                                existing[sub.id] = samples[sub.id];
                            }
                        });
                    }
                });
            });
        });
        saveToStorage('edumark_marks', marks);
    }

    function ensureStudentMarks(classId, examId, rollNo) {
        if (!marks[classId]) marks[classId] = {};
        if (!marks[classId][examId]) marks[classId][examId] = {};
        if (!marks[classId][examId][rollNo] || Object.keys(marks[classId][examId][rollNo]).length === 0) {
            marks[classId][examId][rollNo] = getSampleMarks(classId, examId, rollNo);
            saveToStorage('edumark_marks', marks);
        }
    }

    function updateExamOptions() {
        if (!examSelect) return;
        const classConfig = CLASS_CONFIG[currentClassId];
        if (!classConfig || !classConfig.examTypes) return;

        const exams = classConfig.examTypes;
        examSelect.innerHTML = '';
        
        if (!exams.some(e => e.id === currentExamId)) {
            currentExamId = exams[0].id;
        }

        exams.forEach(ex => {
            const option = document.createElement('option');
            option.value = ex.id;
            option.textContent = ex.name;
            if (ex.id === currentExamId) option.selected = true;
            examSelect.appendChild(option);
        });
    }

    function renderTableAndStats() {
        const config = CLASS_CONFIG[currentClassId];
        const examObj = config.examTypes.find(e => e.id === currentExamId);
        const isFA = examObj.isFA;
        const maxSubjectMark = isFA ? FA_RULES.writtenMax : examObj.maxMarks;
        const headerRangeOpts = getRangeOptionsForMaxMarks(maxSubjectMark);

        // Preserve input focus meta before DOM re-render
        const activeEl = document.activeElement;
        let activeInputMeta = null;
        if (activeEl && activeEl.classList && activeEl.classList.contains('mark-input')) {
            activeInputMeta = {
                roll: activeEl.getAttribute('data-roll'),
                sub: activeEl.getAttribute('data-sub'),
                type: activeEl.getAttribute('data-type'),
                selectionStart: activeEl.selectionStart,
                selectionEnd: activeEl.selectionEnd
            };
        }

        const currentRoster = (students[currentClassId] || []).filter(s => {
            if (searchQuery && !s.name.toLowerCase().includes(searchQuery)) {
                return false;
            }
            const studentMarks = marks[currentClassId]?.[currentExamId]?.[s.rollNo] || {};
            for (const sub of config.subjects) {
                const selectedRange = subjectRangeFilters[sub.id];
                if (selectedRange && selectedRange !== 'all') {
                    const [min, max] = selectedRange.split('-').map(Number);
                    const subMark = studentMarks[sub.id] || {};
                    const markVal = isFA ? (subMark.exam !== undefined ? subMark.exam : 0) : (subMark.total !== undefined ? subMark.total : 0);
                    if (markVal < min || markVal > max) {
                        return false;
                    }
                }
            }
            return true;
        });

        if (activeClassTitle) activeClassTitle.textContent = `${config.name} Marks Register`;
        if (activeExamSubtitle) activeExamSubtitle.textContent = `${examObj.name} • ${config.subjects.length} Subjects`;
        if (rangeExamBadge) rangeExamBadge.textContent = `${config.name} • ${examObj.name}`;

        if (isFA) {
            ruleDetailsText.innerHTML = `Formative Assessment (<strong>${currentExamId}</strong>): Each subject total is <strong>50 Marks</strong> (Breakdown: <strong>35 Written Exam</strong> + <strong>15 Internal Assessment</strong>). <span class="nav-hint-badge"><i class="fa-solid fa-keyboard"></i> Use Enter / Arrow keys to navigate</span>`;
        } else {
            ruleDetailsText.innerHTML = `Summative Assessment (<strong>${currentExamId}</strong>): Each subject is evaluated for <strong>${examObj.maxMarks} Marks</strong> total. <span class="nav-hint-badge"><i class="fa-solid fa-keyboard"></i> Use Enter / Arrow keys to navigate</span>`;
        }

        // Render Table Headers
        let tableHeaderHTML = '';

        if (isFA) {
            tableHeaderHTML = `
                <thead>
                    <tr class="header-row-1">
                        <th rowspan="2" class="sticky-col">Student Name</th>
                        <th rowspan="2" style="text-align: center;">Gender</th>
                        ${config.subjects.map(sub => {
                            const curVal = subjectRangeFilters[sub.id] || 'all';
                            return `
                                <th colspan="3" style="text-align: center; padding-bottom: 0.4rem;">
                                    <div style="font-weight: 700;">${sub.name} (${sub.code})</div>
                                    <select class="table-subject-range-select ${curVal !== 'all' ? 'active-filter' : ''}" data-subid="${sub.id}">
                                        ${headerRangeOpts.map(opt => `<option value="${opt.val}" ${opt.val === curVal ? 'selected' : ''}>${opt.label}</option>`).join('')}
                                    </select>
                                </th>
                            `;
                        }).join('')}
                        <th rowspan="2" style="text-align: center;">Grand Total</th>
                        <th rowspan="2" style="text-align: center;">%</th>
                        <th rowspan="2" style="text-align: center;">Result</th>
                        <th rowspan="2" style="text-align: center;">Action</th>
                    </tr>
                    <tr class="header-row-2">
                        ${config.subjects.map(() => `
                            <th style="text-align: center; font-size: 0.7rem;" title="Written Exam Max 35">Ex (35)</th>
                            <th style="text-align: center; font-size: 0.7rem;" title="Internal Max 15">Int (15)</th>
                            <th style="text-align: center; font-size: 0.7rem;" title="Subject Total Max 50">Tot (50)</th>
                        `).join('')}
                    </tr>
                </thead>
            `;
        } else {
            const maxM = examObj.maxMarks;
            tableHeaderHTML = `
                <thead>
                    <tr>
                        <th class="sticky-col">Student Name</th>
                        <th style="text-align: center;">Gender</th>
                        ${config.subjects.map(sub => {
                            const curVal = subjectRangeFilters[sub.id] || 'all';
                            return `
                                <th style="text-align: center; padding-bottom: 0.4rem;">
                                    <div style="font-weight: 700;">${sub.name} <small style="font-weight: normal;">(Max ${maxM})</small></div>
                                    <select class="table-subject-range-select ${curVal !== 'all' ? 'active-filter' : ''}" data-subid="${sub.id}">
                                        ${headerRangeOpts.map(opt => `<option value="${opt.val}" ${opt.val === curVal ? 'selected' : ''}>${opt.label}</option>`).join('')}
                                    </select>
                                </th>
                            `;
                        }).join('')}
                        <th style="text-align: center;">Grand Total</th>
                        <th style="text-align: center;">%</th>
                        <th style="text-align: center;">Result</th>
                        <th style="text-align: center;">Action</th>
                    </tr>
                </thead>
            `;
        }

        // Render Table Body
        let tableBodyHTML = '<tbody>';
        const maxTotalSubMark = isFA ? FA_RULES.totalMax : examObj.maxMarks;
        const maxGrandTotal = config.subjects.length * maxTotalSubMark;

        // Stat collectors for tfoot and range analysis
        const subjectStats = {};
        config.subjects.forEach(sub => {
            subjectStats[sub.id] = { totalObtained: 0, passCount: 0, failCount: 0, markList: [] };
        });
        let grandTotalObtainedSum = 0;
        let grandTotalPassCount = 0;
        let grandTotalFailCount = 0;
        const studentPercentages = [];

        currentRoster.forEach(student => {
            ensureStudentMarks(currentClassId, currentExamId, student.rollNo);
            const studentMarks = marks[currentClassId][currentExamId][student.rollNo];

            let studentGrandTotal = 0;
            let isAllSubjectsPass = true;
            let subjectCellsHTML = '';

            config.subjects.forEach(sub => {
                const subMark = studentMarks[sub.id] || (isFA ? { exam: 0, internal: 0, total: 0 } : { total: 0 });

                if (isFA) {
                    const examVal = subMark.exam !== undefined ? subMark.exam : 0;
                    const intVal = subMark.internal !== undefined ? subMark.internal : 0;
                    const subTotal = examVal + intVal;
                    studentGrandTotal += subTotal;

                    const subPerc = (subTotal / FA_RULES.totalMax) * 100;
                    if (subPerc < PASS_PERCENTAGE) {
                        isAllSubjectsPass = false;
                        subjectStats[sub.id].failCount++;
                    } else {
                        subjectStats[sub.id].passCount++;
                    }
                    subjectStats[sub.id].totalObtained += subTotal;
                    subjectStats[sub.id].markList.push(subTotal);

                    const examInvalid = examVal > FA_RULES.writtenMax || examVal < 0;
                    const intInvalid = intVal > FA_RULES.internalMax || intVal < 0;

                    subjectCellsHTML += `
                        <td style="text-align: center;">
                            <input type="number" class="mark-input ${examInvalid ? 'invalid-mark' : ''}" 
                                min="0" max="35" value="${examVal}" 
                                data-roll="${student.rollNo}" data-sub="${sub.id}" data-type="exam"
                                title="Max 35 written exam">
                        </td>
                        <td style="text-align: center;">
                            <input type="number" class="mark-input ${intInvalid ? 'invalid-mark' : ''}" 
                                min="0" max="15" value="${intVal}" 
                                data-roll="${student.rollNo}" data-sub="${sub.id}" data-type="internal"
                                title="Max 15 internal">
                        </td>
                        <td class="sub-total-cell">${subTotal}</td>
                    `;
                } else {
                    const totalVal = subMark.total !== undefined ? subMark.total : 0;
                    studentGrandTotal += totalVal;

                    const subPerc = (totalVal / maxTotalSubMark) * 100;
                    if (subPerc < PASS_PERCENTAGE) {
                        isAllSubjectsPass = false;
                        subjectStats[sub.id].failCount++;
                    } else {
                        subjectStats[sub.id].passCount++;
                    }
                    subjectStats[sub.id].totalObtained += totalVal;
                    subjectStats[sub.id].markList.push(totalVal);

                    const totalInvalid = totalVal > maxTotalSubMark || totalVal < 0;

                    subjectCellsHTML += `
                        <td style="text-align: center;">
                            <input type="number" class="mark-input ${totalInvalid ? 'invalid-mark' : ''}" 
                                min="0" max="${maxTotalSubMark}" value="${totalVal}" 
                                data-roll="${student.rollNo}" data-sub="${sub.id}" data-type="total"
                                title="Max ${maxTotalSubMark}">
                        </td>
                    `;
                }
            });

            const overallPerc = Math.round((studentGrandTotal / maxGrandTotal) * 1000) / 10;
            const gradeInfo = calculateGrade(overallPerc);
            const isPass = isAllSubjectsPass && overallPerc >= PASS_PERCENTAGE;

            if (isPass) grandTotalPassCount++; else grandTotalFailCount++;
            grandTotalObtainedSum += studentGrandTotal;
            studentPercentages.push(overallPerc);

            tableBodyHTML += `
                <tr>
                    <td class="sticky-col">
                        <strong>${student.name}</strong>
                    </td>
                    <td style="text-align: center;">
                        <span class="gender-badge ${student.gender === 'F' ? 'gender-f' : 'gender-m'}">
                            ${student.gender === 'F' ? 'Female' : 'Male'}
                        </span>
                    </td>
                    ${subjectCellsHTML}
                    <td class="grand-total-cell">${studentGrandTotal} / ${maxGrandTotal}</td>
                    <td class="perc-cell" style="color: ${gradeInfo.color}">${overallPerc}%</td>
                    <td style="text-align: center;">
                        <span class="result-badge ${isPass ? 'result-pass' : 'result-fail'}">
                            ${isPass ? 'PASS' : 'FAIL'}
                        </span>
                    </td>
                    <td style="text-align: center;">
                        <div class="action-btn-group">
                            <button class="btn-icon view-report-btn" data-roll="${student.rollNo}" title="View Progress Card">
                                <i class="fa-solid fa-file-lines"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });

        if (currentRoster.length === 0) {
            const colCount = config.subjects.length * (isFA ? 3 : 1) + 5;
            tableBodyHTML += `
                <tr>
                    <td colspan="${colCount}" style="text-align: center; padding: 2rem; color: var(--text-muted);">
                        <i class="fa-solid fa-user-slash" style="font-size: 2rem; margin-bottom: 0.5rem;"></i><br>
                        No students found matching your search. Click <strong>Add Student</strong> to get started.
                    </td>
                </tr>
            `;
        }

        tableBodyHTML += '</tbody>';

        const totalStudents = currentRoster.length;

        marksTable.innerHTML = tableHeaderHTML + tableBodyHTML;

        // Restore focus to input if user was typing
        if (activeInputMeta) {
            const restoredInput = marksTable.querySelector(
                `.mark-input[data-roll="${activeInputMeta.roll}"][data-sub="${activeInputMeta.sub}"][data-type="${activeInputMeta.type}"]`
            );
            if (restoredInput) {
                restoredInput.focus();
                try {
                    restoredInput.setSelectionRange(activeInputMeta.selectionStart, activeInputMeta.selectionEnd);
                } catch(e) {}
            }
        }

        // Render Range & Grade Analysis Table
        renderRangeSummaryTable(config, subjectStats, totalStudents, maxTotalSubMark, maxGrandTotal);

        // Attach event listeners for inputs & Keyboard Navigation
        attachTableInputEvents();



        // Attach event listeners for header subject range selects
        document.querySelectorAll('.table-subject-range-select').forEach(sel => {
            sel.addEventListener('change', (e) => {
                const subId = e.target.getAttribute('data-subid');
                subjectRangeFilters[subId] = e.target.value;
                renderTableAndStats();
            });
        });

        // Attach event listeners for view report modal
        document.querySelectorAll('.view-report-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const roll = parseInt(e.currentTarget.getAttribute('data-roll'));
                openReportCardModal(roll);
            });
        });

        studentCountBadge.textContent = `${currentRoster.length} Students`;
    }

    /**
     * Helper: Generate range options array based on subject maximum marks
     */
    function getRangeOptionsForMaxMarks(maxM) {
        if (maxM === 35) {
            return [
                { val: 'all', label: 'All Marks' },
                { val: '1-5', label: '1 – 5 Marks' },
                { val: '6-10', label: '6 – 10 Marks' },
                { val: '11-15', label: '11 – 15 Marks' },
                { val: '16-20', label: '16 – 20 Marks' },
                { val: '21-25', label: '21 – 25 Marks' },
                { val: '26-30', label: '26 – 30 Marks' },
                { val: '31-35', label: '31 – 35 Marks' }
            ];
        } else if (maxM === 50) {
            return [
                { val: 'all', label: 'All Marks' },
                { val: '1-5', label: '1 – 5 Marks' },
                { val: '6-10', label: '6 – 10 Marks' },
                { val: '11-15', label: '11 – 15 Marks' },
                { val: '16-20', label: '16 – 20 Marks' },
                { val: '21-25', label: '21 – 25 Marks' },
                { val: '26-30', label: '26 – 30 Marks' },
                { val: '31-35', label: '31 – 35 Marks' },
                { val: '36-40', label: '36 – 40 Marks' },
                { val: '41-45', label: '41 – 45 Marks' },
                { val: '46-50', label: '46 – 50 Marks' }
            ];
        } else if (maxM === 80) {
            return [
                { val: 'all', label: 'All Marks' },
                { val: '1-5', label: '1 – 5 Marks' },
                { val: '6-10', label: '6 – 10 Marks' },
                { val: '11-15', label: '11 – 15 Marks' },
                { val: '16-20', label: '16 – 20 Marks' },
                { val: '21-30', label: '21 – 30 Marks' },
                { val: '31-40', label: '31 – 40 Marks' },
                { val: '41-50', label: '41 – 50 Marks' },
                { val: '51-60', label: '51 – 60 Marks' },
                { val: '61-70', label: '61 – 70 Marks' },
                { val: '71-80', label: '71 – 80 Marks' }
            ];
        } else {
            return [
                { val: 'all', label: 'All Marks' },
                { val: '1-5', label: '1 – 5 Marks' },
                { val: '6-10', label: '6 – 10 Marks' },
                { val: '11-15', label: '11 – 15 Marks' },
                { val: '16-20', label: '16 – 20 Marks' },
                { val: '21-30', label: '21 – 30 Marks' },
                { val: '31-40', label: '31 – 40 Marks' },
                { val: '41-50', label: '41 – 50 Marks' },
                { val: '51-60', label: '51 – 60 Marks' },
                { val: '61-70', label: '61 – 70 Marks' },
                { val: '71-80', label: '71 – 80 Marks' },
                { val: '81-90', label: '81 – 90 Marks' },
                { val: '91-100', label: '91 – 100 Marks' }
            ];
        }
    }



    /**
     * Render Score Range & Grade Distribution Analysis Table
     */
    function renderRangeSummaryTable(config, subjectStats, totalStudents, maxSubjectMark, maxGrandTotal) {
        if (!rangeSummaryTable) return;
        // Define score ranges based on maxSubjectMark (50, 80, 100)
        let ranges = [];
        if (maxSubjectMark === 50) {
            ranges = [
                { label: '0 – 10 Marks', min: 0, max: 10, isFail: true },
                { label: '11 – 20 Marks', min: 11, max: 20, isFail: false },
                { label: '21 – 30 Marks', min: 21, max: 30, isFail: false },
                { label: '31 – 40 Marks', min: 31, max: 40, isFail: false },
                { label: '41 – 50 Marks', min: 41, max: 50, isFail: false }
            ];
        } else if (maxSubjectMark === 80) {
            ranges = [
                { label: '0 – 27 Marks (Fail)', min: 0, max: 27, isFail: true },
                { label: '28 – 40 Marks', min: 28, max: 40, isFail: false },
                { label: '41 – 55 Marks', min: 41, max: 55, isFail: false },
                { label: '56 – 70 Marks', min: 56, max: 70, isFail: false },
                { label: '71 – 80 Marks', min: 71, max: 80, isFail: false }
            ];
        } else {
            // 100 Marks
            ranges = [
                { label: '0 – 34 Marks (Fail)', min: 0, max: 34, isFail: true },
                { label: '35 – 50 Marks', min: 35, max: 50, isFail: false },
                { label: '51 – 70 Marks', min: 51, max: 70, isFail: false },
                { label: '71 – 85 Marks', min: 71, max: 85, isFail: false },
                { label: '86 – 100 Marks', min: 86, max: 100, isFail: false }
            ];
        }

        let rangeHeaderHTML = `
            <thead>
                <tr>
                    <th class="sticky-col" style="width: 220px;">Score Range / Grade</th>
                    ${config.subjects.map(s => `<th style="text-align: center;">${s.name} (${s.code})</th>`).join('')}
                    <th style="text-align: center; background-color: var(--primary-light); color: var(--primary);">Overall Total Range</th>
                </tr>
            </thead>
        `;

        let rangeBodyHTML = '<tbody>';

        ranges.forEach(rng => {
            rangeBodyHTML += `
                <tr>
                    <td class="sticky-col">
                        <strong style="color: ${rng.isFail ? 'var(--danger-text)' : 'var(--text-primary)'}">${rng.label}</strong>
                    </td>
                    ${config.subjects.map(sub => {
                        const count = (subjectStats[sub.id].markList || []).filter(m => m >= rng.min && m <= rng.max).length;
                        const badgeStyle = rng.isFail && count > 0 ? 'color: var(--danger-text); font-weight: 800;' : (count > 0 ? 'font-weight: 700;' : 'color: var(--text-muted);');
                        return `<td style="text-align: center; ${badgeStyle}">${count}</td>`;
                    }).join('')}
                    <td style="text-align: center; background-color: rgba(79, 70, 229, 0.05); font-weight: 700;">
                        ${(studentPercentages || []).length}
                    </td>
                </tr>
            `;
        });

        rangeBodyHTML += '</tbody>';

        rangeSummaryTable.innerHTML = rangeHeaderHTML + rangeBodyHTML;
    }

    /**
     * Keyboard Navigation & Input Events Setup
     */
    function attachTableInputEvents() {
        const rows = Array.from(marksTable.querySelectorAll('tbody tr'));
        
        rows.forEach((row, rowIndex) => {
            const inputs = Array.from(row.querySelectorAll('.mark-input'));
            
            inputs.forEach((input, colIndex) => {
                input.addEventListener('focus', () => {
                    input.select();
                });

                input.addEventListener('input', handleMarkInputChange);

                input.addEventListener('keydown', (e) => {
                    if (e.key === 'ArrowDown' || e.key === 'Enter') {
                        e.preventDefault();
                        const nextRow = rows[rowIndex + 1];
                        if (nextRow) {
                            const targetInput = nextRow.querySelectorAll('.mark-input')[colIndex];
                            if (targetInput) targetInput.focus();
                        }
                    } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        const prevRow = rows[rowIndex - 1];
                        if (prevRow) {
                            const targetInput = prevRow.querySelectorAll('.mark-input')[colIndex];
                            if (targetInput) targetInput.focus();
                        }
                    } else if (e.key === 'ArrowRight' && (input.selectionEnd === input.value.length || input.selectionStart === 0 && input.selectionEnd === input.value.length)) {
                        const targetInput = inputs[colIndex + 1];
                        if (targetInput) {
                            e.preventDefault();
                            targetInput.focus();
                        }
                    } else if (e.key === 'ArrowLeft' && (input.selectionStart === 0)) {
                        const targetInput = inputs[colIndex - 1];
                        if (targetInput) {
                            e.preventDefault();
                            targetInput.focus();
                        }
                    }
                });
            });
        });
    }

    function handleMarkInputChange(e) {
        const input = e.target;
        const rollNo = parseInt(input.getAttribute('data-roll'));
        const subId = input.getAttribute('data-sub');
        const inputType = input.getAttribute('data-type');
        let val = parseInt(input.value);

        if (isNaN(val)) val = 0;

        const isFA = currentExamId.startsWith('FA');
        const examObj = CLASS_CONFIG[currentClassId].examTypes.find(e => e.id === currentExamId);

        // Bounds validation
        if (isFA) {
            if (inputType === 'exam' && val > FA_RULES.writtenMax) {
                input.classList.add('invalid-mark');
                showToast(`Max written exam marks is ${FA_RULES.writtenMax}`, 'error');
            } else if (inputType === 'internal' && val > FA_RULES.internalMax) {
                input.classList.add('invalid-mark');
                showToast(`Max internal assessment marks is ${FA_RULES.internalMax}`, 'error');
            } else {
                input.classList.remove('invalid-mark');
            }
        } else {
            if (val > examObj.maxMarks) {
                input.classList.add('invalid-mark');
                showToast(`Max marks for ${currentExamId} is ${examObj.maxMarks}`, 'error');
            } else {
                input.classList.remove('invalid-mark');
            }
        }

        // Save to state
        ensureStudentMarks(currentClassId, currentExamId, rollNo);
        if (isFA) {
            if (!marks[currentClassId][currentExamId][rollNo][subId]) {
                marks[currentClassId][currentExamId][rollNo][subId] = { exam: 0, internal: 0, total: 0 };
            }
            if (inputType === 'exam') marks[currentClassId][currentExamId][rollNo][subId].exam = val;
            if (inputType === 'internal') marks[currentClassId][currentExamId][rollNo][subId].internal = val;
            
            const ex = marks[currentClassId][currentExamId][rollNo][subId].exam || 0;
            const int = marks[currentClassId][currentExamId][rollNo][subId].internal || 0;
            marks[currentClassId][currentExamId][rollNo][subId].total = ex + int;
        } else {
            marks[currentClassId][currentExamId][rollNo][subId] = { total: val };
        }

        saveToStorage('edumark_marks', marks);
        
        // Re-calculate row & footer statistics dynamically
        renderTableAndStats();
    }

    function deleteStudent(rollNo) {
        if (!students[currentClassId]) return;
        students[currentClassId] = students[currentClassId].filter(s => s.rollNo !== rollNo);
        if (marks[currentClassId] && marks[currentClassId][currentExamId]) {
            delete marks[currentClassId][currentExamId][rollNo];
        }
        saveToStorage('edumark_students', students);
        saveToStorage('edumark_marks', marks);
        renderTableAndStats();
        showToast(`Student record deleted.`, 'success');
    }

    function openReportCardModal(rollNo) {
        const student = (students[currentClassId] || []).find(s => s.rollNo === rollNo);
        if (!student) return;

        const config = CLASS_CONFIG[currentClassId];
        const examObj = config.examTypes.find(e => e.id === currentExamId);
        const isFA = examObj.isFA;
        const studentMarks = marks[currentClassId][currentExamId][rollNo] || {};

        let grandTotal = 0;
        let isAllPass = true;
        const maxSubjectMark = isFA ? FA_RULES.totalMax : examObj.maxMarks;
        const maxGrandTotal = config.subjects.length * maxSubjectMark;

        let rowsHTML = config.subjects.map(sub => {
            const subMark = studentMarks[sub.id] || (isFA ? { exam: 0, internal: 0, total: 0 } : { total: 0 });
            let obtained = 0;
            let subBreakdown = '';

            if (isFA) {
                const examVal = subMark.exam || 0;
                const intVal = subMark.internal || 0;
                obtained = examVal + intVal;
                subBreakdown = `Exam: ${examVal}/35, Internal: ${intVal}/15`;
            } else {
                obtained = subMark.total || 0;
                subBreakdown = `Written Exam`;
            }

            grandTotal += obtained;
            const perc = (obtained / maxSubjectMark) * 100;
            if (perc < PASS_PERCENTAGE) isAllPass = false;
            const subGrade = calculateGrade(perc);

            return `
                <tr>
                    <td class="subject-name">${sub.name} (${sub.code})</td>
                    <td>${subBreakdown}</td>
                    <td>${maxSubjectMark}</td>
                    <td><strong>${obtained}</strong></td>
                    <td style="color: ${subGrade.color}; font-weight: 700;">${subGrade.grade}</td>
                    <td><span class="result-badge ${perc >= PASS_PERCENTAGE ? 'result-pass' : 'result-fail'}">${perc >= PASS_PERCENTAGE ? 'PASS' : 'FAIL'}</span></td>
                </tr>
            `;
        }).join('');

        const overallPerc = Math.round((grandTotal / maxGrandTotal) * 1000) / 10;
        const overallGrade = calculateGrade(overallPerc);
        const finalStatus = isAllPass && overallPerc >= PASS_PERCENTAGE;

        reportCardContent.innerHTML = `
            <div class="report-card">
                <div class="report-header">
                    <h2>Gurukulam Schools</h2>
                    <p>STUDENT PROGRESS REPORT CARD • ${config.name.toUpperCase()}</p>
                </div>

                <div class="report-student-meta">
                    <div class="meta-item"><strong>Student Name:</strong> ${student.name}</div>
                    <div class="meta-item"><strong>Exam Name:</strong> ${examObj.name}</div>
                    <div class="meta-item"><strong>Class:</strong> ${config.name}</div>
                    <div class="meta-item"><strong>Gender:</strong> ${student.gender === 'M' ? 'Male' : 'Female'}</div>
                </div>

                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Evaluation Type</th>
                            <th>Max Marks</th>
                            <th>Marks Obtained</th>
                            <th>Grade</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHTML}
                    </tbody>
                </table>

                <div class="report-summary-box">
                    <div>Grand Total: <strong>${grandTotal} / ${maxGrandTotal}</strong></div>
                    <div>Percentage: <strong style="color: ${overallGrade.color}">${overallPerc}%</strong></div>
                    <div>Overall Grade: <strong>${overallGrade.grade}</strong></div>
                    <div>Final Result: <span class="result-badge ${finalStatus ? 'result-pass' : 'result-fail'}">${finalStatus ? 'PASS' : 'FAIL'}</span></div>
                </div>

                <div class="report-signatures">
                    <div class="sig-box">Headmaster Signature</div>
                    <div class="sig-box">Parent / Guardian Signature</div>
                </div>
            </div>
        `;

        reportModal.classList.add('active');
    }

    function exportToCSV() {
        const config = CLASS_CONFIG[currentClassId];
        const examObj = config.examTypes.find(e => e.id === currentExamId);
        const isFA = examObj.isFA;
        const currentRoster = students[currentClassId] || [];

        let csvContent = `Gurukulam Schools - Class ${currentClassId} - ${examObj.name} Marks Register\n`;
        
        let headers = ['Student Name', 'Gender'];
        if (isFA) {
            config.subjects.forEach(s => {
                headers.push(`${s.name} (Exam)`, `${s.name} (Internal)`, `${s.name} (Total)`);
            });
        } else {
            config.subjects.forEach(s => {
                headers.push(`${s.name} (Score)`);
            });
        }
        headers.push('Grand Total', 'Max Marks', 'Percentage', 'Result');
        csvContent += headers.join(',') + '\n';

        const maxSubjectMark = isFA ? FA_RULES.totalMax : examObj.maxMarks;
        const maxGrandTotal = config.subjects.length * maxSubjectMark;

        currentRoster.forEach(student => {
            const studentMarks = marks[currentClassId]?.[currentExamId]?.[student.rollNo] || {};
            let row = [`"${student.name}"`, student.gender];
            let grandTotal = 0;
            let isAllPass = true;

            config.subjects.forEach(sub => {
                const subMark = studentMarks[sub.id] || (isFA ? { exam: 0, internal: 0, total: 0 } : { total: 0 });
                if (isFA) {
                    const ex = subMark.exam || 0;
                    const int = subMark.internal || 0;
                    const tot = ex + int;
                    grandTotal += tot;
                    if ((tot / FA_RULES.totalMax) * 100 < PASS_PERCENTAGE) isAllPass = false;
                    row.push(ex, int, tot);
                } else {
                    const tot = subMark.total || 0;
                    grandTotal += tot;
                    if ((tot / maxSubjectMark) * 100 < PASS_PERCENTAGE) isAllPass = false;
                    row.push(tot);
                }
            });

            const perc = Math.round((grandTotal / maxGrandTotal) * 1000) / 10;
            const passStatus = isAllPass && perc >= PASS_PERCENTAGE ? 'PASS' : 'FAIL';

            row.push(grandTotal, maxGrandTotal, `${perc}%`, passStatus);
            csvContent += row.join(',') + '\n';
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Gurukulam_Schools_Class_${currentClassId}_${currentExamId}_Marks.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('CSV export downloaded successfully.', 'success');
    }

    // --- Theme & Storage Helpers ---
    function initTheme() {
        const savedTheme = localStorage.getItem('edumark_theme') || 'light';
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            themeToggleBtn.querySelector('i').className = 'fa-solid fa-sun';
        }
    }

    function toggleTheme() {
        if (document.body.classList.contains('dark-theme')) {
            document.body.classList.remove('dark-theme');
            localStorage.setItem('edumark_theme', 'light');
            themeToggleBtn.querySelector('i').className = 'fa-solid fa-moon';
        } else {
            document.body.classList.add('dark-theme');
            localStorage.setItem('edumark_theme', 'dark');
            themeToggleBtn.querySelector('i').className = 'fa-solid fa-sun';
        }
    }

    function saveToStorage(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function loadFromStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error(`Error reading ${key} from storage:`, e);
            return null;
        }
    }

    function showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        const iconClass = type === 'success' ? 'fa-circle-check' : (type === 'error' ? 'fa-triangle-exclamation' : 'fa-circle-info');
        toast.innerHTML = `<i class="fa-solid ${iconClass}"></i> <span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.remove();
        }, 3500);
    }
});
