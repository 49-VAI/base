// ========== КОНФИГУРАЦИЯ ЭКЗАМЕНА ==========
const EXAM_CONFIG = {
    canvasWidth: 1654,
    canvasHeight: 2339,
    backgrounds: {
        page1: 'backgrounds/exam_page1.png',
        page2: 'backgrounds/exam_page2.png'
    }
};

// ========== СПИСОК НАВЫКОВ ==========
const SKILLS_LIST = [
    'Постановка ТС на место стоянки при движении задним ходом с поворотом на 90°',
    'Постановка ТС на место стоянки параллельно тротуару при движении задним ходом',
    'Разворот ТС в ограниченном пространстве с использованием движения задним ходом',
    'Остановка и начало движения на подъеме',
    'Постановка ТС параллельно тротуару при движении по направлению вперед',
    'Проезд регулируемого перекрестка (при его наличии)',
    'Проезд нерегулируемого перекрестка равнозначных дорог (при его наличии)',
    'Проезд нерегулируемого перекрестка неравнозначных дорог',
    'Левые и правые повороты',
    'Проезд железнодорожного переезда (при наличии)',
    'Перестроение на дороге с 2+ полосами в одном направлении',
    'Обгон или опережение (при наличии возможности)',
    'Движение с максимальной разрешенной скоростью',
    'Проезд пешеходных переходов и остановок маршрутных ТС',
    'Торможение и остановка при движении на различных скоростях',
    'Прямолинейное движение задним ходом и парковка на погрузочной эстакаде (для C, CE, C1, C1E)',
    'Сцепление/расцепление прицепа с тягачом (для BE, CE, DE, C1E, D1E)',
    'Разворот на перекрестке и вне перекрестка (для BE, CE, DE, C1E, D1E)',
    'Остановка для безопасной посадки/высадки пассажиров (для D, DE, D1, D1E)'
];

// ========== СПИСОК ОШИБОК ==========
const ERRORS_LIST = {
    7: [
        { id: 'e1', text: 'Действие/бездействие, вызвавшее вмешательство в управление', maxSlots: 1 },
        { id: 'e2', text: 'Не уступил дорогу ТС, имеющему преимущество', maxSlots: 1 },
        { id: 'e3', text: 'Не уступил дорогу пешеходам, имеющим преимущество', maxSlots: 1 },
        { id: 'e4', text: 'Выехал на полосу встречного движения', maxSlots: 1 },
        { id: 'e5', text: 'Движение на запрещающий сигнал светофора/регулировщика', maxSlots: 1 },
        { id: 'e6', text: 'Не выполнил требования знаков/разметки (1.1, 1.3, 1.11)', maxSlots: 1 },
        { id: 'e7', text: 'Покинул экзамен после его начала', maxSlots: 1 },
        { id: 'e8', text: 'Нарушил правила выполнения обгона', maxSlots: 1 },
        { id: 'e9', text: 'Нарушил правила выполнения поворота', maxSlots: 1 },
        { id: 'e10', text: 'Нарушил правила выполнения разворота', maxSlots: 1 },
        { id: 'e11', text: 'Нарушил правила движения задним ходом', maxSlots: 1 },
        { id: 'e12', text: 'Нарушил правила проезда ЖД переездов', maxSlots: 1 },
        { id: 'e13', text: 'Превысил разрешенную максимальную скорость', maxSlots: 1 },
        { id: 'e14', text: 'Использовал телефон во время движения', maxSlots: 1 }
    ],
    4: [
        { id: 'e15', text: 'Движение не пристегнувшись ремнем безопасности', maxSlots: 2 },
        { id: 'e16', text: 'Выехал на перекресток/остановился на переходе при заторе', maxSlots: 2 },
        { id: 'e17', text: 'Не снизил скорость и/или не остановился', maxSlots: 2 },
        { id: 'e18', text: 'Нарушил правила перевозки пассажиров', maxSlots: 2 },
        { id: 'e19', text: 'Не приступил к выполнению задания экзаменатора', maxSlots: 2 },
        { id: 'e20', text: 'Пересек стоп-линию', maxSlots: 2 }
    ],
    3: [
        { id: 'e21', text: 'Нарушил правила остановки или стоянки', maxSlots: 3 },
        { id: 'e22', text: 'Не подал сигнал поворота', maxSlots: 3 },
        { id: 'e23', text: 'Нарушил правила применения аварийной сигнализации', maxSlots: 3 },
        { id: 'e24', text: 'Ошибка при постановке ТС на стоянку (90°)', maxSlots: 3 },
        { id: 'e25', text: 'Ошибка при параллельной парковке', maxSlots: 3 },
        { id: 'e26', text: 'Ошибка при развороте в ограниченном пространстве', maxSlots: 3 },
        { id: 'e27', text: 'Ошибка при остановке и начале движения на подъеме', maxSlots: 3 },
        { id: 'e28', text: 'Ошибка при движении задним ходом и парковке на эстакаде (C, CE)', maxSlots: 3 },
        { id: 'e29', text: 'Ошибка при сцеплении/расцеплении прицепа', maxSlots: 3 }
    ],
    2: [
        { id: 'e30', text: 'Не выполнил требования дорожной разметки', maxSlots: 4 },
        { id: 'e31', text: 'Нарушил правила расположения ТС на проезжей части', maxSlots: 4 },
        { id: 'e32', text: 'Нарушил правила пользования световыми приборами', maxSlots: 4 },
        { id: 'e33', text: 'Двигался со слишком малой скоростью, создавая помехи', maxSlots: 4 }
    ],
    1: [
        { id: 'e34', text: 'Несвоевременно подал сигнал указателя поворота', maxSlots: 7 },
        { id: 'e35', text: 'Незаблаговременно включил сигнал поворота', maxSlots: 7 },
        { id: 'e36', text: 'Выключил сигнал поворота до завершения маневра', maxSlots: 7 },
        { id: 'e37', text: 'Не выключил сигнал поворота по завершении маневра', maxSlots: 7 },
        { id: 'e38', text: 'Неправильно оценил дорожную обстановку', maxSlots: 7 },
        { id: 'e39', text: 'Неуверенно пользовался органами управления ТС', maxSlots: 7 },
        { id: 'e40', text: 'Резкий старт (рывок)', maxSlots: 7 },
        { id: 'e41', text: 'Резкое торможение без необходимости', maxSlots: 7 },
        { id: 'e42', text: 'Начал движение на неверной передаче', maxSlots: 7 },
        { id: 'e43', text: 'Без необходимости задействовал органы управления', maxSlots: 7 },
        { id: 'e44', text: 'Начал движение с включенным стояночным тормозом', maxSlots: 7 },
        { id: 'e45', text: 'Допустил остановку двигателя', maxSlots: 7 },
        { id: 'e46', text: 'Неконтролируемый откат ТС назад', maxSlots: 7 },
        { id: 'e47', text: 'Иные нарушения ПДД', maxSlots: 7 }
    ]
};

