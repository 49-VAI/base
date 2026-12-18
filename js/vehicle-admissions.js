// ================================================================
// ДОПУСКИ К УПРАВЛЕНИЮ ТС — общая логика для создания и базы ВУ
// Печати и подписи хранятся в координатах исходного бланка 1215×892.
// Всё, что находится за границами бланка, не отображается и обрезается холстом.
// ================================================================

(function (global) {
    'use strict';

    const CARD_WIDTH = 1215;
    const CARD_HEIGHT = 892;
    const CANVAS_WIDTH = CARD_WIDTH;
    const CANVAS_HEIGHT = CARD_HEIGHT;

    // Предыдущая версия сохраняла холст с полями по 100 px. При открытии
    // таких ВУ обрезаем старые поля и нормализуем координаты подписей.
    const LEGACY_BLEED = 100;
    const LEGACY_CANVAS_WIDTH = CARD_WIDTH + LEGACY_BLEED * 2;
    const LEGACY_CANVAS_HEIGHT = CARD_HEIGHT + LEGACY_BLEED * 2;

    global.VU_ADMISSION_CANVAS = {
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        cardWidth: CARD_WIDTH,
        cardHeight: CARD_HEIGHT,
        offsetX: 0,
        offsetY: 0
    };

    global.VU_ADMISSION_TYPES = [
        { id: 'ural_4320', title: 'Урал-4320' },
        { id: 'kamaz_54901', title: 'КамАЗ-54901' },
        { id: 'kamaz_54901_trawl', title: 'КамАЗ-54901 (трал)' },
        { id: 'paz_vector_next', title: 'ПАЗ Вектор NEXT' }
    ];

    // Координаты привязаны к четырём строкам столбца «Допуск» на vu_base.png.
    // Один и тот же бланк печати содержит поля «Дата» и «Подпись».
    // Все координаты указаны в пикселях холста 1215×892.
    const admissionImage = 'backgrounds/admission.png';
    const admissionRows = {
        ural_4320: 117,
        kamaz_54901: 219,
        kamaz_54901_trawl: 321,
        paz_vector_next: 423
    };

    // ЗДЕСЬ НАСТРАИВАЮТСЯ КООРДИНАТЫ ТЕКСТА ДАТЫ ДЛЯ КАЖДОЙ ПЕЧАТИ.
    // Координаты в пикселях относительно верхнего левого угла печати 237×90.
    // x: 0 — левый край, 237 — правый; y: 0 — верх, 90 — низ.
    const admissionDateAnchors = {
        ural_4320: { x: 140, y: 56 },
        kamaz_54901: { x: 140, y: 56 },
        kamaz_54901_trawl: { x: 140, y: 56 },
        paz_vector_next: { x: 140, y: 56 }
    };

    global.VU_ADMISSION_CONFIG = Object.fromEntries(
        Object.entries(admissionRows).map(([typeId, y]) => [typeId, {
            image: admissionImage,
            // 237×90 px. Положение оставлено в той же ячейке таблицы,
            // печать немного сдвинута к центру после уменьшения размера.
            stampRect: { x: 937, y, w: 237, h: 90 },
            dateAnchor: admissionDateAnchors[typeId],
            dateFontSize: 22,
            dateFontFamily: 'Segoe Script',
            dateColor: '#000f55'
        }])
    );

    function getType(typeId) {
        return global.VU_ADMISSION_TYPES.find(item => item.id === typeId) || null;
    }

    function isValidRect(rect) {
        return !!rect && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(Number(rect[key]))) &&
            Number(rect.w) > 0 && Number(rect.h) > 0;
    }

    function defaultSignatureRect(typeId) {
        const cfg = global.VU_ADMISSION_CONFIG[typeId];
        const r = cfg && cfg.stampRect;
        if (isValidRect(r)) {
            // Подпись располагается на нижней строке бланка «Подпись».
            const w = Math.max(48, Math.round(r.w * 0.53));
            const h = Math.max(18, Math.round(r.h * 0.24));
            return {
                x: Math.round(r.x + r.w * 0.41),
                y: Math.round(r.y + r.h * 0.78),
                w, h
            };
        }
        return { x: 1030, y: 185, w: 134, h: 24 };
    }

    global.createVUAdmission = function (typeId) {
        return {
            type: typeId,
            date: '',
            angle_deg: Number((Math.random() * 2.4 - 1.2).toFixed(2)),
            signature_angle_deg: 0,
            signatureDataUrl: null,
            signatureUrl: null,
            signatureFile: null,
            signature_rect: defaultSignatureRect(typeId)
        };
    };

    global.getVUAdmissionTypeTitle = function (typeId) {
        return getType(typeId)?.title || typeId || 'Неизвестный допуск';
    };

    global.renderVUAdmissionBadges = function (admissions, escapeFn) {
        const list = Array.isArray(admissions) ? admissions : [];
        const esc = typeof escapeFn === 'function' ? escapeFn : (value => String(value ?? ''));
        // Категория B является базовым допуском каждого ВУ и не хранится
        // в vehicle_admissions, поэтому всегда показывается отдельно.
        const defaultAdmission = '<span class="vu-admission-badge">Т/С кат. B</span>';
        const additionalAdmissions = list.map(item => {
            const title = global.getVUAdmissionTypeTitle(item.type);
            const dateText = formatAdmissionDate(item.date);
            const date = dateText ? ` · ${esc(dateText)}` : '';
            return `<span class="vu-admission-badge">${esc(title)}${date}</span>`;
        }).join('');
        return `<div class="vu-admission-badges">${defaultAdmission}${additionalAdmissions}</div>`;
    };

    global.validateVUAdmissions = function (admissions) {
        const list = Array.isArray(admissions) ? admissions : [];
        const errors = [];
        list.forEach(item => {
            const type = getType(item.type);
            const cfg = global.VU_ADMISSION_CONFIG[item.type];
            if (!type) errors.push('Выбран неизвестный вид техники.');
            if (!cfg || !cfg.image || !isValidRect(cfg.stampRect)) {
                errors.push(`Не настроено изображение или положение печати: ${type?.title || item.type}.`);
            }
            if (!String(item.date || '').trim()) {
                errors.push(`Укажите дату для допуска «${type?.title || item.type}».`);
            }
            if (!item.signatureDataUrl && !item.signatureUrl) {
                errors.push(`Добавьте подпись для допуска «${type?.title || item.type}».`);
            }
            if (!isValidRect(item.signature_rect)) {
                errors.push(`Не задано положение подписи для допуска «${type?.title || item.type}».`);
            }
        });
        return errors;
    };

    function loadImageStrict(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            if (!String(src).startsWith('data:')) img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`Не удалось загрузить изображение: ${src}`));
            img.src = src;
        });
    }

    global.loadVUAdmissionImage = loadImageStrict;

    global.drawVUAdmissions = async function (ctx, admissions) {
        const list = Array.isArray(admissions) ? admissions : [];
        for (const item of list) {
            const cfg = global.VU_ADMISSION_CONFIG[item.type];
            if (cfg && cfg.image && isValidRect(cfg.stampRect)) {
                const stamp = await loadImageStrict(cfg.image);
                const r = cfg.stampRect;
                const angle = (Number(item.angle_deg) || 0) * Math.PI / 180;
                ctx.save();
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
                ctx.rotate(angle);
                ctx.drawImage(stamp, -r.w / 2, -r.h / 2, r.w, r.h);

                const date = formatAdmissionDate(item.date);
                if (date) {
                    // x/y — пиксельные координаты внутри печати 237×90 px.
                    const anchor = cfg.dateAnchor || { x: r.w * 0.70, y: r.h * 0.60 };
                    ctx.font = `italic normal ${cfg.dateFontSize || 22}px "${cfg.dateFontFamily || 'Segoe Script'}", cursive`;
                    ctx.fillStyle = cfg.dateColor || '#000f55';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(date, anchor.x - r.w / 2, anchor.y - r.h / 2, r.w * 0.70);
                }
                ctx.restore();
            }

            const signatureSrc = item.signatureDataUrl || item.signatureUrl || null;
            if (signatureSrc && isValidRect(item.signature_rect)) {
                const signature = await loadImageStrict(signatureSrc);
                const s = item.signature_rect;
                const signatureAngle = (Number(item.signature_angle_deg) || 0) * Math.PI / 180;
                ctx.save();
                // Подпись можно перемещать за любую сторону бланка, но всё,
                // что находится снаружи прямоугольника ВУ, визуально обрезается.
                ctx.beginPath();
                ctx.rect(0, 0, CARD_WIDTH, CARD_HEIGHT);
                ctx.clip();
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
                ctx.rotate(signatureAngle);
                ctx.drawImage(signature, -s.w / 2, -s.h / 2, s.w, s.h);
                ctx.restore();
            }
        }
    };

    global.renderVUAdmissionFields = function (container, entries, options = {}) {
        if (!container) return;
        const excluded = new Set(options.existingTypes || []);
        const selected = new Set((entries || []).map(item => item.type));
        const currentEntries = entries || [];

        container.innerHTML = global.VU_ADMISSION_TYPES.map(type => {
            const alreadyExists = excluded.has(type.id);
            const checked = selected.has(type.id);
            const item = currentEntries.find(entry => entry.type === type.id);
            const details = checked && item ? `
                <div class="vu-admission-fields">
                    <label class="vu-admission-field">
                        <span>Дата</span>
                        <input class="eis-input" type="date"
                               data-admission-date="${type.id}" value="${escapeHtml(toISODateValue(item.date || ''))}">
                    </label>
                    <label class="vu-admission-field">
                        <span>Изображение подписи</span>
                        <input class="eis-input" type="file" accept="image/png,image/jpeg,image/webp" data-admission-signature="${type.id}">
                    </label>
                    <button type="button" class="eis-btn eis-btn-sm eis-btn-secondary"
                            data-admission-edit-signature="${type.id}" ${item.signatureDataUrl || item.signatureUrl ? '' : 'disabled'}>
                        ${item.signatureDataUrl || item.signatureUrl ? 'Настроить положение подписи' : 'Сначала выберите подпись'}
                    </button>
                </div>` : '';
            return `
                <div class="vu-admission-option ${alreadyExists ? 'is-existing' : ''}">
                    <label class="vu-admission-check">
                        <input type="checkbox" data-admission-toggle="${type.id}"
                               ${checked ? 'checked' : ''} ${alreadyExists ? 'disabled' : ''}>
                        <span>${type.title}</span>
                    </label>
                    ${alreadyExists ? '<span class="vu-admission-exists">Уже указан в ВУ</span>' : details}
                </div>`;
        }).join('');

        container.onchange = async function (event) {
            const toggle = event.target.closest('[data-admission-toggle]');
            if (toggle) {
                const id = toggle.dataset.admissionToggle;
                if (toggle.checked && !currentEntries.some(item => item.type === id)) {
                    currentEntries.push(global.createVUAdmission(id));
                } else if (!toggle.checked) {
                    const index = currentEntries.findIndex(item => item.type === id);
                    if (index >= 0) currentEntries.splice(index, 1);
                }
                global.renderVUAdmissionFields(container, currentEntries, options);
                options.onChange?.();
                return;
            }

            const dateInput = event.target.closest('[data-admission-date]');
            if (dateInput) {
                const item = currentEntries.find(entry => entry.type === dateInput.dataset.admissionDate);
                if (item) {
                    item.date = dateInput.value;
                    options.onChange?.();
                }
                return;
            }

            const fileInput = event.target.closest('[data-admission-signature]');
            if (fileInput && fileInput.files && fileInput.files[0]) {
                const item = currentEntries.find(entry => entry.type === fileInput.dataset.admissionSignature);
                if (!item) return;
                try {
                    item.signatureDataUrl = await readFileAsDataURL(fileInput.files[0]);
                    item.signatureUrl = null;
                    item.signatureFile = fileInput.files[0];
                    const signatureImage = await loadImageStrict(item.signatureDataUrl);
                    const cfg = global.VU_ADMISSION_CONFIG[item.type];
                    const stampRect = cfg.stampRect;
                    const width = Math.min(145, Math.round(stampRect.w * 0.62));
                    const aspect = signatureImage.naturalWidth / Math.max(1, signatureImage.naturalHeight);
                    const height = Math.max(1, width / aspect);
                    item.signature_rect = {
                        x: Math.round(stampRect.x + stampRect.w * 0.42),
                        y: Math.round(stampRect.y + stampRect.h * 0.78),
                        w: width,
                        h: height
                    };
                    global.renderVUAdmissionFields(container, currentEntries, options);
                    options.onChange?.();
                } catch (error) {
                    global.showToast?.('Не удалось прочитать подпись: ' + error.message, 'error');
                }
            }
        };

        container.oninput = function (event) {
            const dateInput = event.target.closest('[data-admission-date]');
            if (!dateInput) return;
            const item = currentEntries.find(entry => entry.type === dateInput.dataset.admissionDate);
            if (item) {
                item.date = dateInput.value;
                options.onChange?.();
            }
        };

        container.onclick = function (event) {
            const button = event.target.closest('[data-admission-edit-signature]');
            if (!button || button.disabled) return;
            options.onSelectSignature?.(button.dataset.admissionEditSignature);
        };
    };

    function escapeHtml(value) {
        return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('Ошибка чтения файла'));
            reader.readAsDataURL(file);
        });
    }

    global.bindVUSignatureEditor = function (baseCanvas, overlayCanvas, getEntries, onChange) {
        if (!baseCanvas || !overlayCanvas) return { select: () => { }, redraw: () => { }, clear: () => { } };
        const overlayCtx = overlayCanvas.getContext('2d');
        let selectedType = null;
        let dragMode = null;
        let dragStart = null;
        let initialRect = null;
        let initialAngle = 0;
        let initialPointerAngle = 0;
        let previewScheduled = false;

        function schedulePreview() {
            if (previewScheduled || typeof requestAnimationFrame !== 'function') return;
            previewScheduled = true;
            requestAnimationFrame(() => {
                previewScheduled = false;
                onChange?.();
            });
        }

        overlayCanvas.width = baseCanvas.width || CANVAS_WIDTH;
        overlayCanvas.height = baseCanvas.height || CANVAS_HEIGHT;

        function getSelected() {
            return (getEntries() || []).find(item => item.type === selectedType &&
                (item.signatureDataUrl || item.signatureUrl) && isValidRect(item.signature_rect));
        }

        function getGeometry(item) {
            const r = item.signature_rect;
            const angle = (Number(item.signature_angle_deg) || 0) * Math.PI / 180;
            const cx = r.x + r.w / 2;
            const cy = r.y + r.h / 2;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const world = (lx, ly) => ({
                x: cx + lx * cos - ly * sin,
                y: cy + lx * sin + ly * cos
            });
            return {
                cx, cy, angle, cos, sin,
                corners: [world(-r.w / 2, -r.h / 2), world(r.w / 2, -r.h / 2),
                    world(r.w / 2, r.h / 2), world(-r.w / 2, r.h / 2)],
                resizeHandle: world(r.w / 2, r.h / 2),
                rotateHandle: world(0, -r.h / 2 - 27),
                topCenter: world(0, -r.h / 2)
            };
        }

        function redraw() {
            if (overlayCanvas.width !== (baseCanvas.width || CANVAS_WIDTH)) {
                overlayCanvas.width = baseCanvas.width || CANVAS_WIDTH;
            }
            if (overlayCanvas.height !== (baseCanvas.height || CANVAS_HEIGHT)) {
                overlayCanvas.height = baseCanvas.height || CANVAS_HEIGHT;
            }
            overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
            const item = getSelected();
            if (!item) return;
            const g = getGeometry(item);

            overlayCtx.save();
            overlayCtx.strokeStyle = '#1683ff';
            overlayCtx.lineWidth = 3;
            overlayCtx.setLineDash([8, 5]);
            overlayCtx.beginPath();
            overlayCtx.moveTo(g.corners[0].x, g.corners[0].y);
            for (let i = 1; i < g.corners.length; i++) overlayCtx.lineTo(g.corners[i].x, g.corners[i].y);
            overlayCtx.closePath();
            overlayCtx.stroke();
            overlayCtx.setLineDash([]);

            // Круглая ручка над подписью — независимый поворот.
            overlayCtx.beginPath();
            overlayCtx.moveTo(g.topCenter.x, g.topCenter.y);
            overlayCtx.lineTo(g.rotateHandle.x, g.rotateHandle.y);
            overlayCtx.stroke();
            overlayCtx.fillStyle = '#ffffff';
            overlayCtx.lineWidth = 2;
            overlayCtx.beginPath();
            overlayCtx.arc(g.rotateHandle.x, g.rotateHandle.y, 8, 0, Math.PI * 2);
            overlayCtx.fill();
            overlayCtx.stroke();

            // Квадратная ручка в углу — пропорциональное изменение размера.
            overlayCtx.fillStyle = '#ffffff';
            overlayCtx.fillRect(g.resizeHandle.x - 7, g.resizeHandle.y - 7, 14, 14);
            overlayCtx.strokeRect(g.resizeHandle.x - 7, g.resizeHandle.y - 7, 14, 14);
            overlayCtx.restore();
        }

        function pointFromEvent(event) {
            const rect = overlayCanvas.getBoundingClientRect();
            return {
                x: (event.clientX - rect.left) * overlayCanvas.width / rect.width,
                y: (event.clientY - rect.top) * overlayCanvas.height / rect.height
            };
        }

        function localPoint(point, geometry) {
            const dx = point.x - geometry.cx;
            const dy = point.y - geometry.cy;
            return {
                x: dx * geometry.cos + dy * geometry.sin,
                y: -dx * geometry.sin + dy * geometry.cos
            };
        }

        overlayCanvas.addEventListener('pointerdown', event => {
            const item = getSelected();
            if (!item) return;
            const p = pointFromEvent(event);
            const r = item.signature_rect;
            const g = getGeometry(item);
            const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
            const local = localPoint(p, g);
            const inside = Math.abs(local.x) <= r.w / 2 && Math.abs(local.y) <= r.h / 2;

            if (distance(p, g.rotateHandle) <= 15) {
                dragMode = 'rotate';
                initialPointerAngle = Math.atan2(p.y - g.cy, p.x - g.cx);
            } else if (distance(p, g.resizeHandle) <= 16) {
                dragMode = 'resize';
            } else if (inside) {
                dragMode = 'move';
            } else {
                return;
            }

            dragStart = p;
            initialRect = { ...r };
            initialAngle = Number(item.signature_angle_deg) || 0;
            overlayCanvas.setPointerCapture(event.pointerId);
            event.preventDefault();
        });

        overlayCanvas.addEventListener('pointermove', event => {
            if (!dragMode) return;
            const item = getSelected();
            if (!item || !dragStart || !initialRect) return;
            const p = pointFromEvent(event);
            const dx = p.x - dragStart.x;
            const dy = p.y - dragStart.y;
            const r = item.signature_rect;

            if (dragMode === 'rotate') {
                const cx = initialRect.x + initialRect.w / 2;
                const cy = initialRect.y + initialRect.h / 2;
                const pointerAngle = Math.atan2(p.y - cy, p.x - cx);
                let delta = pointerAngle - initialPointerAngle;
                delta = Math.atan2(Math.sin(delta), Math.cos(delta));
                let degrees = initialAngle + delta * 180 / Math.PI;
                degrees = ((degrees + 180) % 360 + 360) % 360 - 180;
                item.signature_angle_deg = Number(degrees.toFixed(1));
            } else if (dragMode === 'move') {
                // Положение не ограничиваем краями ВУ. Подпись может целиком
                // или частично находиться за его пределами; отрисовка обрежет её.
                r.x = initialRect.x + dx;
                r.y = initialRect.y + dy;
            } else {
                const angle = initialAngle * Math.PI / 180;
                const localDx = dx * Math.cos(angle) + dy * Math.sin(angle);
                const localDy = -dx * Math.sin(angle) + dy * Math.cos(angle);
                const ratio = initialRect.w / initialRect.h || 1;
                const scaleX = (initialRect.w + localDx) / initialRect.w;
                const scaleY = (initialRect.h + localDy) / initialRect.h;
                let scale = Math.abs(scaleX - 1) >= Math.abs(scaleY - 1) ? scaleX : scaleY;
                const minScale = Math.max(20 / initialRect.w, 12 / initialRect.h);
                // Не ограничиваем размер краями бланка. Соотношение сторон
                // сохраняется строго по исходной геометрии подписи.
                scale = Math.max(minScale, scale);
                r.w = initialRect.w * scale;
                r.h = r.w / ratio;
            }
            redraw();
            schedulePreview();
        });

        function finishDrag() {
            if (!dragMode) return;
            dragMode = null;
            dragStart = null;
            initialRect = null;
            onChange?.();
            redraw();
        }
        overlayCanvas.addEventListener('pointerup', finishDrag);
        overlayCanvas.addEventListener('pointercancel', finishDrag);

        return {
            select(typeId) { selectedType = typeId || null; redraw(); },
            redraw,
            clear() { selectedType = null; redraw(); }
        };
    };


    global.drawVUPhotoWithBleed = function (ctx, image) {
        if (!ctx || !image) return;
        const isLegacyBleed = image.naturalWidth >= LEGACY_CANVAS_WIDTH - 2 &&
            image.naturalHeight >= LEGACY_CANVAS_HEIGHT - 2;
        if (isLegacyBleed) {
            // Старый файл: сам бланк был нарисован с отступом 100 px.
            ctx.drawImage(
                image,
                LEGACY_BLEED, LEGACY_BLEED, CARD_WIDTH, CARD_HEIGHT,
                0, 0, CARD_WIDTH, CARD_HEIGHT
            );
        } else {
            ctx.drawImage(image, 0, 0, CARD_WIDTH, CARD_HEIGHT);
        }
    };


    // Только РЭО и руководство ВАИ могут добавлять допуски к существующему ВУ.
    global.canManageVUAdmissions = function (role = global.currentProfile?.role) {
        return ['inspector_reo', 'chief_reo', 'chief_vai'].includes(role);
    };

    function formatAdmissionDate(value) {
        const raw = String(value || '').trim();
        if (!raw) return '';
        // Поддерживаем и старые даты в формате ДД.ММ.ГГГГ, и новые ISO-даты.
        if (/^\d{2}\.\d{2}\.\d{4}$/.test(raw)) return raw;
        const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
        return match ? `${match[3]}.${match[2]}.${match[1]}` : raw;
    }

    function toISODateValue(value) {
        const raw = String(value || '').trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
        const match = raw.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
        return match ? `${match[3]}-${match[2]}-${match[1]}` : '';
    }

    global.uploadVUAdmissionSignatures = async function (entries, vuNumber, lastName) {
        const list = Array.isArray(entries) ? entries : [];
        const safe = value => String(value || 'vu').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'vu';
        const result = [];
        for (const item of list) {
            let signatureUrl = item.signatureUrl || null;
            if (item.signatureDataUrl) {
                const blob = await (await fetch(item.signatureDataUrl)).blob();
                const ext = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/webp' ? 'webp' : 'png';
                const fileName = `admission_signature_${safe(vuNumber)}_${safe(lastName)}_${item.type}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;
                const { error } = await global.supabaseClient.storage.from('vu-photos')
                    .upload(fileName, blob, { contentType: blob.type || 'image/png', upsert: false });
                if (error) throw new Error('Не удалось загрузить подпись: ' + error.message);
                const { data } = global.supabaseClient.storage.from('vu-photos').getPublicUrl(fileName);
                signatureUrl = data.publicUrl;
            }
            result.push({
                type: item.type,
                date: String(item.date || '').trim(),
                angle_deg: Number(item.angle_deg) || 0,
                signature_angle_deg: Number(item.signature_angle_deg) || 0,
                signature_url: signatureUrl,
                signature_rect: item.signature_rect ? {
                    x: Math.round(item.signature_rect.x), y: Math.round(item.signature_rect.y),
                    w: Math.round(item.signature_rect.w), h: Math.round(item.signature_rect.h)
                } : null
            });
        }
        return result;
    };

    global.uploadVUCanvasImage = async function (canvas, vuNumber, lastName) {
        const safe = value => String(value || 'vu').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'vu';
        const blob = await new Promise((resolve, reject) => canvas.toBlob(
            value => value ? resolve(value) : reject(new Error('Не удалось сформировать изображение ВУ')),
            'image/jpeg', 0.92
        ));
        const fileName = `${safe(vuNumber)}_${safe(lastName)}_${Date.now()}_updated.jpg`;
        const { error } = await global.supabaseClient.storage.from('vu-photos')
            .upload(fileName, blob, { contentType: 'image/jpeg', upsert: false });
        if (error) throw new Error('Не удалось загрузить обновлённое ВУ: ' + error.message);
        const { data } = global.supabaseClient.storage.from('vu-photos').getPublicUrl(fileName);
        return data.publicUrl;
    };
})(window);
