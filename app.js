// ===== DOM Elements =====
const carpilanDigitsSelect = document.getElementById('carpilanDigits');
const carpilanMaxDigitSelect = document.getElementById('carpilanMaxDigit');
const carpanDigitsSelect = document.getElementById('carpanDigits');
const carpanMaxDigitSelect = document.getElementById('carpanMaxDigit');
const problemCountSelect = document.getElementById('problemCount');
const showAnswersSelect = document.getElementById('showAnswers');
const layoutSelect = document.getElementById('layout');
const teacherNameInput = document.getElementById('teacherName');
const studentNameSelect = document.getElementById('studentName');
const generateBtn = document.getElementById('generateBtn');
const printBtn = document.getElementById('printBtn');
const previewContent = document.getElementById('previewContent');
const printArea = document.getElementById('printArea');

// ===== State =====
let currentProblems = [];

// ===== Helper Functions =====

/**
 * Belirli basamak sayısı ve maksimum rakam değerine göre rastgele sayı üret
 */
function generateNumber(digitCount, maxDigit) {
    let number = 0;
    for (let i = 0; i < digitCount; i++) {
        // İlk basamak 0 olamaz
        const minDigit = i === 0 ? 1 : 0;
        const digit = Math.floor(Math.random() * (maxDigit - minDigit + 1)) + minDigit;
        number = number * 10 + digit;
    }
    return number;
}

/**
 * Çarpma işlemi sorularını oluştur
 */
function generateProblems(count, carpilanDigits, carpilanMaxDigit, carpanDigits, carpanMaxDigit) {
    const problems = [];
    const usedPairs = new Set();

    while (problems.length < count) {
        const num1 = generateNumber(carpilanDigits, carpilanMaxDigit); // Çarpılan (üstteki)
        const num2 = generateNumber(carpanDigits, carpanMaxDigit);     // Çarpan (alttaki)
        const pairKey = `${num1}-${num2}`;

        // Aynı soruyu tekrar ekleme
        if (!usedPairs.has(pairKey)) {
            usedPairs.add(pairKey);
            problems.push({
                num1, // Çarpılan
                num2, // Çarpan
                answer: num1 * num2
            });
        }
    }

    return problems;
}

/**
 * İşlem düzeninden sütun sayısını al
 */
function getColumnCount(layout) {
    switch (layout) {
        case 'horizontal-2': return 2;
        case 'horizontal-3': return 3;
        case 'horizontal-4': return 4;
        case 'horizontal-5': return 5;
        default: return 5; // alt alta işlem 5 sütun kullanır
    }
}

/**
 * İşlem düzeni yatay mı kontrol et
 */
function isHorizontalLayout(layout) {
    return layout.startsWith('horizontal');
}

/**
 * Soru kartı HTML oluştur
 */
function createProblemCard(problem, index, isHorizontal, showAnswer) {
    if (isHorizontal) {
        return `
            <div class="problem-card horizontal">
                <span class="problem-number">${index + 1})</span>
                <span class="number1">${problem.num1}</span>
                <span class="operator">×</span>
                <span class="number2">${problem.num2}</span>
                <span class="equals">=</span>
                <span class="answer-line">${showAnswer ? problem.answer : ''}</span>
            </div>
        `;
    } else {
        return `
            <div class="problem-card">
                <div class="number1">${problem.num1}</div>
                <div class="operation-row">
                    <span class="operator">×</span>
                    <span class="number2">${problem.num2}</span>
                </div>
                <div class="answer-line">${showAnswer ? problem.answer : ''}</div>
            </div>
        `;
    }
}

/**
 * Cevap anahtarı HTML oluştur
 */
function createAnswerKey(problems) {
    const answers = problems.map((p, i) =>
        `<span class="answer-item">${i + 1}) ${p.answer}</span>`
    ).join('');

    return `
        <div class="answer-key">
            <h4>📋 Cevap Anahtarı</h4>
            <div class="answer-list">${answers}</div>
        </div>
    `;
}

/**
 * Çalışma kağıdı HTML oluştur
 */