// ========== ХРАНИЛИЩЕ ДЛЯ КОЛИЧЕСТВА ОТМЕТОК ==========
let errorCounts = {};

function initErrorCounts() {
    errorCounts = {};
    for (const [points, errors] of Object.entries(ERRORS_LIST)) {
        errors.forEach(error => {
            errorCounts[error.id] = 0;
        });
    }
}

// ========== ПРЕОБРАЗОВАНИЕ ISO-ДАТЫ В ДД.ММ.ГГГГ ==========
function isoDateToDisplay(isoDate) {
    if (!isoDate) return '';
    const parts = String(isoDate).split('-');
    if (parts.length !== 3) return '';
    const [y, m, d] = parts;
    if (!y || !m || !d) return '';
    return `${d}.${m}.${y}`;
}

// ========== ИНИЦИАЛИЗАЦИЯ ЧЕКБОКСОВ НАВЫКОВ ==========
function initSkills() {
    const grid = document.getElementById('skillsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    SKILLS_LIST.forEach((skill, index) => {
        const div = document.createElement('div');
        div.className = 'eis-skill-item';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `skill_${index}`;
        checkbox.addEventListener('change', generateExam);

        const label = document.createElement('label');
        label.htmlFor = `skill_${index}`;
        label.textContent = skill;

        div.appendChild(checkbox);
        div.appendChild(label);
        grid.appendChild(div);
    });
}

// ========== ИНИЦИАЛИЗАЦИЯ ОШИБОК ==========
function initErrors() {
    const container = document.getElementById('errorsContainer');
    if (!container) return;

    initErrorCounts();
    container.innerHTML = '';
    let html = '';

    const groups = [
        { points: 7, errors: ERRORS_LIST[7] },
        { points: 4, errors: ERRORS_LIST[4] },
        { points: 3, errors: ERRORS_LIST[3] },
        { points: 2, errors: ERRORS_LIST[2] },
        { points: 1, errors: ERRORS_LIST[1] }
    ];

    groups.forEach(group => {
        html += `<div class="eis-error-group"><div class="eis-error-group-title">${group.points} балла(ов)</div><div class="eis-error-grid">`;
        group.errors.forEach(error => {
            html += `
                <div class="eis-error-item" data-error-id="${error.id}">
                    <div class="eis-error-controls">
                        <button class="eis-error-btn" onclick="changeErrorCount('${error.id}', -1)">−</button>
                        <span class="eis-error-count" id="count_${error.id}">0</span>
                        <button class="eis-error-btn" onclick="changeErrorCount('${error.id}', 1)">+</button>
                        <span class="eis-error-slots">/${error.maxSlots}</span>
                    </div>
                    <label for="${error.id}">${error.text}</label>
                </div>
            `;
        });
        html += `</div></div>`;
    });

    container.innerHTML = html;
}

// ========== ИЗМЕНЕНИЕ КОЛИЧЕСТВА ОТМЕТОК ==========
function changeErrorCount(errorId, delta) {
    let maxSlots = 0;
    for (const [points, errors] of Object.entries(ERRORS_LIST)) {
        const found = errors.find(e => e.id === errorId);
        if (found) {
            maxSlots = found.maxSlots;
            break;
        }
    }

    const newCount = Math.max(0, Math.min(maxSlots, (errorCounts[errorId] || 0) + delta));
    errorCounts[errorId] = newCount;

    const countEl = document.getElementById(`count_${errorId}`);
    if (countEl) countEl.textContent = newCount;

    generateExam();
}

