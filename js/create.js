// ================================================================
// СОЗДАНИЕ ВУ — генерация + сохранение в Supabase
// ================================================================

const VU_CONFIG = {
    canvasWidth: 1215,
    canvasHeight: 892,
    background: 'backgrounds/vu_base.png',
    rankPhotos: {
        'Гвардии рядовой': 'backgrounds/ranks/ryadovoy.png',
        'Гвардии ефрейтор': 'backgrounds/ranks/efreytor.png',
        'Гвардии мл. сержант': 'backgrounds/ranks/mladshiy_serzhant.png',
        'Гвардии сержант': 'backgrounds/ranks/serzhant.png',
        'Гвардии ст. сержант': 'backgrounds/ranks/starshiy_serzhant.png',
        'Гвардии старшина': 'backgrounds/ranks/starshina.png',
        'Гвардии прапорщик': 'backgrounds/ranks/praporshchik.png',
        'Гвардии ст. прапорщик': 'backgrounds/ranks/starshiy_praporshchik.png',
        'Гвардии лейтенант': 'backgrounds/ranks/leytenant.png',
        'Гвардии ст. лейтенант': 'backgrounds/ranks/starshiy_leytenant.png',
        'Гвардии капитан': 'backgrounds/ranks/kapitan.png',
        'Гвардии майор': 'backgrounds/ranks/mayor.png'
    },
    serviceStamps: {
        'srochnaya': 'backgrounds/stamp_srochnaya.png',
        'kontraktnaya': 'backgrounds/stamp_kontraktnaya.png'
    },
    vaiStamp: 'backgrounds/vai_stamp.png',
    chiefSignature: 'backgrounds/chief_signature.png',
    photoRect: { x: 53, y: 381, w: 235, h: 313 },
    stampRect: { x: 221, y: 605, w: 135, h: 135 },
    signatureRect: { x: 200, y: 765, w: 212, h: 74 },
    serviceStampRect: { x: 371, y: 616, w: 216, h: 78 },
    stampAngleMin: -40,
    stampAngleMax: 40,
    serviceStampAngleMin: -7,
    serviceStampAngleMax: 10
};

let createVUAdmissions = [];
let createVUAdmissionEditor = null;
let createVUGeneration = 0;
let createVUAdmissionRenderError = null;


function renderCreateVUAdmissionFields() {
    const fields = document.getElementById('createVehicleAdmissionFields');
    if (!fields || typeof globalThis.renderVUAdmissionFields !== 'function') return;
    globalThis.renderVUAdmissionFields(fields, createVUAdmissions, {
        onChange: () => { generateVU(); },
        onSelectSignature: typeId => createVUAdmissionEditor?.select(typeId)
    });
}

// Переносит все допуски из заявки в новое ВУ. Пустой список означает ВУ без допусков.
window.setCreateVUAdmissionFromApplication = function (typeIds, defaultDate) {
    const requested = Array.isArray(typeIds) ? typeIds : (typeIds ? [typeIds] : []);
    const validIds = [...new Set(requested)].filter(typeId =>
        Array.isArray(window.VU_ADMISSION_TYPES) && window.VU_ADMISSION_TYPES.some(type => type.id === typeId));
    createVUAdmissions = validIds.map(typeId => {
        const entry = window.createVUAdmission(typeId);
        entry.date = defaultDate || document.getElementById('createIssueDate')?.value || '';
        return entry;
    });
    renderCreateVUAdmissionFields();
    generateVU();
    return true;
};

