// ============================================================
// Вход и регистрация через Firebase Authentication
// ============================================================

import { auth } from './firebase-config.js';
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const msg = document.getElementById('msg');
const emailEl = document.getElementById('email');
const passEl = document.getElementById('password');

// ---------- Вход ----------
document.getElementById('login-btn').onclick = async () => {
    msg.textContent = '';
    msg.className = 'error';

    if (!emailEl.value || !passEl.value) {
        msg.textContent = 'Заполните email и пароль.';
        return;
    }

    try {
        await signInWithEmailAndPassword(auth, emailEl.value, passEl.value);
        location.href = 'index.html';
    } catch (e) {
        let text = 'Ошибка входа.';
        if (e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password') {
            text = 'Неверный email или пароль.';
        } else if (e.code === 'auth/user-not-found') {
            text = 'Пользователь с таким email не найден.';
        } else if (e.code === 'auth/invalid-email') {
            text = 'Некорректный email.';
        }
        msg.textContent = text;
        console.error(e);
    }
};

// ---------- Регистрация ----------
document.getElementById('register-btn').onclick = async () => {
    msg.textContent = '';
    msg.className = 'error';

    if (!emailEl.value || !passEl.value) {
        msg.textContent = 'Заполните email и пароль.';
        return;
    }
    if (passEl.value.length < 6) {
        msg.textContent = 'Пароль должен быть не короче 6 символов.';
        return;
    }

    try {
        const cred = await createUserWithEmailAndPassword(auth, emailEl.value, passEl.value);
        await updateProfile(cred.user, {
            displayName: emailEl.value.split('@')[0]
        });
        msg.className = 'success';
        msg.textContent = 'Аккаунт создан! Войдите с этими данными.';
    } catch (e) {
        let text = 'Ошибка регистрации.';
        if (e.code === 'auth/email-already-in-use') {
            text = 'Этот email уже используется.';
        } else if (e.code === 'auth/weak-password') {
            text = 'Слишком слабый пароль.';
        } else if (e.code === 'auth/invalid-email') {
            text = 'Некорректный email.';
        }
        msg.textContent = text;
        console.error(e);
    }
};