// ========== УПРАВЛЕНИЕ ==========
function checkAllSkills() {
    const checkboxes = document.querySelectorAll('#skillsGrid input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = true);
    generateExam();
}

function uncheckAllSkills() {
    const checkboxes = document.querySelectorAll('#skillsGrid input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
    generateExam();
}

function getCheckedSkills() {
    const checkboxes = document.querySelectorAll('#skillsGrid input[type="checkbox"]');
    const checked = [];
    checkboxes.forEach((cb, index) => {
        if (cb.checked) checked.push(index);
    });
    return checked;
}

function checkAllErrors() {
    for (const [points, errors] of Object.entries(ERRORS_LIST)) {
        errors.forEach(error => {
            errorCounts[error.id] = error.maxSlots;
            const countEl = document.getElementById(`count_${error.id}`);
            if (countEl) countEl.textContent = error.maxSlots;
        });
    }
    generateExam();
}

function uncheckAllErrors() {
    for (const [points, errors] of Object.entries(ERRORS_LIST)) {
        errors.forEach(error => {
            errorCounts[error.id] = 0;
            const countEl = document.getElementById(`count_${error.id}`);
            if (countEl) countEl.textContent = '0';
        });
    }
    generateExam();
}

function getCheckedErrors() {
    const checked = [];
    for (const [points, errors] of Object.entries(ERRORS_LIST)) {
        errors.forEach(error => {
            if (errorCounts[error.id] > 0) {
                checked.push({
                    id: error.id,
                    count: errorCounts[error.id],
                    maxSlots: error.maxSlots,
                    points: parseInt(points)
                });
            }
        });
    }
    return checked;
}

function getTotalPoints() {
    let total = 0;
    for (const [points, errors] of Object.entries(ERRORS_LIST)) {
        errors.forEach(error => {
            if (errorCounts[error.id] > 0) {
                total += parseInt(points) * errorCounts[error.id];
            }
        });
    }
    return total;
}

// Время экзамена храним и выводим с точностью до минуты.
function normalizeExamTime(value) {
    const match = String(value || '').trim().match(/^(\d{1,2}):(\d{2})/);
    return match ? `${match[1].padStart(2, '0')}:${match[2]}` : '';
}

// ========== ГЕНЕРАЦИЯ ЭКЗАМЕНАЦИОННЫХ БЛАНКОВ ==========
async function generateExam() {
    const canvas1 = document.getElementById('examCanvas1');
    const canvas2 = document.getElementById('examCanvas2');

    if (!canvas1 || !canvas2) return;

    // Нативные поля даты/времени возвращают ISO-формат
    const examDateRaw = document.getElementById('examDate').value; // "2026-05-15"
    const examTimeRaw = document.getElementById('examTime').value; // "14:30"
    const birthDateRaw = document.getElementById('examBirthDate').value; // "1995-08-20"

    // Преобразуем ISO-даты в ДД.ММ.ГГГГ для отрисовки
    const examDate = isoDateToDisplay(examDateRaw);
    const birthDate = isoDateToDisplay(birthDateRaw);
    const examTime = normalizeExamTime(examTimeRaw);

    const category = document.getElementById('examCategory').value.trim();
    const transmission = document.getElementById('examTransmission').value.trim() || 'Механика';
    const lastName = document.getElementById('examLastName').value.trim();
    const firstName = document.getElementById('examFirstName').value.trim();
    const middleName = document.getElementById('examMiddleName').value.trim();
    const examiner = document.getElementById('examExaminer').value.trim();
    const vehicleMake = document.getElementById('examVehicleMake').value.trim();
    const vehicleModel = document.getElementById('examVehicleModel').value.trim();
    const plateNumber = document.getElementById('examPlateNumber').value.trim();
    const examinerComment = document.getElementById('examExaminerComment').value.trim();

    const checkedSkills = getCheckedSkills();
    const checkedErrors = getCheckedErrors();
    const totalPoints = getTotalPoints();

    const totalEl = document.getElementById('errorsTotal');
    if (totalEl) totalEl.textContent = `Штрафные баллы: ${totalPoints}`;

    let vehicleFull = '';
    if (vehicleMake) vehicleFull += vehicleMake;
    if (vehicleModel) vehicleFull += ' ' + vehicleModel;
    vehicleFull = vehicleFull.trim();

    const birthDateFormatted = formatDateForDisplay(birthDate);
    const examDateFormatted = formatDateForDisplay(examDate);

    await generateExamPage1(canvas1, {
        examDate: examDateFormatted,
        examTime: examTime,
        category: category,
        transmission: transmission,
        lastName: lastName,
        firstName: firstName,
        middleName: middleName,
        birthDate: birthDateFormatted,
        vehicleMake: vehicleMake,
        vehicleModel: vehicleModel,
        vehicleFull: vehicleFull,
        plateNumber: plateNumber,
        examiner: examiner,
        checkedSkills: checkedSkills,
        checkedErrors: checkedErrors
    });

    await generateExamPage2(canvas2, {
        examDate: examDateFormatted,
        examTime: examTime,
        category: category,
        lastName: lastName,
        firstName: firstName,
        middleName: middleName,
        vehicleFull: vehicleFull,
        plateNumber: plateNumber,
        examiner: examiner,
        checkedErrors: checkedErrors,
        totalPoints: totalPoints,
        examinerComment: examinerComment
    });
}

// ========== ГЕНЕРАЦИЯ СТРАНИЦЫ 1 ==========
async function generateExamPage1(canvas, data) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    try {
        const bgImage = await loadImage(EXAM_CONFIG.backgrounds.page1);
        ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
    } catch (error) {
        console.warn('Ошибка загрузки фона стр.1:', error);
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#666';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Ошибка загрузки фона', canvas.width / 2, canvas.height / 2);
        return;
    }

    const fontFamily = 'Segoe Script';
    const color = '#000f55';
    const fontStyle = 'italic';

    const fields = [
        { text: data.examDate, x: 152, y: 228, maxWidth: 260, size: 30 },
        { text: data.examTime, x: 165, y: 263, maxWidth: 260, size: 30 },
        { text: data.category, x: 1193, y: 228, maxWidth: 169, size: 30 },
        { text: data.transmission, x: 965, y: 263, maxWidth: 429, size: 30 },
        { text: data.lastName, x: 210, y: 334, maxWidth: 276, size: 30 },
        { text: data.firstName, x: 147, y: 369, maxWidth: 337, size: 30 },
        { text: data.middleName, x: 212, y: 404, maxWidth: 400, size: 30 },
        { text: data.birthDate, x: 288, y: 465, maxWidth: 245, size: 30 },
        { text: data.vehicleMake, x: 824, y: 334, maxWidth: 398, size: 30 },
        { text: data.vehicleModel, x: 848, y: 369, maxWidth: 382, size: 30 },
        { text: data.plateNumber, x: 1073, y: 439, maxWidth: 184, size: 30 },
        { text: data.examiner, x: 250, y: 500, maxWidth: 1284, size: 30 }
    ];

    fields.forEach(field => {
        if (field.text) {
            fitText(ctx, field.text, field.x, field.y, field.maxWidth, field.size, fontFamily, 'normal', color, 'left', fontStyle);
        }
    });

    // Галочки навыков
    const skillPositions = [
        { x: 206, y: 650 }, { x: 206, y: 696 }, { x: 206, y: 755 }, { x: 206, y: 801 },
        { x: 206, y: 848 }, { x: 206, y: 894 }, { x: 206, y: 927 }, { x: 206, y: 960 },
        { x: 206, y: 994 }, { x: 206, y: 1027 }, { x: 206, y: 1060 }, { x: 206, y: 1094 },
        { x: 206, y: 1127 }, { x: 206, y: 1160 }, { x: 206, y: 1194 },
        { x: 206, y: 1240 }, { x: 206, y: 1299 }, { x: 206, y: 1358 }, { x: 206, y: 1416 }
    ];

    ctx.fillStyle = '#000f55';
    ctx.font = 'italic 30px "Segoe Script"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    data.checkedSkills.forEach(index => {
        if (index < skillPositions.length) {
            ctx.fillText('✓', skillPositions[index].x, skillPositions[index].y);
        }
    });

    // Галочки ошибок на странице 1
    const errorCountMap = {};
    data.checkedErrors.forEach(err => {
        errorCountMap[err.id] = err.count || 0;
    });

    const errorCheckPositions = {
        'e1': { x: 1514, y: 1589 },
        'e2': { x: 1514, y: 1658 },
        'e3': { x: 1514, y: 1698 },
        'e4': { x: 1514, y: 1750 },
        'e5': { x: 1514, y: 1803 },
        'e6': { x: 1514, y: 1871 },
        'e7': { x: 1514, y: 1939 },
        'e8': { x: 1514, y: 1979 },
        'e9': { x: 1514, y: 2019 },
        'e10': { x: 1514, y: 2059 },
        'e11': { x: 1514, y: 2098 },
        'e12': { x: 1514, y: 2138 },
        'e13': { x: 1514, y: 2178 },
        'e14': { x: 1514, y: 2218 }
    };

    ctx.fillStyle = '#000f55';
    ctx.font = 'italic 26px "Segoe Script"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const [errorId, pos] of Object.entries(errorCheckPositions)) {
        const count = errorCountMap[errorId] || 0;
        for (let i = 0; i < count; i++) {
            const offsetX = i * 28;
            ctx.fillText('✓', pos.x + offsetX, pos.y);
        }
    }
}

