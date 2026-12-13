// ================================================================
// ЗАЯВКИ НА СДАЧУ ВУ — СТОРОНА ВАИ
// ВАИ видит «Кто изменил», НЕ видит «Подал»
// ================================================================

const APP_STATUS_LABELS = {
    pending: { text: 'ОЖИДАЕТ', class: 'eis-status-expiring' },
    conducted: { text: 'ПРОВЕДЕНО', class: 'eis-status-info' },
    passed: { text: 'СДАЛ', class: 'eis-status-valid' },
    failed: { text: 'НЕ СДАЛ', class: 'eis-status-expired' },
    cancelled: { text: 'ОТМЕНЕНО', class: 'eis-status-archived' }
};

const APP_ADMISSION_LABELS = {
    ural_4320: 'Урал-4320',
    kamaz_54901: 'КамАЗ-54901',
    kamaz_54901_trawl: 'КамАЗ-54901 (трал)',
    paz_vector_next: 'ПАЗ Вектор NEXT'
};

function getApplicationAdmissionLabel(typeId) {
    return APP_ADMISSION_LABELS[typeId] || (typeId ? String(typeId) : 'Не выбран');
}

function getApplicationAdmissions(app) {
    let values = app?.requested_admissions;
    if (typeof values === 'string') {
        try { values = JSON.parse(values); } catch (_) { values = [values]; }
    }
    if (!Array.isArray(values) || !values.length) values = app?.requested_admission ? [app.requested_admission] : [];
    return [...new Set(values.map(value => String(value || '').trim()))]
        .filter(value => Object.prototype.hasOwnProperty.call(APP_ADMISSION_LABELS, value));
}

function getApplicationAdmissionsLabel(app) {
    const values = getApplicationAdmissions(app);
    return values.length ? values.map(getApplicationAdmissionLabel).join(', ') : 'Не выбраны';
}

let applicationsCache = [];
let applicationsFiltered = [];
let currentApplication = null;
let currentApplicationsView = 'active';

function escapeHtmlApp(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderAppStatusBadge(status) {
    const s = APP_STATUS_LABELS[status] || APP_STATUS_LABELS.pending;
    return `<span class="eis-vu-status ${s.class}">${s.text}</span>`;
}

function canChangeApplicationStatus() {
    return ['inspector_odps', 'inspector_reo', 'chief_odps', 'chief_reo', 'chief_cuipp', 'chief_vai']
        .includes(window.currentProfile?.role);
}

function canDeleteApplication() {
    return ['chief_odps', 'chief_reo', 'chief_cuipp', 'chief_vai'].includes(window.currentProfile?.role);
}

// Архив заявок доступен инспектору РЭО и руководству РЭО/ВАИ.
function canArchiveApplication() {
    return ['inspector_reo', 'chief_reo', 'chief_vai'].includes(window.currentProfile?.role);
}

function shortNameApp(fullName) {
    if (!fullName) return '';
    const parts = String(fullName).trim().split(/\s+/);
    if (!parts.length) return '';
    const last = parts[0];
    const ini = [];
    if (parts[1]) ini.push(parts[1][0].toUpperCase() + '.');
    if (parts[2]) ini.push(parts[2][0].toUpperCase() + '.');
    return ini.length ? `${last} ${ini.join('')}` : last;
}

function displayCurrentUserApp() {
    const p = window.currentProfile;
    if (!p) return 'Неизвестно';
    return [p.rank, shortNameApp(p.full_name)].filter(Boolean).join(' ').trim()
        || p.username || 'Неизвестно';
}

function formatDateTimeApp(iso) {
    if (!iso) return '—';
    try {
        return new Date(iso).toLocaleString('ru-RU', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    } catch (e) { return iso; }
}

// ---------- ЗАГРУЗКА ----------
async function loadApplications() {
    const container = document.getElementById('appResults');
    if (!container) return;
    container.innerHTML = `<div class="eis-loading"><div class="eis-spinner"></div><span>Загрузка...</span></div>`;

    const { data, error } = await supabaseClient
        .from('vu_applications')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        container.innerHTML = `<div class="eis-no-results">Ошибка: ${escapeHtmlApp(error.message)}</div>`;
        return;
    }

    applicationsCache = data || [];
    updateAppStats();
    applyAppFilters();
}

function updateAppStats() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const active = applicationsCache.filter(a => !a.is_archived);
    set('appStatTotal', active.length);
    set('appStatPending', active.filter(a => a.status === 'pending').length);
    set('appStatConducted', active.filter(a => a.status === 'conducted').length);
    set('appStatPassed', active.filter(a => a.status === 'passed').length);
    set('appStatFailed', active.filter(a => a.status === 'failed').length);
}