function fitText(ctx, text, x, y, maxWidth, initialSize, fontFamily, fontWeight, color, align = 'left', fontStyle = 'normal') {
    if (!text || text.trim() === '') return;

    let fontSize = initialSize;
    ctx.textAlign = align;
    ctx.textBaseline = 'bottom';

    do {
        ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px "${fontFamily}"`;
        const metrics = ctx.measureText(text);
        if (metrics.width <= maxWidth) break;
        fontSize -= 1;
    } while (fontSize > 8);

    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
}

function getStampAngle(seed, minDeg, maxDeg) {
    const str = String(seed || '');
    let h = 0;
    for (let i = 0; i < str.length; i++) {
        h = ((h << 5) - h) + str.charCodeAt(i);
        h |= 0;
    }
    const t = Math.abs(Math.sin(h) * 10000) % 1;
    return (minDeg + t * (maxDeg - minDeg)) * Math.PI / 180;
}

function drawRotatedImage(ctx, img, cx, cy, w, h, angleRad, alpha = 1) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.translate(cx, cy);
    ctx.rotate(angleRad);
    if (alpha !== 1) ctx.globalAlpha = alpha;

    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
}

async function generateVU() {
    const generation = ++createVUGeneration;
    createVUAdmissionRenderError = null;
    const canvas = document.getElementById('vuCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const artboard = VU_ADMISSION_CANVAS || { width: 1215, height: 892, cardWidth: 1215, cardHeight: 892, offsetX: 0, offsetY: 0 };
    if (canvas.width !== artboard.width) canvas.width = artboard.width;
    if (canvas.height !== artboard.height) canvas.height = artboard.height;
    const { cardWidth, cardHeight, offsetX, offsetY } = artboard;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const vuNumber = document.getElementById('createVUNumber').value.trim();
    const rank = document.getElementById('createRank').value;
    const serviceType = document.getElementById('createServiceType')?.value || '';
    const lastName = document.getElementById('createLastName').value.trim();
    const firstName = document.getElementById('createFirstName').value.trim();
    const middleName = document.getElementById('createMiddleName').value.trim();
    const issueDate = document.getElementById('createIssueDate').value.trim();

    const expiryDate = calculateExpiry(issueDate);

    const expiryInput = document.getElementById('createExpiryDate');
    if (expiryInput) expiryInput.value = expiryDate;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    try {
        const bgImage = await loadImage(VU_CONFIG.background);
        if (generation !== createVUGeneration) return;
        ctx.drawImage(bgImage, offsetX, offsetY, cardWidth, cardHeight);
    } catch (error) {
        console.warn('Ошибка загрузки фона:', error);
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(offsetX, offsetY, cardWidth, cardHeight);
        ctx.fillStyle = '#666';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Ошибка загрузки фона', offsetX + cardWidth / 2, offsetY + cardHeight / 2);
    }

    // Основная разметка удостоверения рисуется в координатах самого бланка.
    ctx.setTransform(1, 0, 0, 1, offsetX, offsetY);
    const fontFamily = 'Segoe Script';
    const color = '#000f55';

    fitText(ctx, 'войсковая часть 23921', 120, 315, 400, 30, fontFamily, 'normal', color, 'left', 'italic');
    fitText(ctx, '66', 439, 396, 100, 22, fontFamily, 'normal', color, 'left', 'italic');

    if (rank && VU_CONFIG.rankPhotos[rank]) {
        try {
            const photoImg = await loadImage(VU_CONFIG.rankPhotos[rank]);
            if (generation !== createVUGeneration) return;
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(photoImg, VU_CONFIG.photoRect.x, VU_CONFIG.photoRect.y, VU_CONFIG.photoRect.w, VU_CONFIG.photoRect.h);
        } catch (error) {
            console.warn('Ошибка загрузки фото звания:', error);
        }
    }

    fitText(ctx, 'Начальник 66-ой ВАИ', 137, 750, 400, 30, fontFamily, 'normal', color, 'left', 'italic');
    fitText(ctx, 'майор', 51, 817, 300, 30, fontFamily, 'normal', color, 'left', 'italic');
    fitText(ctx, 'М. Котиков', 368, 817, 300, 30, fontFamily, 'normal', color, 'left', 'italic');

    try {
        const sigImg = await loadImage(VU_CONFIG.chiefSignature);
        if (generation !== createVUGeneration) return;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(sigImg, VU_CONFIG.signatureRect.x, VU_CONFIG.signatureRect.y, VU_CONFIG.signatureRect.w, VU_CONFIG.signatureRect.h);
    } catch (error) {
        console.warn('Ошибка загрузки подписи начальника:', error);
    }

    try {
        const stampImg = await loadImage(VU_CONFIG.vaiStamp);
        if (generation !== createVUGeneration) return;
        const { x, y, w, h } = VU_CONFIG.stampRect;
        const cx = x + w / 2;
        const cy = y + h / 2;
        const seed = (vuNumber || '') + '|' + (lastName || '');
        const angle = getStampAngle(seed, VU_CONFIG.stampAngleMin, VU_CONFIG.stampAngleMax);

        drawRotatedImage(ctx, stampImg, cx, cy, w, h, angle, 0.9);
    } catch (error) {
        console.warn('Ошибка загрузки печати ВАИ:', error);
    }

    if (serviceType && VU_CONFIG.serviceStamps[serviceType]) {
        try {
            const stampImg = await loadImage(VU_CONFIG.serviceStamps[serviceType]);
            if (generation !== createVUGeneration) return;
            const { x, y, w, h } = VU_CONFIG.serviceStampRect;
            const cx = x + w / 2;
            const cy = y + h / 2;
            const seed = (vuNumber || '') + '|' + (lastName || '') + '|service';
            const angle = getStampAngle(seed, VU_CONFIG.serviceStampAngleMin, VU_CONFIG.serviceStampAngleMax);

            drawRotatedImage(ctx, stampImg, cx, cy, w, h, angle, 0.9);
        } catch (error) {
            console.warn('Ошибка загрузки печати службы:', error);
        }
    }

    if (rank) {
        if (vuNumber) fitText(ctx, vuNumber, 389, 106, 123, 25, fontFamily, 'normal', color, 'left', 'italic');

        const rankLower = rank.charAt(0).toLowerCase() + rank.slice(1);
        fitText(ctx, rankLower, 218, 149, 341, 30, fontFamily, 'normal', color, 'left', 'italic');

        if (lastName) fitText(ctx, lastName, 148, 191, 411, 30, fontFamily, 'normal', color, 'left', 'italic');
        if (firstName) fitText(ctx, firstName, 102, 233, 457, 30, fontFamily, 'normal', color, 'left', 'italic');
        if (middleName) fitText(ctx, middleName, 149, 275, 410, 30, fontFamily, 'normal', color, 'left', 'italic');

        if (issueDate) {
            const dateStr = formatDateForDisplay(issueDate);
            const dateParts = dateStr.split('.');
            if (dateParts.length === 3 && dateParts[0].length === 2 && dateParts[1].length === 2) {
                fitText(ctx, dateParts[0], 320, 486, 49, 30, fontFamily, 'normal', color, 'left', 'italic');
                fitText(ctx, dateParts[1], 443, 486, 116, 30, fontFamily, 'normal', color, 'center', 'italic');
                const year = dateParts[2].slice(-2);
                fitText(ctx, year, 529, 483, 33, 23, fontFamily, 'normal', color, 'left', 'italic');
            }
        }

        if (expiryDate) {
            const dateStr = formatDateForDisplay(expiryDate);
            const dateParts = dateStr.split('.');
            if (dateParts.length === 3 && dateParts[0].length === 2 && dateParts[1].length === 2) {
                fitText(ctx, dateParts[0], 320, 594, 49, 30, fontFamily, 'normal', color, 'left', 'italic');
                fitText(ctx, dateParts[1], 443, 594, 116, 30, fontFamily, 'normal', color, 'center', 'italic');
                const year = dateParts[2].slice(-2);
                fitText(ctx, year, 529, 591, 33, 23, fontFamily, 'normal', color, 'left', 'italic');
            }
        }
    }

    try {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        await drawVUAdmissions(ctx, createVUAdmissions);
        if (generation !== createVUGeneration) return;
    } catch (error) {
        if (generation !== createVUGeneration) return;
        console.warn('[Допуски ВУ] Ошибка отрисовки:', error);
        createVUAdmissionRenderError = error.message || 'Ошибка отрисовки допуска';
    }
    createVUAdmissionEditor?.redraw();
}

async function saveVU() {
    await generateVU();
    const canvas = document.getElementById('vuCanvas');
    if (!canvas || canvas.width === 0) { showToast('Холст пуст', 'error'); return; }

    const vuNumber = document.getElementById('createVUNumber').value.trim();
    const rank = document.getElementById('createRank').value;
    const serviceType = document.getElementById('createServiceType')?.value || '';
    const lastName = document.getElementById('createLastName').value.trim();
    const firstName = document.getElementById('createFirstName').value.trim();
    const middleName = document.getElementById('createMiddleName').value.trim();
    const issueDateRaw = document.getElementById('createIssueDate').value.trim();

    if (!vuNumber) { showToast('Укажите номер ВУ', 'warning'); return; }
    if (!lastName) { showToast('Укажите фамилию', 'warning'); return; }
    if (!firstName) { showToast('Укажите имя', 'warning'); return; }
    if (!issueDateRaw) { showToast('Укажите дату выдачи', 'warning'); return; }

    const issueDate = parseDate(issueDateRaw);
    if (!issueDate) { showToast('Неверный формат даты выдачи', 'error'); return; }

    const expiryDate = new Date(issueDate);
    expiryDate.setMonth(expiryDate.getMonth() + 1);

    if (createVUAdmissionRenderError && createVUAdmissions.length) {
        showToast(createVUAdmissionRenderError, 'error');
        return;
    }

    const admissionErrors = validateVUAdmissions(createVUAdmissions);
    if (admissionErrors.length) {
        showToast(admissionErrors[0], 'warning');
        return;
    }

    const issuedBy = buildIssuedBy(window.currentProfile);
    const fio = [lastName, firstName, middleName].filter(Boolean).join(' ');

    const preview = {
        vuNumber, rank, serviceType, fio,
        lastName, firstName, middleName,
        issueDate, expiryDate, issuedBy, canvas,
        applicationId: window._appliedApplication?.id || null,
        admissions: createVUAdmissions.map(item => ({ ...item, signature_rect: { ...item.signature_rect } }))
    };

    openConfirmVUModal(preview);
}

function buildIssuedBy(profile) {
    if (!profile) return '66-я территориальная ВАИ';

    const rank = profile.rank || '';
    const fullName = profile.full_name || '';
    const parts = fullName.trim().split(/\s+/);

    let shortName = '';
    if (parts.length >= 1) {
        shortName = parts[0];
        if (parts[1]) shortName += ' ' + parts[1][0] + '.';
        if (parts[2]) shortName += parts[2][0] + '.';
    }

    return `${rank} ${shortName}`.trim() || '66-я территориальная ВАИ';
}

function openConfirmVUModal(preview) {
    const modal = document.getElementById('confirmVUModal');
    if (!modal) return;

    document.getElementById('cvNumber').textContent = preview.vuNumber;
    document.getElementById('cvRank').textContent = preview.rank;
    document.getElementById('cvFIO').textContent = preview.fio;
    document.getElementById('cvIssueDate').textContent = formatDateForDisplay(preview.issueDate);
    document.getElementById('cvExpiryDate').textContent = formatDateForDisplay(preview.expiryDate);
    document.getElementById('cvIssuedBy').textContent = preview.issuedBy;
    const admissionsEl = document.getElementById('cvAdmissions');
    if (admissionsEl) {
        admissionsEl.innerHTML = renderVUAdmissionBadges(preview.admissions || [], value =>
            String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;').replace(/'/g, '&#39;'));
    }

    const cvService = document.getElementById('cvServiceType');
    if (cvService) {
        cvService.textContent =
            preview.serviceType === 'srochnaya' ? 'Срочная служба' :
                preview.serviceType === 'kontraktnaya' ? 'Контрактная служба' : '—';
    }

    const img = document.getElementById('cvPhoto');
    if (img) img.src = preview.canvas.toDataURL('image/png');

    modal.dataset.previewData = 'set';
    window._vuPreviewData = preview;

    const errEl = document.getElementById('cvError');
    if (errEl) errEl.textContent = '';

    modal.style.display = 'flex';
}

function closeConfirmVUModal() {
    const modal = document.getElementById('confirmVUModal');
    if (modal) modal.style.display = 'none';
    window._vuPreviewData = null;
}

async function confirmSaveVU() {
    if (blockWrite('сохранять ВУ в базу')) return;

    const preview = window._vuPreviewData;
    if (!preview) return;

    const errEl = document.getElementById('cvError');
    const btn = document.getElementById('cvSaveBtn');
    errEl.textContent = '';

    btn.disabled = true;
    btn.textContent = 'Сохранение...';

    try {
        const { data: existing } = await supabaseClient
            .from('military_ids').select('id').eq('vu_number', preview.vuNumber).maybeSingle();

        if (existing) {
            errEl.textContent = `ВУ с номером ${preview.vuNumber} уже существует в базе`;
            showToast(`ВУ ${preview.vuNumber} уже существует в базе`, 'error');
            btn.disabled = false;
            btn.textContent = 'Записать в базу';
            return;
        }

        const savedAdmissions = await uploadVUAdmissionSignatures(
            preview.admissions || [], preview.vuNumber, preview.lastName
        );
        const photoUrl = await uploadVUPhoto(preview.canvas, preview.vuNumber, preview.lastName);

        const issueDateISO = toISODate(preview.issueDate);
        const expiryDateISO = toISODate(preview.expiryDate);

        const { data, error } = await supabaseClient
            .from('military_ids')
            .insert({
                vu_number: preview.vuNumber,
                rank: preview.rank,
                last_name: preview.lastName,
                first_name: preview.firstName,
                middle_name: preview.middleName || null,
                issue_date: issueDateISO,
                expiry_date: expiryDateISO,
                issued_by: preview.issuedBy,
                status: 'active',
                photo_url: photoUrl,
                photos: { vu: [photoUrl] },
                vehicle_admissions: savedAdmissions,
                created_by: window.currentUser?.id || null
            })
            .select()
            .single();

        if (error) {
            console.error('Ошибка записи ВУ:', error);
            errEl.textContent = 'Не удалось сохранить: ' + error.message;
            showToast('Не удалось сохранить ВУ: ' + error.message, 'error');
            btn.disabled = false;
            btn.textContent = 'Записать в базу';
            return;
        }

        await logCreate('vu_create', 'military_ids', data.id, data,
            `Создал ВУ ${preview.vuNumber} для ${preview.fio} (${preview.rank})`);

        // Связываем созданное удостоверение с исходной заявкой, чтобы её можно было найти из реестра.
        if (preview.applicationId) {
            const { data: beforeApplication } = await supabaseClient
                .from('vu_applications').select('*').eq('id', preview.applicationId).maybeSingle();
            const { data: linkedApplication, error: linkError } = await supabaseClient
                .from('vu_applications')
                .update({ vu_id: String(data.id), vu_number: preview.vuNumber, updated_at: new Date().toISOString() })
                .eq('id', preview.applicationId).select('*').maybeSingle();
            if (linkError) {
                console.warn('ВУ создано, но связать его с заявкой не удалось:', linkError);
                showToast('ВУ сохранено, но связь с заявкой не обновлена: ' + linkError.message, 'warning');
            } else if (typeof logUpdate === 'function') {
                await logUpdate('vu_application_link', 'vu_applications', preview.applicationId,
                    beforeApplication || {}, linkedApplication || { ...(beforeApplication || {}), vu_id: String(data.id), vu_number: preview.vuNumber }, {
                        summary_prefix: `Связал заявку с созданным ВУ ${preview.vuNumber}`,
                        vu_number: preview.vuNumber,
                        military_id: String(data.id)
                    });
            }
            window._appliedApplication = null;
            const linkedLabel = document.getElementById('createApplicationLinkedLabel');
            const clearButton = document.getElementById('clearCreateApplicationBtn');
            if (linkedLabel) linkedLabel.textContent = 'Заявка не выбрана';
            if (clearButton) clearButton.style.display = 'none';
        }

        closeConfirmVUModal();
        showToast(`ВУ ${preview.vuNumber} сохранён в базе`, 'success');

    } catch (e) {
        console.error(e);
        errEl.textContent = 'Ошибка: ' + e.message;
        showToast('Ошибка: ' + e.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Записать в базу';
    }
}

async function uploadVUPhoto(canvas, vuNumber, lastName) {
    const safeNumber = translitToLatin(vuNumber).replace(/[^a-zA-Z0-9]/g, '_');
    const safeLastName = translitToLatin(lastName).replace(/[^a-zA-Z0-9]/g, '_');
    const timestamp = Date.now();

    let fileName = `${safeNumber}_${safeLastName}_${timestamp}.jpg`;

    if (/^[._]/.test(fileName)) fileName = 'vu' + fileName;
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(fileName)) fileName = `vu_${timestamp}.jpg`;

    const blob = await compressCanvasToJpeg(canvas, 1600, 0.85);
    console.log(`[upload] Сжатое фото: ${(blob.size / 1024).toFixed(1)} КБ`);

    const { error } = await supabaseClient.storage
        .from('vu-photos').upload(fileName, blob, { contentType: 'image/jpeg', upsert: false });

    if (error) {
        console.error('Ошибка загрузки фото:', error);
        throw new Error('Не удалось загрузить фото: ' + error.message);
    }

    const { data: { publicUrl } } = supabaseClient.storage.from('vu-photos').getPublicUrl(fileName);
    return publicUrl;
}

function compressCanvasToJpeg(sourceCanvas, maxWidth = 1600, quality = 0.85) {
    return new Promise((resolve, reject) => {
        const srcW = sourceCanvas.width;
        const srcH = sourceCanvas.height;
        let dstW = srcW, dstH = srcH;

        if (srcW > maxWidth) {
            dstW = maxWidth;
            dstH = Math.round(srcH * (maxWidth / srcW));
        }

        const off = document.createElement('canvas');
        off.width = dstW;
        off.height = dstH;
        const ctx = off.getContext('2d');

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, dstW, dstH);
        ctx.drawImage(sourceCanvas, 0, 0, srcW, srcH, 0, 0, dstW, dstH);

        off.toBlob(
            (blob) => blob ? resolve(blob) : reject(new Error('Не удалось сжать изображение')),
            'image/jpeg',
            quality
        );
    });
}

function translitToLatin(str) {
    const map = {
        'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'ж': 'zh', 'з': 'z',
        'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r',
        'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
        'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
        'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'E', 'Ё': 'E', 'Ж': 'Zh', 'З': 'Z',
        'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M', 'Н': 'N', 'О': 'O', 'П': 'P', 'Р': 'R',
        'С': 'S', 'Т': 'T', 'У': 'U', 'Ф': 'F', 'Х': 'H', 'Ц': 'Ts', 'Ч': 'Ch', 'Ш': 'Sh', 'Щ': 'Sch',
        'Ъ': '', 'Ы': 'Y', 'Ь': '', 'Э': 'E', 'Ю': 'Yu', 'Я': 'Ya'
    };
    return String(str).split('').map(ch => map[ch] !== undefined ? map[ch] : ch).join('');
}

function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

document.addEventListener('DOMContentLoaded', function () {
    const canvas = document.getElementById('vuCanvas');
    if (!canvas) return;

    renderCreateVUAdmissionFields();
    createVUAdmissionEditor = globalThis.bindVUSignatureEditor(
        canvas,
        document.getElementById('vuEditorOverlay'),
        () => createVUAdmissions,
        () => generateVU()
    );
    generateVU();
});

function downloadVUImage() {
    const canvas = document.getElementById('vuCanvas');
    if (!canvas || canvas.width === 0) { showToast('Холст пуст', 'error'); return; }

    const vuNumber = document.getElementById('createVUNumber').value.trim();
    const lastName = document.getElementById('createLastName').value.trim();

    if (!lastName) { showToast('Укажите фамилию', 'warning'); return; }

    let fileName;
    if (vuNumber) {
        const safeNumber = vuNumber.replace(/[\\/:*?"<>|]/g, '_');
        fileName = `${lastName}_${safeNumber}_ВУ.png`;
    } else {
        fileName = `${lastName}_ВУ.png`;
    }

    const link = document.createElement('a');
    link.download = fileName;
    link.href = canvas.toDataURL('image/png');
    link.click();

    showToast(`Файл "${fileName}" скачан`, 'success');
}

window.downloadVUImage = downloadVUImage;
window.generateVU = generateVU;
window.saveVU = saveVU;
window.openConfirmVUModal = openConfirmVUModal;
window.closeConfirmVUModal = closeConfirmVUModal;
window.confirmSaveVU = confirmSaveVU;