// ========== ГЕНЕРАЦИЯ СТРАНИЦЫ 2 ==========
async function generateExamPage2(canvas, data) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    try {
        const bgImage = await loadImage(EXAM_CONFIG.backgrounds.page2);
        ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
    } catch (error) {
        console.warn('Ошибка загрузки фона стр.2:', error);
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#666';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Ошибка загрузки фона', canvas.width / 2, canvas.height / 2);
        return;
    }

    const fontFamily = 'Segoe Script';
    const color = '#000f55';
    const fontStyle = 'italic';

    // Комментарий экзаменатора
    if (data.examinerComment) {
        fitText(ctx, data.examinerComment, 109, 2055, 1449, 30, fontFamily, 'normal', color, 'left', fontStyle);
    }

    // Фамилии для подписей
    const examinerText = document.getElementById('signatureExaminerText')?.value || '';
    if (examinerText) {
        fitText(ctx, examinerText, 1156, 2122, 400, 30, fontFamily, 'normal', color, 'left', fontStyle);
    }

    const candidateText = document.getElementById('signatureCandidateText')?.value || '';
    if (candidateText) {
        fitText(ctx, candidateText, 1156, 2180, 400, 30, fontFamily, 'normal', color, 'left', fontStyle);
    }

    // Обводка в зависимости от баллов
    const totalPoints = data.totalPoints || 0;

    try {
        let frameImage;
        if (totalPoints < 7) {
            frameImage = await loadImage('backgrounds/frame_pass.png');
            ctx.drawImage(frameImage, 1157, 1947);
        } else {
            frameImage = await loadImage('backgrounds/frame_pass.png');
            ctx.drawImage(frameImage, 1379, 1947);
        }
    } catch (error) {
        console.warn('Ошибка загрузки обводки:', error);
    }

    // Галочки ошибок на странице 2
    const errorCountMap = {};
    data.checkedErrors.forEach(err => {
        errorCountMap[err.id] = err.count || 0;
    });

    const errorCheckPositions = {
        'e15': { x: 1503, y: 110 },
        'e16': { x: 1503, y: 150 },
        'e17': { x: 1503, y: 189 },
        'e18': { x: 1503, y: 229 },
        'e19': { x: 1503, y: 269 },
        'e20': { x: 1503, y: 321 },
        'e21': { x: 1493, y: 407 },
        'e22': { x: 1493, y: 460 },
        'e23': { x: 1493, y: 512 },
        'e24': { x: 1493, y: 565 },
        'e25': { x: 1493, y: 630 },
        'e26': { x: 1493, y: 695 },
        'e27': { x: 1493, y: 748 },
        'e28': { x: 1493, y: 816 },
        'e29': { x: 1493, y: 913 },
        'e30': { x: 1483, y: 1028 },
        'e31': { x: 1483, y: 1081 },
        'e32': { x: 1483, y: 1120 },
        'e33': { x: 1483, y: 1173 },
        'e34': { x: 1415, y: 1255 },
        'e35': { x: 1415, y: 1311 },
        'e36': { x: 1415, y: 1364 },
        'e37': { x: 1415, y: 1403 },
        'e38': { x: 1415, y: 1443 },
        'e39': { x: 1415, y: 1479 },
        'e40': { x: 1415, y: 1522 },
        'e41': { x: 1415, y: 1575 },
        'e42': { x: 1415, y: 1640 },
        'e43': { x: 1415, y: 1705 },
        'e44': { x: 1415, y: 1758 },
        'e45': { x: 1415, y: 1798 },
        'e46': { x: 1415, y: 1866 },
        'e47': { x: 1415, y: 1935 }
    };

    ctx.fillStyle = '#000f55';
    ctx.font = 'italic 26px "Segoe Script"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const [errorId, pos] of Object.entries(errorCheckPositions)) {
        const count = errorCountMap[errorId] || 0;
        for (let i = 0; i < count; i++) {
            const offsetX = i * 20;
            ctx.fillText('✓', pos.x + offsetX, pos.y);
        }
    }

    // Подписи
    drawSignatureOnCanvas(ctx, 'examiner', canvas, true);
    drawSignatureOnCanvas(ctx, 'candidate', canvas, true);
}

// ========== СОХРАНЕНИЕ СТРАНИЦ ==========
function saveExamPage1() {
    const canvas = document.getElementById('examCanvas1');
    if (!canvas || canvas.width === 0 || canvas.height === 0) {
        showToast('Холст пуст', 'warning');
        return;
    }

    const lastName = document.getElementById('examLastName').value.trim() || 'unknown';
    const fileName = `${lastName}_экзамен_стр1.png`;

    const link = document.createElement('a');
    link.download = fileName;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

function saveExamPage2() {
    const wasActive = {};
    for (const type of ['examiner', 'candidate']) {
        wasActive[type] = signatureData[type].active;
        signatureData[type].active = false;
    }

    const canvas = document.getElementById('examCanvas2');
    if (!canvas || canvas.width === 0 || canvas.height === 0) {
        showToast('Холст пуст', 'warning');
        for (const type of ['examiner', 'candidate']) {
            signatureData[type].active = wasActive[type];
        }
        return;
    }

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const examinerText = document.getElementById('signatureExaminerText')?.value || '';
    const candidateText = document.getElementById('signatureCandidateText')?.value || '';
    const examinerComment = document.getElementById('examExaminerComment').value.trim();
    const totalPoints = getTotalPoints();
    const checkedErrors = getCheckedErrors();

    loadImage(EXAM_CONFIG.backgrounds.page2).then(bgImage => {
        ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);

        const fontFamily = 'Segoe Script';
        const color = '#000f55';
        const fontStyle = 'italic';

        if (examinerComment) {
            fitText(ctx, examinerComment, 109, 2055, 1449, 30, fontFamily, 'normal', color, 'left', fontStyle);
        }

        if (examinerText) {
            fitText(ctx, examinerText, 1156, 2122, 400, 30, fontFamily, 'normal', color, 'left', fontStyle);
        }
        if (candidateText) {
            fitText(ctx, candidateText, 1156, 2180, 400, 30, fontFamily, 'normal', color, 'left', fontStyle);
        }

        loadImage('backgrounds/frame_pass.png').then(frameImage => {
            if (totalPoints < 7) {
                ctx.drawImage(frameImage, 1157, 1947);
            } else {
                ctx.drawImage(frameImage, 1379, 1947);
            }

            const errorCountMap = {};
            checkedErrors.forEach(err => {
                errorCountMap[err.id] = err.count || 0;
            });

            const errorCheckPositions = {
                'e15': { x: 1503, y: 110 }, 'e16': { x: 1503, y: 150 },
                'e17': { x: 1503, y: 189 }, 'e18': { x: 1503, y: 229 },
                'e19': { x: 1503, y: 269 }, 'e20': { x: 1503, y: 321 },
                'e21': { x: 1493, y: 407 }, 'e22': { x: 1493, y: 460 },
                'e23': { x: 1493, y: 512 }, 'e24': { x: 1493, y: 565 },
                'e25': { x: 1493, y: 630 }, 'e26': { x: 1493, y: 695 },
                'e27': { x: 1493, y: 748 }, 'e28': { x: 1493, y: 816 },
                'e29': { x: 1493, y: 913 }, 'e30': { x: 1483, y: 1028 },
                'e31': { x: 1483, y: 1081 }, 'e32': { x: 1483, y: 1120 },
                'e33': { x: 1483, y: 1173 }, 'e34': { x: 1415, y: 1255 },
                'e35': { x: 1415, y: 1311 }, 'e36': { x: 1415, y: 1364 },
                'e37': { x: 1415, y: 1403 }, 'e38': { x: 1415, y: 1443 },
                'e39': { x: 1415, y: 1479 }, 'e40': { x: 1415, y: 1522 },
                'e41': { x: 1415, y: 1575 }, 'e42': { x: 1415, y: 1640 },
                'e43': { x: 1415, y: 1705 }, 'e44': { x: 1415, y: 1758 },
                'e45': { x: 1415, y: 1798 }, 'e46': { x: 1415, y: 1866 },
                'e47': { x: 1415, y: 1935 }
            };

            ctx.fillStyle = '#000f55';
            ctx.font = 'italic 26px "Segoe Script"';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            for (const [errorId, pos] of Object.entries(errorCheckPositions)) {
                const count = errorCountMap[errorId] || 0;
                for (let i = 0; i < count; i++) {
                    const offsetX = i * 20;
                    ctx.fillText('✓', pos.x + offsetX, pos.y);
                }
            }

            drawSignatureOnCanvas(ctx, 'examiner', canvas, false);
            drawSignatureOnCanvas(ctx, 'candidate', canvas, false);

            const lastName = document.getElementById('examLastName').value.trim() || 'unknown';
            const fileName = `${lastName}_экзамен_стр2.png`;

            const link = document.createElement('a');
            link.download = fileName;
            link.href = canvas.toDataURL('image/png');
            link.click();

            for (const type of ['examiner', 'candidate']) {
                signatureData[type].active = wasActive[type];
            }
            generateExam();
        }).catch(() => {
            const lastName = document.getElementById('examLastName').value.trim() || 'unknown';
            const fileName = `${lastName}_экзамен_стр2.png`;
            const link = document.createElement('a');
            link.download = fileName;
            link.href = canvas.toDataURL('image/png');
            link.click();

            for (const type of ['examiner', 'candidate']) {
                signatureData[type].active = wasActive[type];
            }
            generateExam();
        });
    }).catch(error => {
        console.error('Ошибка сохранения:', error);
        showToast('Ошибка сохранения: ' + (error?.message || 'неизвестная ошибка'), 'error');
        for (const type of ['examiner', 'candidate']) {
            signatureData[type].active = wasActive[type];
        }
    });
}

