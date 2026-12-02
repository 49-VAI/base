const PAGE_ACCESS = {
    'admin.html': ['chief_vai'],
    'staff.html': ['chief_odps', 'chief_reo', 'chief_cuipp', 'chief_vai'],
    'create.html': ['inspector_reo', 'chief_reo', 'chief_vai'],
    'exam.html': ['inspector_reo', 'chief_reo', 'chief_vai'],
    'tech.html': ['inspector_reo', 'chief_reo', 'chief_vai'],
    'applications.html': ['inspector_reo', 'chief_reo', 'chief_vai'],
    'protocol.html': ['cadet', 'inspector_odps', 'inspector_reo',
        'chief_odps', 'chief_reo', 'chief_cuipp', 'chief_vai']
};

const READ_ONLY_ROLES = ['cadet'];

function isReadOnlyUser() {
    return READ_ONLY_ROLES.includes(window.currentProfile?.role);
}
function canWriteToDB() { return !isReadOnlyUser(); }

function blockWrite(action = 'выполнить это действие') {
    if (isReadOnlyUser()) {
        if (typeof showToast === 'function') {
            showToast(`Курсантам запрещено ${action}`, 'warning');
        }
        return true;
    }
    return false;
}

function hideReadOnlyUi() {
    if (!isReadOnlyUser()) return;
    document.querySelectorAll('[data-readonly-hide]').forEach(el => {
        el.style.display = 'none';
    });
}

const ROLE_LABELS = {
    'cadet': 'Курсант',
    'logistics_commander': 'ВТО', 
    'inspector_odps': 'Инспектор ОДПС',
    'inspector_reo': 'Инспектор РЭО',
    'chief_odps': 'Начальник ОДПС',
    'chief_reo': 'Начальник РЭО',
    'chief_cuipp': 'Начальник ЦУиПП',
    'chief_vai': 'Начальник ВАИ'
};

function shortName(fullName) {
    if (!fullName) return '';
    const parts = String(fullName).trim().split(/\s+/);
    if (parts.length === 0) return '';
    const lastName = parts[0];
    const initials = [];
    if (parts[1]) initials.push(parts[1][0].toUpperCase() + '.');
    if (parts[2]) initials.push(parts[2][0].toUpperCase() + '.');
    return initials.length > 0 ? `${lastName} ${initials.join('')}` : lastName;
}

function updateHeader(profile) {
    const roleEl = document.querySelector('.eis-user-role');
    const nameEl = document.querySelector('.eis-user-name');
    if (roleEl) roleEl.textContent = profile.position || ROLE_LABELS[profile.role] || profile.role;
    if (nameEl) nameEl.textContent = `${profile.rank} ${shortName(profile.full_name)}`;

    const headerRight = document.querySelector('.eis-header-right');
    if (!headerRight) return;

    const logoutBtn = headerRight.querySelector('.eis-logout-btn');
    if (logoutBtn) logoutBtn.onclick = () => signOut();

    if (!document.getElementById('profileLink')) {
        const divider = headerRight.querySelector('.eis-header-divider');
        const profileLink = document.createElement('a');
        profileLink.id = 'profileLink';
        profileLink.href = 'profile.html';
        profileLink.title = 'Личный кабинет';
        profileLink.style.cssText = `
            display: flex; align-items: center; justify-content: center;
            width: 36px; height: 36px; border-radius: 4px;
            color: #ccc; text-decoration: none;
            border: 1px solid rgba(255,255,255,0.2);
            transition: all 0.2s;
        `;
        profileLink.innerHTML = `
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
        `;
        profileLink.onmouseenter = () => {
            profileLink.style.background = 'rgba(255,255,255,0.1)';
            profileLink.style.color = '#fff';
        };
        profileLink.onmouseleave = () => {
            profileLink.style.background = 'transparent';
            profileLink.style.color = '#ccc';
        };
        if (divider) headerRight.insertBefore(profileLink, divider);
        else headerRight.appendChild(profileLink);
    }
}

function hasDynamicNavItem(page) {
    const navMenu = document.querySelector('.eis-nav-menu');
    if (!navMenu) return false;
    return !!navMenu.querySelector(`li[data-page="${page}"]:not([id])`);
}

function removeStaleNavItems() {
    const navMenu = document.querySelector('.eis-nav-menu');
    if (!navMenu) return;
    const stale = navMenu.querySelector('#navStaffItem');
    if (stale) { stale.remove(); }
}

function addAdminMenuItem(profile) {
    if (profile.role !== 'chief_vai') return;
    removeStaleNavItems();
    const navMenu = document.querySelector('.eis-nav-menu');
    if (!navMenu) return;
    if (hasDynamicNavItem('admin.html')) return;
    const li = document.createElement('li');
    li.className = 'eis-nav-item';
    li.dataset.page = 'admin.html';
    if (window.location.pathname.endsWith('admin.html')) li.classList.add('active');
    li.innerHTML = `<a href="admin.html"><span>Админ-панель</span></a>`;
    navMenu.appendChild(li);
}

