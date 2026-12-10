// ============================================================
// Главная страница: загрузка рекордов, сортировка,
// отображение ссылок в зависимости от входа
// ============================================================

import { db, auth, ADMIN_EMAIL } from './firebase-config.js';
import {
    collection,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

let players = [];
let currentSort = { key: 'score', asc: false };

const tbody = document.getElementById('leaderboard-body');

// ---------- 1. Чтение из Firestore ----------
onSnapshot(collection(db, 'scores'), (snapshot) => {
    players = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    render(sortData(currentSort.key, currentSort.asc));
}, (error) => {
    console.error('Ошибка загрузки данных:', error);
    tbody.innerHTML = '<tr><td colspan="5" class="loading">Ошибка загрузки данных</td></tr>';
});

// ---------- 2. Отрисовка таблицы ----------
function render(data) {
    tbody.innerHTML = '';

    if (!data.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="loading">Пока нет рекордов</td></tr>';
        return;
    }

    data.forEach((p, i) => {
        const tr = document.createElement('tr');
        const rankClass = i < 3 ? `rank-${i + 1}` : '';

        let dateStr = '—';
        if (p.createdAt && typeof p.createdAt.toDate === 'function') {
            dateStr = p.createdAt.toDate().toLocaleDateString('ru-RU');
        }

        tr.innerHTML = `
            <td class="${rankClass}">${i + 1}</td>
            <td>${p.playerName || '—'}</td>
            <td class="score">${Number(p.score).toLocaleString('ru-RU')}</td>
            <td>${p.gameTitle || '—'}</td>
            <td>${dateStr}</td>
        `;
        tbody.appendChild(tr);
    });
}

// ---------- 3. Сортировка ----------
function sortData(key, asc) {
    return [...players].sort((a, b) => {
        let va = a[key];
        let vb = b[key];

        if (key === 'createdAt') {
            va = (va && typeof va.toDate === 'function') ? va.toDate() : new Date(0);
            vb = (vb && typeof vb.toDate === 'function') ? vb.toDate() : new Date(0);
        }

        if (typeof va === 'string') {
            return asc ? va.localeCompare(vb) : vb.localeCompare(va);
        }
        return asc ? va - vb : vb - va;
    });
}

// ---------- 4. Клики по заголовкам ----------
document.querySelectorAll('th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
        const key = th.dataset.sort;
        const asc = currentSort.key === key ? !currentSort.asc : true;
        currentSort = { key, asc };

        document.querySelectorAll('th').forEach(h => {
            h.classList.remove('sort-asc', 'sort-desc');
        });
        th.classList.add(asc ? 'sort-asc' : 'sort-desc');

        render(sortData(key, asc));
    });
});

// ---------- 5. Состояние авторизации ----------
onAuthStateChanged(auth, (user) => {
    const authLink = document.getElementById('auth-link');
    const adminLink = document.getElementById('admin-link');

    if (user) {
        authLink.textContent = 'Выйти';
        authLink.href = '#';
        authLink.onclick = async (e) => {
            e.preventDefault();
            await signOut(auth);
            location.reload();
        };
        if (user.email === ADMIN_EMAIL && adminLink) {
            adminLink.style.display = 'inline';
        }
    } else {
        authLink.textContent = 'Войти';
        authLink.href = 'login.html';
        authLink.onclick = null;
        if (adminLink) adminLink.style.display = 'none';
    }
});