function saveExamBoth() {
    saveExamPage1();

    setTimeout(() => {
        saveExamPage2();
    }, 1000);
}

// ========== ИНИЦИАЛИЗАЦИЯ СТРАНИЦЫ ЭКЗАМЕНА ==========
document.addEventListener('DOMContentLoaded', async function () {
    // Работаем только на странице exam.html
    if (!document.getElementById('examCanvas1')) return;

    initSkills();
    initErrors();

    const editId = new URLSearchParams(window.location.search).get('edit');
    try {
        // Сначала дождёмся окончания проверки сессии. Не используем только
        // событие user-ready: guard.js может отправить его до загрузки этого скрипта.
        if (editId && typeof guardProfilePromise !== 'undefined') {
            const profile = await guardProfilePromise;
            if (!profile || !window.currentUser?.id) {
                throw new Error('Не удалось подтвердить авторизацию для редактирования');
            }
        }

        await __generateExamNow();
        if (editId) {
            await loadExamForEditing();
        }
    } catch (error) {
        console.error('Ошибка инициализации страницы экзамена:', error);
        const button = document.getElementById('saveExamArchiveBtn');
        if (button && editId) {
            button.disabled = true;
            button.textContent = 'Не удалось загрузить бланк';
        }
        showToast('Не удалось подготовить форму экзамена: ' + (error?.message || 'неизвестная ошибка'), 'error');
    }
});

const __generateExamNow = generateExam;
window.generateExam = debounce(generateExam, 250);
window.generateExamNow = __generateExamNow;
window.saveExamPage1 = saveExamPage1;
window.saveExamPage2 = saveExamPage2;
window.saveExamBoth = saveExamBoth;
window.checkAllSkills = checkAllSkills;
window.uncheckAllSkills = uncheckAllSkills;
window.checkAllErrors = checkAllErrors;
window.uncheckAllErrors = uncheckAllErrors;
window.changeErrorCount = changeErrorCount;
window.isoDateToDisplay = isoDateToDisplay;

// ================================================================
// СОХРАНЕНИЕ ЭКЗАМЕНА В РЕЕСТР И ПОДСТАНОВКА ДАННЫХ ИЗ ЗАЯВКИ
// ================================================================
let examApplicationPickerCache = [];
window._examApplicationId = null;
window._examApplicationAdmissions = null;
window._editingExamId = null;

function examFieldValue(id) {
    return document.getElementById(id)?.value?.trim() || '';
}

function examFormSnapshot() {
    return {
        examDate: examFieldValue('examDate'),
        examTime: normalizeExamTime(examFieldValue('examTime')),
        category: examFieldValue('examCategory'),
        admissionType: examFieldValue('examAdmissionType'),
        transmission: examFieldValue('examTransmission'),
        lastName: examFieldValue('examLastName'),
        firstName: examFieldValue('examFirstName'),
        middleName: examFieldValue('examMiddleName'),
        birthDate: examFieldValue('examBirthDate'),
        vehicleMake: examFieldValue('examVehicleMake'),
        vehicleModel: examFieldValue('examVehicleModel'),
        plateNumber: examFieldValue('examPlateNumber'),
        examiner: examFieldValue('examExaminer'),
        examinerComment: examFieldValue('examExaminerComment'),
        signatureExaminerText: examFieldValue('signatureExaminerText'),
        signatureCandidateText: examFieldValue('signatureCandidateText'),
        skills: getCheckedSkills(),
        errors: getCheckedErrors(),
        signatures: {
            examiner: signatureData.examiner ? {
                src: signatureData.examiner.src || null,
                scale: signatureData.examiner.scale,
                rotation: signatureData.examiner.rotation,
                x: signatureData.examiner.x,
                y: signatureData.examiner.y
            } : null,
            candidate: signatureData.candidate ? {
                src: signatureData.candidate.src || null,
                scale: signatureData.candidate.scale,
                rotation: signatureData.candidate.rotation,
                x: signatureData.candidate.x,
                y: signatureData.candidate.y
            } : null
        }
    };
}

function examCanvasToBlob(canvas) {
    return new Promise((resolve, reject) => {
        if (!canvas) return reject(new Error('Не найдена страница бланка'));
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Не удалось подготовить изображение бланка')), 'image/png');
    });
}

function makeExamUuid() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
}