// ---------- ПРЕДСТАВЛЕНИЯ: АКТИВНЫЕ / АРХИВ ----------
function setApplicationsView(view) {
    currentApplicationsView = view === 'archive' ? 'archive' : 'active';
    document.querySelectorAll('[data-app-view]').forEach(button => {
        button.classList.toggle('active', button.dataset.appView === currentApplicationsView);
    });
    const title = document.getElementById('applicationsPanelTitle');
    if (title) title.textContent = currentApplicationsView === 'archive' ? 'Архив заявок' : 'Активные заявки';
    applyAppFilters();
}

// ---------- ФИЛЬТРЫ ----------
function filterAppsByStatus(status) {
    if (currentApplicationsView !== 'active') setApplicationsView('active');
    const el = document.getElementById('appFilterStatus');
    if (el) el.value = status;
    applyAppFilters();
}

function applyAppFilters() {
    const q = (document.getElementById('appSearchQuery')?.value || '').toLowerCase().trim();
    const status = document.getElementById('appFilterStatus')?.value || '';
    const from = document.getElementById('appFilterDateFrom')?.value || '';
    const to = document.getElementById('appFilterDateTo')?.value || '';

    applicationsFiltered = applicationsCache.filter(a => {
        if (Boolean(a.is_archived) !== (currentApplicationsView === 'archive')) return false;
        if (status && a.status !== status) return false;
        if (q) {
            const fio = [a.last_name, a.first_name, a.middle_name].filter(Boolean).join(' ');
            const hay = [fio, a.unit, a.rank, a.birth_date, getApplicationAdmissionsLabel(a)].filter(Boolean).join(' ').toLowerCase();
            if (!hay.includes(q)) return false;
        }
        if (from && a.created_at && a.created_at.slice(0, 10) < from) return false;
        if (to && a.created_at && a.created_at.slice(0, 10) > to) return false;
        return true;
    });

    renderApplicationsTable();
}

