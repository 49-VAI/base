// ================================================================
// РЕЕСТР ЭКЗАМЕНАЦИОННЫХ БЛАНКОВ
// ================================================================
let examsCache = [];
let examsFiltered = [];
let currentExamFolder = '__all__';
let examFolderTargetId = null;
window.activeExamDetailId = null;

function escapeExamList(value) {
    return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function examDateRu(value) {
    if (!value) return '—';
    const parts = String(value).slice(0, 10).split('-');
    return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : value;
}

function examRegistryTime(value) {
    const match = String(value || '').trim().match(/^(\d{1,2}):(\d{2})/);
    return match ? `${match[1].padStart(2, '0')}:${match[2]}` : '';
}

function examAdmissionLabel(typeId) {
    const labels = {
        ural_4320: 'Урал-4320',
        kamaz_54901: 'КамАЗ-54901',
        kamaz_54901_trawl: 'КамАЗ-54901 (трал)',
        paz_vector_next: 'ПАЗ Вектор NEXT'
    };
    return labels[typeId] || (typeId ? String(typeId) : 'Не указан');
}

function examFolderName(row) {
    return String(row?.folder_name || '').trim();
}

function getExamFolderNames() {
    return [...new Set(examsCache.map(examFolderName).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, 'ru'));
}

function examCandidateName(row) {
    return [row.last_name, row.first_name, row.middle_name].filter(Boolean).join(' ') || 'Без ФИО';
}

function examPersonKey(row) {
    return JSON.stringify([
        String(row?.last_name || '').trim().toLocaleLowerCase('ru'),
        String(row?.first_name || '').trim().toLocaleLowerCase('ru'),
        String(row?.middle_name || '').trim().toLocaleLowerCase('ru'),
        String(row?.birth_date || '').slice(0, 10)
    ]);
}

function examResultText(result) {
    return result === 'passed' ? 'Сдал' : result === 'failed' ? 'Не сдал' : 'Нет результата';
}

function examResultBadge(result) {
    const status = result === 'passed'
        ? { text: 'СДАЛ', className: 'eis-status-valid' }
        : result === 'failed'
            ? { text: 'НЕ СДАЛ', className: 'eis-status-expired' }
            : { text: 'НЕТ РЕЗУЛЬТАТА', className: 'eis-status-info' };
    return `<span class="eis-vu-status ${status.className}">${status.text}</span>`;
}

function renderExamFolderControls() {
    const toolbar = document.getElementById('examFoldersToolbar');
    if (!toolbar) return;
    const folders = getExamFolderNames();
    const countByFolder = folder => examsCache.filter(row =>
        folder === '__unfiled__' ? !examFolderName(row) : examFolderName(row) === folder
    ).length;
    toolbar.innerHTML = [
        `<button type="button" class="exam-folder-chip ${currentExamFolder === '__all__' ? 'active' : ''}" data-exam-folder="__all__">Все экзамены <span>${examsCache.length}</span></button>`,
        `<button type="button" class="exam-folder-chip ${currentExamFolder === '__unfiled__' ? 'active' : ''}" data-exam-folder="__unfiled__">Без папки <span>${countByFolder('__unfiled__')}</span></button>`,
        ...folders.map(name => `<button type="button" class="exam-folder-chip ${currentExamFolder === name ? 'active' : ''}" data-exam-folder="${escapeExamList(name)}">📁 ${escapeExamList(name)} <span>${countByFolder(name)}</span></button>`)
    ].join('');
}

async function loadExams() {
    const container = document.getElementById('examsList');
    if (!container) return;
    container.innerHTML = '<div class="eis-loading"><div class="eis-spinner"></div><span>Загрузка экзаменов...</span></div>';
    const { data, error } = await supabaseClient.from('exam_blanks')
        .select('*').order('exam_date', { ascending: false }).order('created_at', { ascending: false });
    if (error) {
        container.innerHTML = `<div class="eis-no-results">Не удалось загрузить экзамены: ${escapeExamList(error.message)}</div>`;
        return;
    }
    examsCache = data || [];
    if (currentExamFolder !== '__all__' && currentExamFolder !== '__unfiled__' &&
        !getExamFolderNames().includes(currentExamFolder)) currentExamFolder = '__all__';
    renderExamFolderControls();
    filterExams();
}

function openExamFolderModal(id) {
    const row = examsCache.find(item => String(item.id) === String(id));
    if (!row) { showToast('Экзамен не найден', 'error'); return; }
    examFolderTargetId = row.id;
    const modal = document.getElementById('examFolderModal');
    const person = document.getElementById('examFolderCandidate');
    const select = document.getElementById('examFolderSelect');
    const newName = document.getElementById('examFolderNewName');
    if (!modal || !select || !newName) return;
    if (person) person.textContent = examCandidateName(row);
    select.innerHTML = '<option value="">Без папки</option>' + getExamFolderNames()
        .map(name => `<option value="${escapeExamList(name)}">${escapeExamList(name)}</option>`).join('');
    select.value = examFolderName(row);
    newName.value = '';
    modal.style.display = 'flex';
}

function closeExamFolderModal() {
    const modal = document.getElementById('examFolderModal');
    if (modal) modal.style.display = 'none';
    examFolderTargetId = null;
}

async function saveExamFolderAssignment(event) {
    event?.preventDefault();
    const row = examsCache.find(item => String(item.id) === String(examFolderTargetId));
    if (!row) { closeExamFolderModal(); return; }
    const select = document.getElementById('examFolderSelect');
    const newNameInput = document.getElementById('examFolderNewName');
    let folderName = String(newNameInput?.value || '').trim() || String(select?.value || '').trim();
    if (folderName.length > 80) {
        showToast('Название папки не должно превышать 80 символов', 'warning');
        return;
    }
    if (folderName) {
        const existing = getExamFolderNames().find(name => name.toLocaleLowerCase('ru') === folderName.toLocaleLowerCase('ru'));
        if (existing) folderName = existing;
    }

    const saveButton = document.getElementById('saveExamFolderBtn');
    if (saveButton) { saveButton.disabled = true; saveButton.textContent = 'Сохранение...'; }
    try {
        let query = supabaseClient.from('exam_blanks').update({ folder_name: folderName || null });
        if (row.last_name && row.first_name) {
            query = query.eq('last_name', row.last_name).eq('first_name', row.first_name);
            if (row.middle_name) query = query.eq('middle_name', row.middle_name);
            else query = query.is('middle_name', null);
            if (row.birth_date) query = query.eq('birth_date', row.birth_date);
            else query = query.is('birth_date', null);
        } else {
            query = query.eq('id', row.id);
        }
        const { data, error } = await query.select('id');
        if (error) throw error;
        if (!data?.length) throw new Error('Не удалось изменить папку. Проверьте права доступа.');
        closeExamFolderModal();
        showToast(folderName ? 'История экзаменов перемещена в папку' : 'История экзаменов убрана из папки', 'success');
        await loadExams();
    } catch (error) {
        console.error('Ошибка назначения папки экзаменов:', error);
        showToast('Не удалось сохранить папку: ' + (error?.message || 'неизвестная ошибка'), 'error');
    } finally {
        if (saveButton) { saveButton.disabled = false; saveButton.textContent = 'Сохранить'; }
    }
}

function filterExams() {
    const q = (document.getElementById('examSearch')?.value || '').trim().toLowerCase();
    const from = document.getElementById('examDateFrom')?.value || '';
    const to = document.getElementById('examDateTo')?.value || '';
    examsFiltered = examsCache.filter(row => {
        const fio = [row.last_name, row.first_name, row.middle_name].filter(Boolean).join(' ');
        const text = [fio, row.category, examAdmissionLabel(row.admission_type), examFolderName(row), row.examiner, row.plate_number, row.vehicle_make, row.vehicle_model, row.created_by_name].filter(Boolean).join(' ').toLowerCase();
        if (q && !text.includes(q)) return false;
        if (currentExamFolder === '__unfiled__' && examFolderName(row)) return false;
        if (currentExamFolder !== '__all__' && currentExamFolder !== '__unfiled__' && examFolderName(row) !== currentExamFolder) return false;
        if (from && row.exam_date < from) return false;
        if (to && row.exam_date > to) return false;
        return true;
    });
    renderExams();
}

function resetExamFilters() {
    ['examSearch', 'examDateFrom', 'examDateTo'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    filterExams();
}

function renderExams() {
    const container = document.getElementById('examsList');
    const count = document.getElementById('examsCount');
    if (!container) return;
    if (count) count.textContent = `ЗАПИСЕЙ: ${examsFiltered.length}`;
    renderExamFolderControls();
    if (!examsFiltered.length) {
        container.innerHTML = '<div class="eis-no-results"><div style="font-size:32px;margin-bottom:10px;opacity:.5;">📄</div><strong>Сохранённых экзаменов пока нет</strong><div style="margin-top:6px;color:#888;font-size:13px;">Создайте бланк и нажмите «Сохранить экзамен в раздел».</div></div>';
        return;
    }

    container.innerHTML = `<div class="exam-registry-grid">${examsFiltered.map(row => {
        const fio = examCandidateName(row);
        const vehicle = [row.vehicle_make, row.vehicle_model].filter(Boolean).join(' ') || 'ТС не указано';
        const examDate = examDateRu(row.exam_date);
        const id = escapeExamList(row.id);
        const folder = examFolderName(row);
        return `
            <article class="exam-registry-card">
                <div class="exam-registry-card-head">
                    <div class="exam-registry-card-date">
                        <span class="exam-registry-card-date-label">ЭКЗАМЕН</span>
                        <strong>${examDate}</strong>
                        ${row.exam_time ? `<span>${escapeExamList(examRegistryTime(row.exam_time))}</span>` : ''}
                    </div>
                    ${examResultBadge(row.result)}
                </div>
                <div class="exam-registry-card-person">${escapeExamList(fio)}</div>
                <div class="exam-card-meta-row">
                    <span class="exam-admission-tag">Допуск: ${escapeExamList(examAdmissionLabel(row.admission_type))}</span>
                    <span class="exam-folder-tag">${folder ? `📁 ${escapeExamList(folder)}` : 'Без папки'}</span>
                </div>
                <div class="exam-registry-card-data">
                    <div><span>Дата рождения</span><strong>${examDateRu(row.birth_date)}</strong></div>
                    <div><span>Категория ТС</span><strong>${escapeExamList(row.category || '—')}</strong></div>
                    <div><span>Транспорт</span><strong>${escapeExamList(vehicle)}</strong></div>
                    <div><span>Гос. номер</span><strong>${escapeExamList(row.plate_number || '—')}</strong></div>
                    <div class="exam-registry-card-data-wide"><span>Экзаменатор</span><strong>${escapeExamList(row.examiner || row.created_by_name || '—')}</strong></div>
                </div>
                <div class="exam-registry-card-foot">
                    <div class="exam-registry-card-points"><strong>${Number(row.total_points ?? 0)}</strong><span>штрафных баллов</span></div>
                    <div class="exam-registry-card-actions">
                        <button type="button" class="exam-registry-action exam-registry-action-folder" data-exam-action="folder" data-exam-id="${id}">Папка</button>
                        <button type="button" class="exam-registry-action exam-registry-action-view" data-exam-action="view" data-exam-id="${id}">Просмотр</button>
                        <button type="button" class="exam-registry-action exam-registry-action-edit" data-exam-action="edit" data-exam-id="${id}">Редактировать</button>
                        <button type="button" class="exam-registry-action exam-registry-action-delete" data-exam-action="delete" data-exam-id="${id}" aria-label="Удалить экзамен" title="Удалить экзамен">Удалить</button>
                    </div>
                </div>
            </article>`;
    }).join('')}</div>`;
}

async function getExamSignedUrl(path) {
    if (!path) return null;
    const { data, error } = await supabaseClient.storage.from('exam-blanks').createSignedUrl(path, 60 * 60);
    if (error) throw error;
    return data?.signedUrl || null;
}

async function openExamDetail(id) {
    const row = examsCache.find(item => item.id === id);
    if (!row) { showToast('Экзамен не найден', 'error'); return; }
    window.activeExamDetailId = id;
    const modal = document.getElementById('examDetailModal');
    const pages = document.getElementById('examDetailPages');
    const info = document.getElementById('examDetailInfo');
    document.getElementById('examDetailTitle').textContent = [row.last_name, row.first_name, row.middle_name].filter(Boolean).join(' ') || 'Экзаменационный бланк';
    document.getElementById('examDetailSubtitle').textContent = `Экзамен от ${examDateRu(row.exam_date)}${examRegistryTime(row.exam_time) ? ' в ' + examRegistryTime(row.exam_time) : ''}`;
    info.innerHTML = [
        ['ФИО', [row.last_name, row.first_name, row.middle_name].filter(Boolean).join(' ')],
        ['Дата рождения', examDateRu(row.birth_date)],
        ['Категория ТС', row.category || '—'],
        ['Допуск', examAdmissionLabel(row.admission_type)],
        ['Папка', examFolderName(row) || 'Без папки'],
        ['Трансмиссия', row.transmission || '—'],
        ['ТС', [row.vehicle_make, row.vehicle_model].filter(Boolean).join(' ') || '—'],
        ['Гос. номер', row.plate_number || '—'],
        ['Экзаменатор', row.examiner || row.created_by_name || '—'],
        ['Штрафные баллы', String(row.total_points ?? 0)],
        ['Результат', row.result === 'passed' ? 'Сдал' : 'Не сдал'],
        ['Заявка', row.application_id ? 'Экзамен заполнен из заявки' : 'Не привязан к заявке'],
        ['Сохранил', row.created_by_name || '—']
    ].map(([label, value]) => `<div class="eis-data-field" style="padding:7px 10px;border-bottom:1px dashed #e0e4e8;"><div class="eis-data-label">${escapeExamList(label)}</div><div class="eis-data-value">${escapeExamList(value || '—')}</div></div>`).join('');
    pages.innerHTML = '<div class="eis-loading"><div class="eis-spinner"></div><span>Открытие страниц...</span></div>';
    modal.style.display = 'flex';
    try {
        const [page1, page2] = await Promise.all([getExamSignedUrl(row.page1_path), getExamSignedUrl(row.page2_path)]);
        pages.innerHTML = [
            { title: 'Страница 1', url: page1 },
            { title: 'Страница 2', url: page2 }
        ].map((page, index) => page.url ? `<section style="min-width:0;"><div style="font-weight:700;margin-bottom:8px;">${page.title}</div><a href="${page.url}" target="_blank" rel="noopener"><img src="${page.url}" alt="${page.title}" style="display:block;width:100%;height:auto;border:1px solid #dfe3e8;border-radius:6px;background:#fff;"></a><div style="margin-top:8px;"><a class="eis-btn eis-btn-sm eis-btn-secondary" href="${page.url}" target="_blank" rel="noopener" download="exam_${row.id}_page${index + 1}.png">Скачать страницу</a></div></section>` : `<section><strong>${page.title}</strong><div class="eis-no-results">Файл страницы не найден</div></section>`).join('');
    } catch (error) {
        pages.innerHTML = `<div class="eis-no-results">Ошибка открытия страниц: ${escapeExamList(error.message)}</div>`;
    }
}

function editExamRecord(id) {
    if (!id) return;
    window.location.href = `exam.html?edit=${encodeURIComponent(id)}`;
}

async function deleteExamRecord(id) {
    const row = examsCache.find(item => item.id === id);
    if (!row) { showToast('Экзамен не найден', 'error'); return; }
    const fio = [row.last_name, row.first_name, row.middle_name].filter(Boolean).join(' ') || 'без ФИО';
    if (!confirm(`Удалить экзаменационный бланк кандидата «${fio}» от ${examDateRu(row.exam_date)}?

Будут удалены запись в реестре и сохранённые PNG-страницы. Действие нельзя отменить.`)) return;

    try {
        const { data, error } = await supabaseClient.from('exam_blanks').delete().eq('id', id).select('id');
        if (error) throw error;
        if (!data || !data.length) throw new Error('Запись не удалена. Проверьте права доступа.');

        if (typeof logDelete === 'function') {
            const candidateFio = [row.last_name, row.first_name, row.middle_name].filter(Boolean).join(' ');
            await logDelete('exam_delete', 'exam_blanks', id, row,
                `Удалил экзаменационный бланк ${candidateFio || 'без ФИО'} от ${examDateRu(row.exam_date)}`);
        }

        const paths = [row.page1_path, row.page2_path].filter(Boolean);
        if (paths.length) {
            const { error: storageError } = await supabaseClient.storage.from('exam-blanks').remove(paths);
            if (storageError) {
                console.warn('Не удалось удалить PNG экзамена:', storageError);
                showToast('Запись удалена, но удалить PNG-файлы не удалось: ' + storageError.message, 'warning');
            } else {
                showToast('Экзамен и его страницы удалены', 'success');
            }
        } else {
            showToast('Экзамен удалён', 'success');
        }

        if (window.activeExamDetailId === id) closeExamDetail();
        examsCache = examsCache.filter(item => item.id !== id);
        if (currentExamFolder !== '__all__' && currentExamFolder !== '__unfiled__' &&
            !getExamFolderNames().includes(currentExamFolder)) currentExamFolder = '__all__';
        filterExams();
    } catch (error) {
        console.error('Ошибка удаления экзамена:', error);
        showToast('Не удалось удалить экзамен: ' + (error?.message || 'неизвестная ошибка'), 'error');
    }
}

function closeExamDetail() {
    const modal = document.getElementById('examDetailModal');
    if (modal) modal.style.display = 'none';
    window.activeExamDetailId = null;
}

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('examsList');
    if (!container) return;

    container.addEventListener('click', event => {
        const button = event.target.closest('[data-exam-action]');
        if (!button) return;
        const id = button.dataset.examId;
        const action = button.dataset.examAction;
        if (action === 'view') openExamDetail(id);
        else if (action === 'folder') openExamFolderModal(id);
        else if (action === 'edit') editExamRecord(id);
        else if (action === 'delete') deleteExamRecord(id);
    });

    const folderModal = document.getElementById('examFolderModal');
    folderModal?.addEventListener('click', event => { if (event.target === folderModal) closeExamFolderModal(); });

    const folderForm = document.getElementById('examFolderForm');
    folderForm?.addEventListener('submit', saveExamFolderAssignment);

    const folderToolbar = document.getElementById('examFoldersToolbar');
    folderToolbar?.addEventListener('click', event => {
        const button = event.target.closest('[data-exam-folder]');
        if (!button) return;
        currentExamFolder = button.dataset.examFolder;
        filterExams();
    });

    // Событие авторизации могло произойти раньше, чем подключился обработчик.
    if (window.currentUser?.id) loadExams();
    else document.addEventListener('user-ready', loadExams, { once: true });

    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeExamDetail(); });
});

window.loadExams = loadExams;
window.filterExams = filterExams;
window.resetExamFilters = resetExamFilters;
window.renderExams = renderExams;
window.openExamDetail = openExamDetail;
window.editExamRecord = editExamRecord;
window.deleteExamRecord = deleteExamRecord;
window.closeExamDetail = closeExamDetail;
window.openExamFolderModal = openExamFolderModal;
window.closeExamFolderModal = closeExamFolderModal;
window.saveExamFolderAssignment = saveExamFolderAssignment;