async function saveExamToArchive() {
    const snapshot = examFormSnapshot();
    if (!snapshot.lastName || !snapshot.firstName) {
        showToast('Укажите фамилию и имя кандидата', 'warning');
        return;
    }
    if (!snapshot.birthDate) {
        showToast('Укажите дату рождения кандидата', 'warning');
        return;
    }
    if (!snapshot.examDate) {
        showToast('Укажите дату экзамена', 'warning');
        return;
    }
    if (!snapshot.category) {
        showToast('Укажите категорию ТС вручную', 'warning');
        document.getElementById('examCategory')?.focus();
        return;
    }
    const linkedAdmissions = Array.isArray(window._examApplicationAdmissions) ? window._examApplicationAdmissions : null;
    if (!window._examApplicationId && !snapshot.admissionType) {
        showToast('Выберите допуск, по которому кандидат сдавал экзамен.', 'warning');
        document.getElementById('examAdmissionType')?.focus();
        return;
    }
    if (window._examApplicationId && linkedAdmissions?.length && !snapshot.admissionType) {
        showToast('Выберите один из допусков, указанных в заявке.', 'warning');
        document.getElementById('examAdmissionType')?.focus();
        return;
    }
    if (window._examApplicationId && linkedAdmissions?.length && !linkedAdmissions.includes(snapshot.admissionType)) {
        showToast('Выбранный допуск не указан в связанной заявке.', 'warning');
        document.getElementById('examAdmissionType')?.focus();
        return;
    }
    if (window._examApplicationId && linkedAdmissions && !linkedAdmissions.length && snapshot.admissionType) {
        showToast('В связанной заявке не выбраны допуски. Оставьте поле допуска пустым.', 'warning');
        document.getElementById('examAdmissionType')?.focus();
        return;
    }

    const editingId = window._editingExamId || null;
    let beforeExam = null;
    if (editingId) {
        const { data: existingExam } = await supabaseClient.from('exam_blanks')
            .select('*').eq('id', editingId).maybeSingle();
        beforeExam = existingExam || null;
    }
    const button = document.getElementById('saveExamArchiveBtn');
    if (button) { button.disabled = true; button.textContent = editingId ? 'Сохранение изменений...' : 'Сохранение...'; }
    const wasActive = {};
    for (const type of ['examiner', 'candidate']) {
        wasActive[type] = signatureData[type]?.active;
        if (signatureData[type]) signatureData[type].active = false;
    }

    const uploadedPaths = [];
    try {
        await __generateExamNow();
        const page1Blob = await examCanvasToBlob(document.getElementById('examCanvas1'));
        const page2Blob = await examCanvasToBlob(document.getElementById('examCanvas2'));

        let user = window.currentUser || null;
        if (!user && typeof getCurrentUser === 'function') user = await getCurrentUser();
        if (!user?.id) throw new Error('Не удалось определить текущего пользователя');

        const profile = window.currentProfile || {};
        const examinerName = [profile.rank, profile.full_name].filter(Boolean).join(' ').trim()
            || profile.username || 'Сотрудник ВАИ';
        const storage = supabaseClient.storage.from('exam-blanks');
        // Для каждой версии используются новые пути, чтобы безопасно заменить обе страницы.
        const revisionId = makeExamUuid();
        const basePath = `${user.id}/${revisionId}`;
        const page1Path = `${basePath}/page1.png`;
        const page2Path = `${basePath}/page2.png`;

        const upload1 = await storage.upload(page1Path, page1Blob, { contentType: 'image/png', upsert: false });
        if (upload1.error) throw upload1.error;
        uploadedPaths.push(page1Path);

        const upload2 = await storage.upload(page2Path, page2Blob, { contentType: 'image/png', upsert: false });
        if (upload2.error) throw upload2.error;
        uploadedPaths.push(page2Path);

        const totalPoints = getTotalPoints();
        const payload = {
            application_id: window._examApplicationId || null,
            exam_date: snapshot.examDate,
            exam_time: snapshot.examTime || null,
            last_name: snapshot.lastName,
            first_name: snapshot.firstName,
            middle_name: snapshot.middleName || null,
            birth_date: snapshot.birthDate,
            category: snapshot.category,
            admission_type: snapshot.admissionType || null,
            transmission: snapshot.transmission || 'Механика',
            vehicle_make: snapshot.vehicleMake || null,
            vehicle_model: snapshot.vehicleModel || null,
            plate_number: snapshot.plateNumber || null,
            examiner: snapshot.examiner || null,
            examiner_comment: snapshot.examinerComment || null,
            total_points: totalPoints,
            result: totalPoints < 7 ? 'passed' : 'failed',
            skills: snapshot.skills,
            errors: snapshot.errors,
            form_data: snapshot,
            updated_at: new Date().toISOString(),
            page1_path: page1Path,
            page2_path: page2Path
        };

        if (editingId) {
            payload.updated_at = new Date().toISOString();
            payload.updated_by = user.id;
            const { data, error } = await supabaseClient.from('exam_blanks')
                .update(payload).eq('id', editingId).select('id');
            if (error) throw error;
            if (!data || !data.length) throw new Error('Изменения не сохранены. Проверьте права доступа к записи.');

            // После успешного обновления убираем файлы предыдущей версии.
            if (window._editingExamOldPaths?.length) {
                const { error: cleanupError } = await storage.remove(window._editingExamOldPaths);
                if (cleanupError) {
                    console.warn('Сохранена новая версия, но старые PNG не удалены:', cleanupError);
                    showToast('Изменения сохранены, но старые PNG-файлы не удалось удалить', 'warning');
                }
            }
            const { data: afterExam } = await supabaseClient.from('exam_blanks')
                .select('*').eq('id', editingId).maybeSingle();
            if (typeof logUpdate === 'function') {
                const candidateFio = [snapshot.lastName, snapshot.firstName, snapshot.middleName].filter(Boolean).join(' ');
                await logUpdate('exam_update', 'exam_blanks', editingId, beforeExam,
                    afterExam || { ...(beforeExam || {}), ...payload }, {
                        summary_prefix: `Изменил экзаменационный бланк ${candidateFio || 'без ФИО'} от ${snapshot.examDate || ''}`,
                        candidate_fio: candidateFio,
                        exam_date: snapshot.examDate || null
                    });
            }
            showToast('Экзаменационный бланк обновлён', 'success');
        } else {
            let inheritedFolder = null;
            let previousExamQuery = supabaseClient.from('exam_blanks')
                .select('folder_name')
                .eq('last_name', snapshot.lastName)
                .eq('first_name', snapshot.firstName);
            previousExamQuery = snapshot.middleName
                ? previousExamQuery.eq('middle_name', snapshot.middleName)
                : previousExamQuery.is('middle_name', null);
            previousExamQuery = previousExamQuery.eq('birth_date', snapshot.birthDate)
                .not('folder_name', 'is', null)
                .order('created_at', { ascending: false })
                .limit(1);
            const { data: previousCandidateExam } = await previousExamQuery.maybeSingle();
            inheritedFolder = previousCandidateExam?.folder_name || null;
            const insertPayload = {
                ...payload,
                folder_name: inheritedFolder,
                id: makeExamUuid(),
                created_by: user.id,
                created_by_name: examinerName
            };
            const { error } = await supabaseClient.from('exam_blanks').insert(insertPayload);
            if (error) throw error;
            if (typeof logCreate === 'function') {
                const candidateFio = [snapshot.lastName, snapshot.firstName, snapshot.middleName].filter(Boolean).join(' ');
                await logCreate('exam_create', 'exam_blanks', insertPayload.id, insertPayload,
                    `Создал экзаменационный бланк ${candidateFio || 'без ФИО'} от ${snapshot.examDate || ''}`);
            }
            showToast('Экзаменационный бланк сохранён в разделе «Экзамены»', 'success');
        }

        const info = document.getElementById('examLinkedApplication');
        if (info) info.textContent = `Сохранён: ${snapshot.lastName} ${snapshot.firstName}`;
        window._editingExamId = null;
        window._editingExamOldPaths = null;
        setTimeout(() => { window.location.href = 'exams.html'; }, 650);
    } catch (error) {
        console.error('Ошибка сохранения экзамена:', error);
        if (uploadedPaths.length) {
            try { await supabaseClient.storage.from('exam-blanks').remove(uploadedPaths); } catch (cleanupError) { console.warn(cleanupError); }
        }
        showToast('Не удалось сохранить бланк: ' + (error?.message || 'неизвестная ошибка'), 'error');
    } finally {
        for (const type of ['examiner', 'candidate']) {
            if (signatureData[type]) signatureData[type].active = wasActive[type];
        }
        if (button) { button.disabled = false; button.textContent = window._editingExamId ? 'Сохранить изменения' : 'Сохранить экзамен в раздел'; }
        __generateExamNow();
    }
}