function createWorksheetHTML(problems, options) {
    const { layout, showAnswers, teacherName, showStudentField } = options;
    const isHorizontal = isHorizontalLayout(layout);
    const columnCount = getColumnCount(layout);

    // Öğrenci bilgi alanı
    const studentInfoHTML = showStudentField ? `
        <div class="student-info">
            <div class="student-field">
                <label>Adı Soyadı:</label>
                <span class="line"></span>
            </div>
            <div class="student-field">
                <label>Tarih:</label>
                <span class="line" style="width: 120px;"></span>
            </div>
        </div>
    ` : '';

    // Öğretmen adı
    const teacherHTML = teacherName ? `<span class="teacher-name">Öğretmen: ${teacherName}</span>` : '';

    // Soru kartları
    const problemsHTML = problems.map((p, i) => createProblemCard(p, i, isHorizontal, false)).join('');

    // Cevap anahtarı (istenirse)
    const answerKeyHTML = showAnswers ? createAnswerKey(problems) : '';

    return `
        <div class="worksheet">
            <div class="worksheet-header">
                <div class="worksheet-title">
                    <h3>Çarpma İşlemleri Çalışma Kağıdı</h3>
                    ${teacherHTML}
                </div>
                ${studentInfoHTML}
            </div>
            <p class="worksheet-instruction">Aşağıdaki işlemleri yapınız.</p>
            <div class="problems-grid cols-${columnCount}">
                ${problemsHTML}
            </div>
            ${answerKeyHTML}
        </div>
    `;
}

/**
 * Ödev oluştur ve göster
 */
function generateWorksheet() {
    // Ayarları al
    const carpilanDigits = parseInt(carpilanDigitsSelect.value);
    const carpilanMaxDigit = parseInt(carpilanMaxDigitSelect.value);
    const carpanDigits = parseInt(carpanDigitsSelect.value);
    const carpanMaxDigit = parseInt(carpanMaxDigitSelect.value);
    const problemCount = parseInt(problemCountSelect.value);
    const showAnswers = showAnswersSelect.value === 'yes';
    const layout = layoutSelect.value;
    const teacherName = teacherNameInput.value.trim();
    const showStudentField = studentNameSelect.value === 'yes';

    // Soruları oluştur
    currentProblems = generateProblems(problemCount, carpilanDigits, carpilanMaxDigit, carpanDigits, carpanMaxDigit);

    // Çalışma kağıdı HTML oluştur
    const worksheetHTML = createWorksheetHTML(currentProblems, {
        layout,
        showAnswers,
        teacherName,
        showStudentField
    });

    // Önizlemede göster
    previewContent.innerHTML = worksheetHTML;

    // Yazdırma alanını güncelle
    printArea.innerHTML = worksheetHTML;

    // Başarı animasyonu
    generateBtn.innerHTML = '<span class="btn-icon">✅</span> Hazırlandı!';
    setTimeout(() => {
        generateBtn.innerHTML = '<span class="btn-icon">📝</span> Ödev Hazırla';
    }, 1500);
}

/**
 * Çalışma kağıdını yazdır
 */
function printWorksheet() {
    if (currentProblems.length === 0) {
        alert('Önce "Ödev Hazırla" butonuna tıklayarak ödev oluşturun.');
        return;
    }
    window.print();
}

// ===== Event Listeners =====
generateBtn.addEventListener('click', generateWorksheet);
printBtn.addEventListener('click', printWorksheet);

// Öğretmen adı alanında Enter tuşuna basılınca oluştur
teacherNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        generateWorksheet();
    }
});

// Ayarlar değişince otomatik yeniden oluştur (canlı önizleme)
const allSelects = [
    carpilanDigitsSelect, carpilanMaxDigitSelect,
    carpanDigitsSelect, carpanMaxDigitSelect,
    problemCountSelect, showAnswersSelect,
    layoutSelect, studentNameSelect
];

allSelects.forEach(select => {
    select.addEventListener('change', () => {
        if (currentProblems.length > 0) {
            generateWorksheet();
        }
    });
});