function resetAppFilters() {
    ['appSearchQuery', 'appFilterStatus', 'appFilterDateFrom', 'appFilterDateTo'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    applyAppFilters();
}

// ---------- ТАБЛИЦА ----------
function renderApplicationsTable() {
    const container = document.getElementById('appResults');
    const countEl = document.getElementById('appResultsCount');
    if (!container) return;

    const archiveView = currentApplicationsView === 'archive';
    if (countEl) countEl.textContent = `ЗАПИСЕЙ: ${applicationsFiltered.length}`;

    if (!applicationsFiltered.length) {
        container.innerHTML = `<div class="eis-no-results">
            <div style="font-size:32px;margin-bottom:12px;opacity:.5;">📭</div>
            <div style="font-weight:700;">${archiveView ? 'В архиве пока нет заявок' : 'Заявок не найдено'}</div>
        </div>`;
        return;
    }

    let html = '<div class="eis-admin-table-wrap"><table class="eis-admin-table"><thead><tr>';
    html += '<th>Дата заявки</th><th>ФИО</th><th>Дата рождения</th><th>Звание</th><th>Категории</th><th>Допуски к сдаче</th><th>Подразделение</th><th>Статус</th>';
    if (archiveView) html += '<th>Дата архива</th><th>Поместил в архив</th>';
    else html += '<th>Изменил</th>';
    html += '<th></th></tr></thead><tbody>';

    applicationsFiltered.forEach(a => {
        const fio = [a.last_name, a.first_name, a.middle_name].filter(Boolean).join(' ') || '—';
        const date = a.created_at ? new Date(a.created_at).toLocaleDateString('ru-RU') : '—';
        const archivedDate = a.archived_at ? formatDateTimeApp(a.archived_at) : '—';
        const cats = (a.open_categories || '').split(',').filter(Boolean).join(', ') || '—';
        html += `<tr>
            <td data-label="Дата">${date}</td>
            <td data-label="ФИО"><strong>${escapeHtmlApp(fio)}</strong></td>
            <td data-label="Дата рождения">${a.birth_date ? new Date(a.birth_date + 'T00:00:00').toLocaleDateString('ru-RU') : '—'}</td>
            <td data-label="Звание">${escapeHtmlApp(a.rank || '—')}</td>
            <td data-label="Категории">${escapeHtmlApp(cats)}</td>
            <td data-label="Допуски к сдаче"><strong>${escapeHtmlApp(getApplicationAdmissionsLabel(a))}</strong></td>
            <td data-label="Подразделение">${escapeHtmlApp(a.unit || '—')}</td>
            <td data-label="Статус">${renderAppStatusBadge(a.status)}</td>
            ${archiveView
                ? `<td data-label="Дата архива">${escapeHtmlApp(archivedDate)}</td><td data-label="Поместил в архив">${escapeHtmlApp(a.archived_by_name || '—')}</td>`
                : `<td data-label="Изменил">${escapeHtmlApp(a.status_changed_by_name || '—')}</td>`}
            <td><button class="eis-btn eis-btn-sm eis-btn-secondary" onclick="openAppDetail('${a.id}')">Открыть</button></td>
        </tr>`;
    });
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

// ---------- ДЕТАЛИ ----------
function openAppDetail(id) {
    const app = applicationsCache.find(a => a.id === id);
    if (!app) { showToast('Заявка не найдена', 'error'); return; }
    currentApplication = app;

    const fio = [app.last_name, app.first_name, app.middle_name].filter(Boolean).join(' ') || '—';
    document.getElementById('appDetailTitle').textContent = 'Заявка — ' + fio;
    document.getElementById('appDetailSubtitle').textContent =
        app.created_at ? 'от ' + formatDateTimeApp(app.created_at) : '';
    document.getElementById('appDetailStatusBadge').innerHTML = renderAppStatusBadge(app.status);

    const cats = (app.open_categories || '').split(',').filter(Boolean).join(', ') || '—';
    const fields = [
        ['ФИО', fio],
        ['Дата рождения', app.birth_date ? new Date(app.birth_date + 'T00:00:00').toLocaleDateString('ru-RU') : '—'],
        ['Звание', app.rank || '—'],
        ['Открытые категории', cats],
        ['Допуски, на которые записан кандидат', getApplicationAdmissionsLabel(app)],
        ['Серия и номер ВУ', app.vu_number || '—'],
        ['Подразделение', app.unit || '—'],
        ['Вид службы', app.service_type === 'srochnaya' ? 'Срочная'
            : app.service_type === 'kontraktnaya' ? 'Контрактная' : '—'],
        ['Комментарий ВТО', app.notes || '—'],
        ['Примечание ВАИ', app.status_notes || '—'],
        ['Кто изменил статус', app.status_changed_by_name || '—'],
        ['Статус изменён', app.status_changed_at ? formatDateTimeApp(app.status_changed_at) : '—'],
        ['Созданное ВУ', app.vu_number ? app.vu_number : (app.vu_id ? 'ВУ связано с заявкой' : 'Не создано')],
        ['Состояние архива', app.is_archived ? 'В архиве' : 'Активная заявка'],
        ['Дата помещения в архив', app.archived_at ? formatDateTimeApp(app.archived_at) : '—'],
        ['Поместил в архив', app.archived_by_name || '—']
    ];

    document.getElementById('appDetailFields').innerHTML = fields.map(([l, v]) => `
        <div class="eis-data-field" style="border-bottom:1px dashed #e0e4e8; padding:8px 0;">
            <div class="eis-data-label">${escapeHtmlApp(l)}</div>
            <div class="eis-data-value">${escapeHtmlApp(v)}</div>
        </div>
    `).join('');

    document.getElementById('appStatusNotes').value = app.status_notes || '';

    const actions = document.getElementById('appDetailActions');
    actions.style.display = canChangeApplicationStatus() && !app.is_archived ? '' : 'none';
    document.getElementById('appDeleteBtn').style.display = canDeleteApplication() ? '' : 'none';
    document.getElementById('appArchiveBtn').style.display = canArchiveApplication() && !app.is_archived ? '' : 'none';
    document.getElementById('appRestoreBtn').style.display = canArchiveApplication() && !!app.is_archived ? '' : 'none';

    document.getElementById('appDetailModal').style.display = 'flex';
}

function closeAppDetail() {
    document.getElementById('appDetailModal').style.display = 'none';
    currentApplication = null;
}

// ---------- СМЕНА СТАТУСА ----------
async function setApplicationStatus(status) {
    if (!currentApplication) return;
    if (!canChangeApplicationStatus()) { showToast('Нет прав', 'warning'); return; }
    if (currentApplication.is_archived) { showToast('Сначала достаньте заявку из архива', 'warning'); return; }

    const label = APP_STATUS_LABELS[status]?.text || status;
    const notes = document.getElementById('appStatusNotes').value.trim();

    const ok = await showConfirm({
        title: 'Изменение статуса',
        message: `Установить статус «${label}»?`,
        confirmText: 'Установить', type: 'default'
    });
    if (!ok) return;

    const payload = {
        status,
        status_notes: notes || null,
        status_changed_by: window.currentUser?.id || null,
        status_changed_by_name: displayCurrentUserApp(),
        status_changed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };

    const { error } = await supabaseClient
        .from('vu_applications').update(payload).eq('id', currentApplication.id);

    if (error) { showToast('Ошибка: ' + error.message, 'error'); return; }

    if (typeof logAction === 'function') {
        await logAction('vu_application_status', 'vu_applications', currentApplication.id, {
            kind: 'update',
            summary: `Изменил статус заявки ${currentApplication.last_name} ${currentApplication.first_name} → ${label}`,
            changes: [{ field: 'status', from: currentApplication.status, to: status }],
            changed_count: 1
        });
    }

    showToast(`Статус изменён на «${label}»`, 'success');
    closeAppDetail();
    await loadApplications();
}

// ---------- АРХИВ / ВОЗВРАТ ИЗ АРХИВА ----------
async function changeApplicationArchiveState(archive) {
    if (!currentApplication) return;
    if (!canArchiveApplication()) { showToast('Нет прав на управление архивом', 'warning'); return; }
    if (!!currentApplication.is_archived === archive) return;

    const fio = [currentApplication.last_name, currentApplication.first_name, currentApplication.middle_name]
        .filter(Boolean).join(' ') || 'заявку';
    const ok = await showConfirm({
        title: archive ? 'Перемещение в архив' : 'Возврат из архива',
        message: archive ? `Переместить заявку ${fio} в архив?` : `Достать заявку ${fio} из архива?`,
        confirmText: archive ? 'В архив' : 'Достать',
        type: 'default'
    });
    if (!ok) return;

    const now = new Date().toISOString();
    const payload = archive ? {
        is_archived: true,
        archived_at: now,
        archived_by: window.currentUser?.id || window.currentProfile?.id || null,
        archived_by_name: displayCurrentUserApp(),
        updated_at: now
    } : {
        is_archived: false,
        archived_at: null,
        archived_by: null,
        archived_by_name: null,
        updated_at: now
    };

    const { error } = await supabaseClient
        .from('vu_applications')
        .update(payload)
        .eq('id', currentApplication.id)
        .select('id')
        .single();

    if (error) {
        showToast('Не удалось изменить архив: ' + error.message, 'error');
        return;
    }

    if (typeof logAction === 'function') {
        await logAction(archive ? 'vu_application_archive' : 'vu_application_restore', 'vu_applications', currentApplication.id, {
            kind: 'update',
            summary: `${archive ? 'Поместил в архив' : 'Достал из архива'} заявку ${fio}`,
            changes: [{ field: 'is_archived', from: !archive, to: archive }],
            changed_count: 1
        });
    }

    showToast(archive ? 'Заявка помещена в архив' : 'Заявка возвращена из архива', 'success');
    currentApplicationsView = archive ? 'archive' : 'active';
    closeAppDetail();
    await loadApplications();
    setApplicationsView(currentApplicationsView);
}

async function archiveApplication() {
    await changeApplicationArchiveState(true);
}

async function restoreApplication() {
    await changeApplicationArchiveState(false);
}

// ---------- УДАЛЕНИЕ ----------
async function deleteApplication() {
    if (!currentApplication) return;
    if (!canDeleteApplication()) { showToast('Нет прав на удаление', 'warning'); return; }

    const fio = [currentApplication.last_name, currentApplication.first_name].filter(Boolean).join(' ');
    const ok = await showConfirm({
        title: 'Удаление заявки',
        message: `Удалить заявку ${fio}?`,
        confirmText: 'Удалить', type: 'danger'
    });
    if (!ok) return;

    const { error } = await supabaseClient
        .from('vu_applications').delete().eq('id', currentApplication.id);
    if (error) { showToast('Ошибка: ' + error.message, 'error'); return; }

    if (typeof logDelete === 'function') {
        await logDelete('vu_application_delete', 'vu_applications', currentApplication.id,
            currentApplication, `Удалил заявку на ВУ ${fio}`);
    } else if (typeof logAction === 'function') {
        await logAction('vu_application_delete', 'vu_applications', currentApplication.id, {
            kind: 'delete', summary: `Удалил заявку на ВУ ${fio}`
        });
    }

    showToast('Заявка удалена', 'success');
    closeAppDetail();
    await loadApplications();
}

// ---------- ИНИЦИАЛИЗАЦИЯ ----------
document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('appResults')) return;

    document.addEventListener('user-ready', () => loadApplications(), { once: true });

    ['appSearchQuery', 'appFilterStatus', 'appFilterDateFrom', 'appFilterDateTo'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', applyAppFilters);
            el.addEventListener('change', applyAppFilters);
        }
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeAppDetail();
    });
});

window.loadApplications = loadApplications;
window.applyAppFilters = applyAppFilters;
window.resetAppFilters = resetAppFilters;
window.filterAppsByStatus = filterAppsByStatus;
window.setApplicationsView = setApplicationsView;
window.openAppDetail = openAppDetail;
window.closeAppDetail = closeAppDetail;
window.setApplicationStatus = setApplicationStatus;
window.archiveApplication = archiveApplication;
window.restoreApplication = restoreApplication;
window.deleteApplication = deleteApplication;