async function restoreExamSignature(type, saved) {
    if (!saved?.src || !signatureData[type]) return;
    await new Promise(resolve => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth || img.width;
            canvas.height = img.naturalHeight || img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const data = signatureData[type];
            data.image = img;
            data.src = saved.src;
            data.imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            data.scale = Number(saved.scale) || 1;
            data.rotation = Number(saved.rotation) || 0;
            data.x = Number.isFinite(Number(saved.x)) ? Number(saved.x) : 0.5;
            data.y = Number.isFinite(Number(saved.y)) ? Number(saved.y) : 0.5;
            data.active = false;
            if (typeof showSignaturePreview === 'function') showSignaturePreview(type);
            resolve();
        };
        img.onerror = () => resolve();
        img.src = saved.src;
    });
}

async function loadExamForEditing() {
    const params = new URLSearchParams(window.location.search);
    const editId = params.get('edit');
    if (!editId || !document.getElementById('examCanvas1')) return;

    const button = document.getElementById('saveExamArchiveBtn');
    if (button) { button.disabled = true; button.textContent = 'Загрузка бланка...'; }
    try {
        const { data: row, error } = await supabaseClient.from('exam_blanks').select('*').eq('id', editId).single();
        if (error) throw error;
        const saved = row.form_data || {};
        const values = {
            examDate: saved.examDate || row.exam_date,
            examTime: normalizeExamTime(saved.examTime || row.exam_time || ''),
            category: saved.category || row.category || 'C',
            admissionType: saved.admissionType || row.admission_type || '',
            transmission: saved.transmission || row.transmission || '',
            lastName: saved.lastName || row.last_name,
            firstName: saved.firstName || row.first_name,
            middleName: saved.middleName || row.middle_name || '',
            birthDate: saved.birthDate || row.birth_date,
            vehicleMake: saved.vehicleMake || row.vehicle_make || '',
            vehicleModel: saved.vehicleModel || row.vehicle_model || '',
            plateNumber: saved.plateNumber || row.plate_number || '',
            examiner: saved.examiner || row.examiner || '',
            examinerComment: saved.examinerComment || row.examiner_comment || '',
            signatureExaminerText: saved.signatureExaminerText || '',
            signatureCandidateText: saved.signatureCandidateText || ''
        };
        const ids = {
            examDate: 'examDate', examTime: 'examTime', category: 'examCategory', admissionType: 'examAdmissionType', transmission: 'examTransmission',
            lastName: 'examLastName', firstName: 'examFirstName', middleName: 'examMiddleName', birthDate: 'examBirthDate',
            vehicleMake: 'examVehicleMake', vehicleModel: 'examVehicleModel', plateNumber: 'examPlateNumber',
            examiner: 'examExaminer', examinerComment: 'examExaminerComment',
            signatureExaminerText: 'signatureExaminerText', signatureCandidateText: 'signatureCandidateText'
        };
        Object.entries(ids).forEach(([key, id]) => {
            const el = document.getElementById(id);
            if (el) el.value = values[key] || '';
        });

        const selectedSkills = Array.isArray(saved.skills) ? saved.skills : (Array.isArray(row.skills) ? row.skills : []);
        document.querySelectorAll('#skillsGrid input[type="checkbox"]').forEach((cb, index) => {
            cb.checked = selectedSkills.includes(index) || selectedSkills.includes(String(index));
        });

        const selectedErrors = Array.isArray(saved.errors) ? saved.errors : (Array.isArray(row.errors) ? row.errors : []);
        for (const group of Object.values(ERRORS_LIST)) {
            group.forEach(error => {
                const match = selectedErrors.find(item => item.id === error.id);
                errorCounts[error.id] = match ? Math.max(0, Math.min(error.maxSlots, Number(match.count) || 0)) : 0;
                const countEl = document.getElementById(`count_${error.id}`);
                if (countEl) countEl.textContent = String(errorCounts[error.id]);
            });
        }

        window._editingExamId = row.id;
        window._editingExamOldPaths = [row.page1_path, row.page2_path].filter(Boolean);
        window._examApplicationId = row.application_id || null;
        window._examApplicationAdmissions = null;
        if (row.application_id) {
            const { data: linkedApplication } = await supabaseClient.from('vu_applications')
                .select('requested_admission,requested_admissions').eq('id', row.application_id).maybeSingle();
            if (linkedApplication) window._examApplicationAdmissions = getExamApplicationAdmissions(linkedApplication);
        }
        const admissionSelect = document.getElementById('examAdmissionType');
        if (admissionSelect) {
            const allowedAdmissions = window._examApplicationAdmissions;
            admissionSelect.disabled = Array.isArray(allowedAdmissions) &&
                (allowedAdmissions.length === 0 || (allowedAdmissions.length === 1 && allowedAdmissions[0] === admissionSelect.value));
        }
        const linked = document.getElementById('examLinkedApplication');
        if (linked) linked.textContent = row.application_id ? 'Заявка связана с этим экзаменом' : 'Заявка не выбрана';
        const unlink = document.getElementById('examUnlinkApplication');
        if (unlink) unlink.style.display = row.application_id ? '' : 'none';

        await restoreExamSignature('examiner', saved.signatures?.examiner);
        await restoreExamSignature('candidate', saved.signatures?.candidate);

        const title = document.querySelector('.eis-page-title');
        if (title) title.textContent = 'Редактирование экзаменационного бланка';
        const subtitle = document.querySelector('.eis-page-subtitle');
        if (subtitle) subtitle.textContent = 'Измените данные и сохраните обновлённую версию бланка';
        if (button) { button.disabled = false; button.textContent = 'Сохранить изменения'; }
        await __generateExamNow();
    } catch (error) {
        console.error('Ошибка загрузки экзамена для редактирования:', error);
        if (button) { button.disabled = true; button.textContent = 'Не удалось загрузить бланк'; }
        showToast('Не удалось открыть экзамен для редактирования: ' + (error?.message || 'неизвестная ошибка'), 'error');
    }
}

