// ================================================================
// ДОБАВЛЕНИЕ ДОПУСКОВ ИЗ ВКЛАДКИ «СОЗДАТЬ ВУ»
// ================================================================

(function (global) {
    'use strict';

    const CREATE_PAGE_ROLES = ['inspector_reo', 'chief_reo', 'chief_vai'];
    const state = {
        row: null,
        baseImage: null,
        entries: [],
        existingTypes: [],
        editor: null,
        redrawToken: 0,
        previewError: null,
        searchToken: 0,
        application: null,
        pendingDecisionResolve: null,
        pendingDecisionApplication: null,
        pendingDecisionMatches: []
    };

    function escapeHtml(value) {
        return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function canUseCreateAddAdmissions() {
        const role = global.currentProfile?.role;
        if (!CREATE_PAGE_ROLES.includes(role) || !global.canManageVUAdmissions?.(role)) {
            global.showToast?.('У вашей роли нет прав на добавление допусков из этой вкладки', 'warning');
            return false;
        }
        return true;
    }

    function pickerElement(id) {
        return document.getElementById(id);
    }

    global.openCreateAddAdmissionsPicker = function () {
        if (!canUseCreateAddAdmissions()) return;
        state.application = null;
        const modal = pickerElement('createAddAdmissionsPickerModal');
        const input = pickerElement('createAddVUSearch');
        const error = pickerElement('createAddVUError');
        const title = pickerElement('createAddAdmissionsPickerTitle');
        if (title) title.textContent = 'Добавить допуски в существующее ВУ';
        if (error) error.textContent = '';
        if (input) input.value = '';
        if (modal) modal.style.display = 'flex';
        searchExistingVUs('');
        setTimeout(() => input?.focus(), 0);
    };

    // Ручной выбор ВУ нужен, когда по ФИО найдено несколько удостоверений.
    global.openExistingVUForApplication = function (application) {
        if (!canUseCreateAddAdmissions()) return false;
        state.application = application || null;
        const modal = pickerElement('createAddAdmissionsPickerModal');
        const input = pickerElement('createAddVUSearch');
        const error = pickerElement('createAddVUError');
        const title = pickerElement('createAddAdmissionsPickerTitle');
        const fio = [application?.last_name, application?.first_name, application?.middle_name].filter(Boolean).join(' ');
        if (title) title.textContent = `Выберите существующее ВУ · ${fio || 'кандидат'}`;
        if (error) error.textContent = '';
        if (input) input.value = application?.last_name || '';
        if (modal) modal.style.display = 'flex';
        searchExistingVUs(input?.value || '');
        setTimeout(() => input?.focus(), 0);
        return true;
    };

    global.closeCreateAddAdmissionsPicker = function () {
        const modal = pickerElement('createAddAdmissionsPickerModal');
        if (modal) modal.style.display = 'none';
        state.application = null;
    };

    async function searchExistingVUs(searchText) {
        const list = pickerElement('createAddVUResults');
        const error = pickerElement('createAddVUError');
        if (!list) return;
        const token = ++state.searchToken;
        list.innerHTML = '<div class="eis-loading">Загрузка удостоверений...</div>';
        if (error) error.textContent = '';

        try {
            let query = global.supabaseClient
                .from('military_ids')
                .select('id, vu_number, rank, last_name, first_name, middle_name, issue_date, expiry_date, issued_by, photo_url, photos, vehicle_admissions, status, created_at')
                .order('created_at', { ascending: false })
                .limit(60);

            if (state.application) {
                // В режиме привязки заявки показываем только ВУ кандидата с совпадающими ФИО.
                query = query.eq('last_name', state.application.last_name)
                    .eq('first_name', state.application.first_name);
            } else {
                const term = String(searchText || '').trim().replace(/[,()%_\\]/g, '');
                if (term) {
                    query = query.or(
                        `vu_number.ilike.%${term}%,last_name.ilike.%${term}%,first_name.ilike.%${term}%`
                    );
                }
            }

            const { data, error: queryError } = await query;
            if (token !== state.searchToken) return;
            if (queryError) throw new Error(queryError.message);
            renderExistingVUs(data || []);
        } catch (e) {
            if (token !== state.searchToken) return;
            list.innerHTML = '';
            if (error) error.textContent = `Не удалось загрузить ВУ: ${e.message}`;
        }
    }

    function renderExistingVUs(rows) {
        const list = pickerElement('createAddVUResults');
        if (!list) return;
        if (!rows.length) {
            list.innerHTML = '<div class="eis-no-results">Удостоверения не найдены</div>';
            return;
        }

        list.innerHTML = rows.map(row => {
            const fullName = [row.last_name, row.first_name, row.middle_name].filter(Boolean).join(' ') || 'ФИО не указано';
            const admissions = Array.isArray(row.vehicle_admissions) ? row.vehicle_admissions : [];
            const available = (global.VU_ADMISSION_TYPES || []).length - admissions.length;
            const status = row.status === 'archived' ? 'Архив' : 'Действующее';
            return `
                <div class="create-add-vu-row">
                    <div class="create-add-vu-main">
                        <strong>${escapeHtml(row.vu_number || 'Без номера')} · ${escapeHtml(fullName)}</strong>
                        <span>${escapeHtml(row.rank || 'Звание не указано')} · ${status}</span>
                        <small>Допусков: ${admissions.length}/4 · ${available > 0 ? `можно добавить: ${available}` : 'все допуски уже указаны'}</small>
                    </div>
                    <button type="button" class="eis-btn eis-btn-sm eis-btn-primary"
                            data-create-add-vu="${escapeHtml(row.id)}" ${row.status === 'archived' || (available <= 0 && !state.application) ? 'disabled' : ''}>
                        ${row.status === 'archived' ? 'В архиве' : (state.application ? 'Связать и добавить допуск' : 'Выбрать')}
                    </button>
                </div>`;
        }).join('');
    }

    async function openAdmissionsForVU(vuId, requestedTypes = []) {
        const { data: row, error } = await global.supabaseClient
            .from('military_ids').select('*').eq('id', vuId).single();
        if (error || !row) throw new Error(error?.message || 'ВУ не найдено');

        if (row.status === 'archived') {
            throw new Error('ВУ находится в архиве. Допуски в архивное удостоверение добавлять нельзя.');
        }
        const existing = Array.isArray(row.vehicle_admissions) ? row.vehicle_admissions : [];
        const existingTypes = existing.map(item => item.type);
        const available = global.VU_ADMISSION_TYPES.filter(type => !existingTypes.includes(type.id));
        if (!available.length) {
            global.showToast?.('Все четыре допуска уже указаны в этом ВУ', 'info');
            return;
        }
        const requestedSet = new Set(Array.isArray(requestedTypes) ? requestedTypes : []);
        const preselected = requestedSet.size ? available.filter(type => requestedSet.has(type.id)) : [];
        if (requestedSet.size && !preselected.length) {
            global.closeCreateAddAdmissionsPicker?.();
            global.closeApplicationPicker?.();
            global.showToast?.('Все допуски из этой заявки уже указаны в выбранном ВУ.', 'info');
            return;
        }

        const photoUrl = row.photo_url || row.photos?.vu?.[0];
        if (!photoUrl) throw new Error('У этого ВУ нет сохранённого изображения');
        const image = await global.loadVUAdmissionImage(photoUrl);
        const canvas = pickerElement('vaCanvas');
        const overlay = pickerElement('vaEditorOverlay');
        const dimensions = global.VU_ADMISSION_CANVAS;
        canvas.width = dimensions.width;
        canvas.height = dimensions.height;
        const ctx = canvas.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        global.drawVUPhotoWithBleed(ctx, image);

        state.row = row;
        state.baseImage = image;
        state.entries = preselected.map(type => {
            const entry = global.createVUAdmission(type.id);
            entry.date = new Date().toISOString().slice(0, 10);
            return entry;
        });
        state.existingTypes = existingTypes;
        state.editor = null;
        state.redrawToken = 0;
        state.previewError = null;

        global.renderVUAdmissionFields(pickerElement('vaAdmissionFields'), state.entries, {
            existingTypes,
            onChange: () => redrawAdmissionPreview(),
            onSelectSignature: typeId => state.editor?.select(typeId)
        });

        state.editor = global.bindVUSignatureEditor(
            canvas,
            overlay,
            () => state.entries,
            () => redrawAdmissionPreview()
        );
        state.editor.clear();

        const title = pickerElement('vaAdmissionTitle');
        if (title) title.textContent = `Добавление допусков · ${row.vu_number || 'ВУ'}`;
        if (preselected.length) global.showToast?.(`Из заявки отмечено допусков: ${preselected.length}`, 'info');
        const errorEl = pickerElement('vaAdmissionError');
        if (errorEl) errorEl.textContent = '';
        const modal = pickerElement('addVUVehicleAdmissionsModal');
        if (modal) modal.style.display = 'flex';
        global.closeCreateAddAdmissionsPicker();
    }

    // Добавляет к существующему ВУ все допуски, отмеченные в заявке.
    global.openRequestedAdmissionsForApplication = async function (application) {
        if (!canUseCreateAddAdmissions()) return false;
        if (!application?.vu_id) throw new Error('В заявке нет связи с ранее созданным ВУ.');
        if (application.status !== 'passed') throw new Error('Добавить допуски по заявке можно только после успешной сдачи экзаменов.');
        let requested = application.requested_admissions;
        if (typeof requested === 'string') { try { requested = JSON.parse(requested); } catch (_) { requested = [requested]; } }
        if (!Array.isArray(requested) || !requested.length) requested = application.requested_admission ? [application.requested_admission] : [];
        requested = [...new Set(requested)].filter(typeId => global.VU_ADMISSION_TYPES.some(type => type.id === typeId));
        if (!requested.length) {
            global.closeApplicationPicker?.();
            global.closeCreateAddAdmissionsPicker?.();
            global.showToast?.('В заявке не выбраны дополнительные допуски. Связь с ВУ сохранена.', 'info');
            return true;
        }
        await openAdmissionsForVU(application.vu_id, requested);
        global.closeApplicationPicker?.();
        return true;
    };

    global.openRequestedAdmissionForApplication = global.openRequestedAdmissionsForApplication;

    async function openAdmissionFlowForApplication(application) {
        let ids = application?.requested_admissions;
        if (typeof ids === 'string') { try { ids = JSON.parse(ids); } catch (_) { ids = [ids]; } }
        if (!Array.isArray(ids) || !ids.length) ids = application?.requested_admission ? [application.requested_admission] : [];
        if (ids.length || application?.vu_id) return global.openRequestedAdmissionsForApplication(application);
        return false;
    }

    async function linkApplicationToVU(application, row) {
        const { data: before } = await global.supabaseClient.from('vu_applications')
            .select('*').eq('id', application.id).maybeSingle();
        const { data: linked, error } = await global.supabaseClient.from('vu_applications')
            .update({ vu_id: String(row.id), vu_number: row.vu_number || null, updated_at: new Date().toISOString() })
            .eq('id', application.id).select('*').maybeSingle();
        if (error) {
            if (/vu_id|column/i.test(error.message || '')) {
                throw new Error(`${error.message}. Выполните SQL-миграцию supabase_migration_exam_admissions_folders.sql.`);
            }
            throw new Error(error.message);
        }
        const result = linked || { ...application, vu_id: String(row.id), vu_number: row.vu_number || null };
        if (typeof global.logUpdate === 'function') {
            await global.logUpdate('vu_application_link', 'vu_applications', application.id, before || application, result, {
                summary_prefix: `Связал заявку с существующим ВУ ${row.vu_number || ''}`,
                vu_number: row.vu_number || null,
                military_id: String(row.id)
            });
        }
        return result;
    }

    function settleExistingVUDecision(value) {
        const resolver = state.pendingDecisionResolve;
        state.pendingDecisionResolve = null;
        state.pendingDecisionApplication = null;
        state.pendingDecisionMatches = [];
        const modal = pickerElement('existingVUDecisionModal');
        if (modal) modal.style.display = 'none';
        if (resolver) resolver(value);
    }

    global.cancelExistingVUDecision = function () {
        settleExistingVUDecision(true);
    };

    global.chooseCreateNewVUFromApplication = function () {
        settleExistingVUDecision(false);
    };

    function askExistingVUDecision(application, matches) {
        const modal = pickerElement('existingVUDecisionModal');
        const list = pickerElement('existingVUDecisionList');
        if (!modal || !list) throw new Error('Не найдено окно выбора существующего ВУ');
        state.pendingDecisionApplication = application;
        state.pendingDecisionMatches = matches;
        list.innerHTML = matches.map(row => {
            const fullName = [row.last_name, row.first_name, row.middle_name].filter(Boolean).join(' ');
            const archived = row.status === 'archived';
            const admissions = Array.isArray(row.vehicle_admissions) ? row.vehicle_admissions : [];
            return `<div class="create-add-vu-row">
                <div class="create-add-vu-main">
                    <strong>${escapeHtml(row.vu_number || 'Без номера')} · ${escapeHtml(fullName)}</strong>
                    <span>${escapeHtml(row.rank || 'Звание не указано')} · ${archived ? 'Архив' : 'Действующее'}</span>
                    <small>Допусков: ${admissions.length}/4</small>
                </div>
                <button type="button" class="eis-btn eis-btn-sm eis-btn-primary"
                        data-existing-vu-id="${escapeHtml(row.id)}" ${archived ? 'disabled' : ''}>
                    ${archived ? 'В архиве' : 'Изменить это ВУ'}
                </button>
            </div>`;
        }).join('');
        modal.style.display = 'flex';
        return new Promise(resolve => { state.pendingDecisionResolve = resolve; });
    }

    // Проверяет все удостоверения кандидата до подстановки заявки в форму.
    global.resolveApplicationExistingVU = async function (application) {
        if (!canUseCreateAddAdmissions()) return true;
        if (application?.status !== 'passed') throw new Error('Создать ВУ или добавить допуск можно только после успешной сдачи экзамена.');

        const { data, error } = await global.supabaseClient.from('military_ids')
            .select('id, vu_number, rank, last_name, first_name, middle_name, status, vehicle_admissions, created_at')
            .ilike('last_name', application.last_name)
            .ilike('first_name', application.first_name)
            .order('created_at', { ascending: false })
            .limit(60);
        if (error) throw new Error(`Не удалось проверить существующие ВУ: ${error.message}`);
        const norm = value => String(value || '').trim().toLocaleLowerCase('ru');
        const wantedMiddle = norm(application.middle_name);
        const matches = (data || []).filter(row => norm(row.middle_name) === wantedMiddle);
        if (!matches.length) return false;

        return await askExistingVUDecision(application, matches);
    };

    async function chooseExistingVUForApplication(vuId) {
        const application = state.pendingDecisionApplication;
        const row = state.pendingDecisionMatches.find(item => String(item.id) === String(vuId));
        if (!application || !row) return;
        if (row.status === 'archived') {
            global.showToast?.('К этому ВУ нельзя добавлять допуски: оно находится в архиве.', 'warning');
            return;
        }
        const resolver = state.pendingDecisionResolve;
        state.pendingDecisionResolve = null;
        state.pendingDecisionApplication = null;
        state.pendingDecisionMatches = [];
        const modal = pickerElement('existingVUDecisionModal');
        if (modal) modal.style.display = 'none';
        try {
            const linked = await linkApplicationToVU(application, row);
            await openAdmissionFlowForApplication(linked);
            global.showToast?.(`Выбрано существующее ВУ ${row.vu_number || ''}`, 'success');
            resolver?.(true);
        } catch (error) {
            resolver?.(true);
            global.showToast?.('Не удалось изменить существующее ВУ: ' + (error.message || error), 'error');
        }
    }

    async function redrawAdmissionPreview() {
        const canvas = pickerElement('vaCanvas');
        if (!canvas || !state.baseImage) return;
        const token = ++state.redrawToken;
        state.previewError = null;

        const previewCanvas = document.createElement('canvas');
        previewCanvas.width = global.VU_ADMISSION_CANVAS.width;
        previewCanvas.height = global.VU_ADMISSION_CANVAS.height;
        const previewCtx = previewCanvas.getContext('2d');
        previewCtx.fillStyle = '#ffffff';
        previewCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
        global.drawVUPhotoWithBleed(previewCtx, state.baseImage);

        try {
            await global.drawVUAdmissions(previewCtx, state.entries);
            if (token !== state.redrawToken) return;
            const ctx = canvas.getContext('2d');
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(previewCanvas, 0, 0);
        } catch (e) {
            if (token === state.redrawToken) state.previewError = e.message || 'Ошибка отрисовки допусков';
            console.error('[create add VU admissions] preview:', e);
        }
        state.editor?.redraw();
    }

    global.closeCreateAddVUVehicleAdmissions = function () {
        const modal = pickerElement('addVUVehicleAdmissionsModal');
        if (modal) modal.style.display = 'none';
        state.row = null;
        state.baseImage = null;
        state.entries = [];
        state.existingTypes = [];
        state.editor = null;
        state.redrawToken++;
        state.previewError = null;
    };

    global.saveCreateAddVUVehicleAdmissions = async function () {
        if (!canUseCreateAddAdmissions()) return;
        if (global.blockWrite?.('сохранять новые допуски к ВУ')) return;
        const row = state.row;
        if (!row) return;

        const errors = global.validateVUAdmissions(state.entries);
        if (!state.entries.length) errors.unshift('Выберите хотя бы один новый допуск.');
        if (errors.length) {
            const errorEl = pickerElement('vaAdmissionError');
            if (errorEl) errorEl.textContent = errors[0];
            global.showToast?.(errors[0], 'warning');
            return;
        }

        const button = pickerElement('vaAdmissionSaveBtn');
        const errorEl = pickerElement('vaAdmissionError');
        if (button) { button.disabled = true; button.textContent = 'Сохранение...'; }
        if (errorEl) errorEl.textContent = '';

        try {
            await redrawAdmissionPreview();
            if (state.previewError) throw new Error(state.previewError);
            const uploadedAdmissions = await global.uploadVUAdmissionSignatures(
                state.entries, row.vu_number, row.last_name
            );
            const newPhotoUrl = await global.uploadVUCanvasImage(
                pickerElement('vaCanvas'), row.vu_number, row.last_name
            );
            const oldPhotos = row.photos && typeof row.photos === 'object' ? row.photos : {};
            const newPhotos = { ...oldPhotos, vu: [newPhotoUrl] };
            const allAdmissions = [
                ...(Array.isArray(row.vehicle_admissions) ? row.vehicle_admissions : []),
                ...uploadedAdmissions
            ];
            const { error } = await global.supabaseClient
                .from('military_ids')
                .update({
                    photo_url: newPhotoUrl,
                    photos: newPhotos,
                    vehicle_admissions: allAdmissions,
                    updated_at: new Date().toISOString()
                })
                .eq('id', row.id);
            if (error) throw new Error(error.message);

            const { data: after } = await global.supabaseClient
                .from('military_ids').select('*').eq('id', row.id).single();
            if (typeof global.logUpdate === 'function') {
                const addedForLog = uploadedAdmissions.map(item => ({
                    type: item.type,
                    date: item.date || ''
                }));
                const fio = [row.last_name, row.first_name, row.middle_name].filter(Boolean).join(' ');
                const addedLabels = addedForLog.map(item => {
                    const title = global.getVUAdmissionTypeTitle?.(item.type) || item.type;
                    return `${title}${item.date ? ` (${item.date})` : ''}`;
                });
                await global.logUpdate('vu_admission_add', 'military_ids', row.id, row, after || {
                    ...row, photo_url: newPhotoUrl, photos: newPhotos, vehicle_admissions: allAdmissions
                }, {
                    summary_prefix: `Добавил допуски к ВУ ${row.vu_number || ''}${fio ? ` (${fio})` : ''}: ${addedLabels.join(', ')}`,
                    vu_number: row.vu_number || null,
                    target_fio: fio || null,
                    admissions_added: addedForLog
                });
            }

            const number = row.vu_number || '';
            global.closeCreateAddVUVehicleAdmissions();
            global.showToast?.(`Допуски к ВУ ${number} добавлены`, 'success');
        } catch (e) {
            console.error('[create add VU admissions] save:', e);
            if (errorEl) errorEl.textContent = e.message || 'Не удалось сохранить изменения';
            global.showToast?.('Не удалось сохранить допуски: ' + e.message, 'error');
        } finally {
            if (button) { button.disabled = false; button.textContent = 'Сохранить изменения ВУ'; }
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        const search = pickerElement('createAddVUSearch');
        const results = pickerElement('createAddVUResults');
        let debounceTimer = null;
        search?.addEventListener('input', () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => searchExistingVUs(search.value), 250);
        });
        pickerElement('existingVUDecisionList')?.addEventListener('click', event => {
            const button = event.target.closest('[data-existing-vu-id]');
            if (button && !button.disabled) chooseExistingVUForApplication(button.dataset.existingVuId);
        });
        results?.addEventListener('click', async event => {
            const button = event.target.closest('[data-create-add-vu]');
            if (!button) return;
            button.disabled = true;
            try {
                if (state.application) {
                    const application = state.application;
                    const { data: row, error } = await global.supabaseClient.from('military_ids')
                        .select('*').eq('id', button.dataset.createAddVu).single();
                    if (error || !row) throw new Error(error?.message || 'ВУ не найдено');
                    const linked = await linkApplicationToVU(application, row);
                    global.closeCreateAddAdmissionsPicker();
                    await openAdmissionFlowForApplication(linked);
                    global.showToast?.(`Заявка связана с ВУ ${row.vu_number || ''}`, 'success');
                } else {
                    await openAdmissionsForVU(button.dataset.createAddVu);
                }
            } catch (e) {
                const error = pickerElement('createAddVUError');
                if (error) error.textContent = e.message || 'Не удалось открыть ВУ';
                global.showToast?.('Не удалось связать заявку с ВУ: ' + (e.message || e), 'error');
                button.disabled = false;
            }
        });
    });
})(window);
