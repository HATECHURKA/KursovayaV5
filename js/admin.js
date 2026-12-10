// ============================================================
// Админ-панель: проверка доступа, добавление и удаление записей
// ============================================================

import { db, auth, ADMIN_EMAIL } from './firebase-config.js';
import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ---------- 1. Проверка доступа ----------
onAuthStateChanged(auth, (user) => {
    if (!user || user.email !== ADMIN_EMAIL) {
        document.getElementById('access-denied').style.display = 'block';
        document.getElementById('admin-content').style.display = 'none';
        return;
    }
    document.getElementById('access-denied').style.display = 'none';
    document.getElementById('admin-content').style.display = 'block';
    loadScores();
});

// ---------- Выход ----------
document.getElementById('logout').onclick = async (e) => {
    e.preventDefault();
    await signOut(auth);
    location.href = 'index.html';
};

// ---------- 2. Чтение + удаление ----------
function loadScores() {
    const tbody = document.getElementById('admin-body');

    onSnapshot(collection(db, 'scores'), (snap) => {
        tbody.innerHTML = '';

        if (snap.empty) {
            tbody.innerHTML = '<tr><td colspan="4" class="loading">Записей нет</td></tr>';
            return;
        }

        snap.forEach(d => {
            const p = d.data();
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.playerName || '—'}</td>
                <td>${Number(p.score).toLocaleString('ru-RU')}</td>
                <td>${p.gameTitle || '—'}</td>
                <td><button class="btn-delete" data-id="${d.id}">Удалить</button></td>
            `;
            tbody.appendChild(tr);
        });

        tbody.querySelectorAll('.btn-delete').forEach(btn => {
            btn.onclick = async () => {
                if (!confirm('Удалить эту запись?')) return;
                try {
                    await deleteDoc(doc(db, 'scores', btn.dataset.id));
                } catch (e) {
                    alert('Ошибка удаления: ' + e.message);
                    console.error(e);
                }
            };
        });
    }, (error) => {
        console.error('Ошибка загрузки:', error);
        tbody.innerHTML = '<tr><td colspan="4" class="loading">Ошибка загрузки</td></tr>';
    });
}

// ---------- 3. Добавление ----------
document.getElementById('add-btn').onclick = async () => {
    const msg = document.getElementById('add-msg');
    msg.textContent = '';
    msg.className = 'error';

    const playerName = document.getElementById('playerName').value.trim();
    const score = parseInt(document.getElementById('score').value, 10);
    const gameTitle = document.getElementById('gameTitle').value.trim();

    if (!playerName) {
        msg.textContent = 'Введите имя игрока.';
        return;
    }
    if (isNaN(score) || score < 0) {
        msg.textContent = 'Введите корректное число очков.';
        return;
    }

    try {
        await addDoc(collection(db, 'scores'), {
            playerName: playerName,
            score: score,
            gameTitle: gameTitle || 'Без названия',
            createdAt: serverTimestamp()
        });

        document.getElementById('playerName').value = '';
        document.getElementById('score').value = '';
        document.getElementById('gameTitle').value = '';

        msg.className = 'success';
        msg.textContent = 'Запись успешно добавлена!';
    } catch (e) {
        msg.textContent = 'Ошибка добавления: ' + e.message;
        console.error(e);
    }
};