function addStaffMenuItem(profile) {
    const chiefRoles = ['chief_odps', 'chief_reo', 'chief_cuipp', 'chief_vai'];
    if (!chiefRoles.includes(profile.role)) return;
    removeStaleNavItems();
    const navMenu = document.querySelector('.eis-nav-menu');
    if (!navMenu) return;
    if (hasDynamicNavItem('staff.html')) return;
    const li = document.createElement('li');
    li.className = 'eis-nav-item';
    li.dataset.page = 'staff.html';
    if (window.location.pathname.endsWith('staff.html')) li.classList.add('active');
    li.innerHTML = `<a href="staff.html"><span>Состав</span></a>`;
    const adminItem = navMenu.querySelector('li[data-page="admin.html"]:not([id])');
    if (adminItem) { navMenu.insertBefore(li, adminItem); return; }
    const dtpItem = navMenu.querySelector('li[data-page="dtp.html"]:not([id])');
    if (dtpItem) { navMenu.insertBefore(li, dtpItem); return; }
    navMenu.appendChild(li);
}

function restrictNavItems(profile) {
    const restricted = {
        'create.html':       ['inspector_reo', 'chief_reo', 'chief_vai'],
        'exam.html':         ['inspector_reo', 'chief_reo', 'chief_vai'],
        'tech.html':         ['inspector_reo', 'chief_reo', 'chief_vai'],
        'applications.html': ['inspector_reo',
                              'chief_reo', 'chief_vai']
    };
    document.querySelectorAll('.eis-nav-item').forEach(item => {
        const page = item.dataset.page;
        if (restricted[page]) {
            item.style.display = restricted[page].includes(profile.role) ? 'flex' : 'none';
        }
    });
}

// ================================================================
// АВТОРИЗАЦИЯ — стартует НЕМЕДЛЕННО, не ждёт вёрстки
// ================================================================
let guardProfilePromise = null;

async function initGuard() {
    if (typeof supabaseClient === 'undefined') {
        console.error('[guard] supabaseClient не загружен!');
        return null;
    }

    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) {
        const currentPath = window.location.pathname.split('/').pop() || 'index.html';
        sessionStorage.setItem('redirect_after_login', currentPath);
        window.location.href = 'login.html';
        return null;
    }

    const profile = await getCurrentProfile();
    if (!profile) {
        await supabaseClient.auth.signOut();
        window.location.href = 'login.html';
        return null;
    }

    if (profile.role === 'logistics_commander') {
        window.location.href = 'logistics.html';
        return null;
    }

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const allowedRoles = PAGE_ACCESS[currentPage];
    if (allowedRoles && !allowedRoles.includes(profile.role)) {
        sessionStorage.setItem('flash_message', 'Недостаточно прав для доступа к этой странице');
        sessionStorage.setItem('flash_message_type', 'warning');
        window.location.href = 'index.html';
        return null;
    }

    window.currentUser = session.user;
    window.currentProfile = profile;

    hideReadOnlyUi();
    document.documentElement.setAttribute('data-authenticated', 'true');

    // ★ user-ready летит СРАЗУ после профиля — не ждём вёрстку
    document.dispatchEvent(new CustomEvent('user-ready', { detail: profile }));

    const flash = sessionStorage.getItem('flash_message');
    if (flash) {
        const flashType = sessionStorage.getItem('flash_message_type') || 'info';
        sessionStorage.removeItem('flash_message');
        sessionStorage.removeItem('flash_message_type');
        setTimeout(() => showToast(flash, flashType), 400);
    }

    return profile;
}

// Стартуем немедленно — auth не зависит от DOM
guardProfilePromise = initGuard();

// ================================================================
// ШАПКА/НАВИГАЦИЯ — когда готова вёрстка И профиль
// ================================================================
async function __applyGuardUi() {
    if (!guardProfilePromise) return;
    const profile = await guardProfilePromise;
    if (!profile) return;

    restrictNavItems(profile);
    updateHeader(profile);
    addAdminMenuItem(profile);
    addStaffMenuItem(profile);
}

document.addEventListener('layout-ready', __applyGuardUi, { once: true });

// На случай если layout уже успел отрисоваться до этого скрипта
if (document.querySelector('.eis-header-right')) {
    __applyGuardUi();
}

// ----------------------------------------------------------------
// Экспорт (runGuard оставлен как алиас для обратной совместимости)
// ----------------------------------------------------------------
window.ROLE_LABELS = ROLE_LABELS;
window.PAGE_ACCESS = PAGE_ACCESS;
window.addAdminMenuItem = addAdminMenuItem;
window.addStaffMenuItem = addStaffMenuItem;
window.runGuard = initGuard;
window.initGuard = initGuard;
window.updateHeader = updateHeader;
window.restrictNavItems = restrictNavItems;
window.shortName = shortName;

window.isReadOnlyUser = isReadOnlyUser;
window.canWriteToDB = canWriteToDB;
window.blockWrite = blockWrite;
window.hideReadOnlyUi = hideReadOnlyUi;