function escapeExamText(value) {
    return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

async function openExamApplicationPicker() {
    const modal = document.getElementById('examApplicationPickerModal');
    const container = document.getElementById('examApplicationPickerList');
    if (!modal || !container) return;
    modal.style.display = 'flex';
    container.innerHTML = '<div class="eis-loading"><div class="eis-spinner"></div><span>Загрузка заявок...</span></div>';
    const search = document.getElementById('examApplicationSearch');
    if (search) search.value = '';
    try {
        const { data, error } = await supabaseClient.from('vu_applications')
            .select('id,last_name,first_name,middle_name,birth_date,rank,unit,status,is_archived,requested_admission,requested_admissions,vu_id,created_at')
            .eq('is_archived', false).neq('status', 'cancelled').order('created_at', { ascending: false });
        if (error) throw error;
        examApplicationPickerCache = data || [];
        renderExamApplicationPicker();
    } catch (error) {
        container.innerHTML = `<div class="eis-no-results">Ошибка загрузки заявок: ${escapeExamText(error.message)}</div>`;
    }
}

function closeExamApplicationPicker() {
    const modal = document.getElementById('examApplicationPickerModal');
    if (modal) modal.style.display = 'none';
}

function examAdmissionLabel(typeId) {
    const labels = {
        ural_4320: 'Урал-4320',
        kamaz_54901: 'КамАЗ-54901',
        kamaz_54901_trawl: 'КамАЗ-54901 (трал)',
        paz_vector_next: 'ПАЗ Вектор NEXT'
    };
    return labels[typeId] || (typeId ? String(typeId) : 'Без допуска');
}

function getExamApplicationAdmissions(app) {
    let values = app?.requested_admissions;
    if (typeof values === 'string') {
        try { values = JSON.parse(values); } catch (_) { values = [values]; }
    }
    if (!Array.isArray(values) || !values.length) values = app?.requested_admission ? [app.requested_admission] : [];
    return [...new Set(values.map(value => String(value || '').trim()))].filter(Boolean);
}

function renderExamApplicationPicker() {
    const container = document.getElementById('examApplicationPickerList');
    if (!container) return;
    const q = (document.getElementById('examApplicationSearch')?.value || '').trim().toLowerCase();
    const rows = examApplicationPickerCache.filter(app => {
        const fio = [app.last_name, app.first_name, app.middle_name].filter(Boolean).join(' ');
        const admissionsLabel = getExamApplicationAdmissions(app).map(examAdmissionLabel).join(', ') || 'без допусков';
        return !q || [fio, app.unit, app.rank, app.birth_date, admissionsLabel].filter(Boolean).join(' ').toLowerCase().includes(q);
    });
    if (!rows.length) {
        container.innerHTML = '<div class="eis-no-results">Активных заявок не найдено</div>';
        return;
    }
    container.innerHTML = rows.map(app => {
        const fio = [app.last_name, app.first_name, app.middle_name].filter(Boolean).join(' ');
        const birth = app.birth_date ? new Date(app.birth_date + 'T00:00:00').toLocaleDateString('ru-RU') : 'Дата рождения не указана';
        return `<button type="button" class="eis-manage-row" style="width:100%;text-align:left;border:0;background:transparent;cursor:pointer;"
                    onclick="applyExamApplication('${app.id}')">
            <span class="eis-manage-row-info" style="padding:10px 12px;display:block;">
                <span class="eis-manage-row-name"><strong>${escapeExamText(fio)}</strong></span>
                <span class="eis-manage-row-sub">${escapeExamText(app.rank || '—')} · Д.р.: ${escapeExamText(birth)} · Допуски: ${escapeExamText(getExamApplicationAdmissions(app).map(examAdmissionLabel).join(', ') || 'не выбраны')}${app.unit ? ' · ' + escapeExamText(app.unit) : ''}</span>
            </span>
        </button>`;
    }).join('');
}

function applyExamApplication(id) {
    const app = examApplicationPickerCache.find(row => row.id === id);
    if (!app) { showToast('Заявка не найдена', 'error'); return; }
    const set = (field, value) => { const el = document.getElementById(field); if (el) el.value = value || ''; };
    set('examLastName', app.last_name);
    set('examFirstName', app.first_name);
    set('examMiddleName', app.middle_name);
    set('examBirthDate', app.birth_date);
    // Категория ТС из заявки не подставляется: по умолчанию остаётся C.
    // Один допуск ставим автоматически; при нескольких экзаменатор выбирает конкретный.
    const requestedAdmissions = getExamApplicationAdmissions(app);
    window._examApplicationAdmissions = requestedAdmissions;
    set('examAdmissionType', requestedAdmissions.length === 1 ? requestedAdmissions[0] : '');
    const admissionSelect = document.getElementById('examAdmissionType');
    if (admissionSelect) admissionSelect.disabled = requestedAdmissions.length === 0 || requestedAdmissions.length === 1;
    window._examApplicationId = app.id;
    const label = document.getElementById('examLinkedApplication');
    const admissionHint = requestedAdmissions.length > 1
        ? ` · выберите допуск: ${requestedAdmissions.map(examAdmissionLabel).join(', ')}`
        : requestedAdmissions.length === 1 ? ` · ${examAdmissionLabel(requestedAdmissions[0])}` : ' · без допусков';
    if (label) label.textContent = `Заявка: ${[app.last_name, app.first_name, app.middle_name].filter(Boolean).join(' ')}${admissionHint}`;
    const unlink = document.getElementById('examUnlinkApplication');
    if (unlink) unlink.style.display = '';
    closeExamApplicationPicker();
    generateExam();
    showToast('Данные из заявки подставлены в бланк', 'success');
}

function clearExamApplication() {
    window._examApplicationId = null;
    window._examApplicationAdmissions = null;
    const admissionSelect = document.getElementById('examAdmissionType');
    if (admissionSelect) { admissionSelect.value = ''; admissionSelect.disabled = false; }
    const label = document.getElementById('examLinkedApplication');
    if (label) label.textContent = 'Заявка не выбрана';
    const unlink = document.getElementById('examUnlinkApplication');
    if (unlink) unlink.style.display = 'none';
}

window.saveExamToArchive = saveExamToArchive;
window.loadExamForEditing = loadExamForEditing;
window.openExamApplicationPicker = openExamApplicationPicker;
window.closeExamApplicationPicker = closeExamApplicationPicker;
window.renderExamApplicationPicker = renderExamApplicationPicker;
window.applyExamApplication = applyExamApplication;
window.clearExamApplication = clearExamApplication;
