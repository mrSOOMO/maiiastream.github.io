/**
 * setup.mjs — одноразовый скрипт настройки пароля
 *
 * Что делает:
 *  1. Спрашивает пароль
 *  2. Считает Argon2id хэш (те же параметры что в index.html)
 *  3. Удаляет старые .ok файлы
 *  4. Создаёт новый файл {хэш}.ok
 *  5. Запускает локальный сервер на http://localhost:3000 для теста
 *
 * Запуск:   node setup.mjs
 * После теста нажми Ctrl+C чтобы остановить сервер.
 */

import { argon2id } from 'hash-wasm';
import { createInterface } from 'readline';
import { writeFileSync, readdirSync, unlinkSync, readFileSync, existsSync } from 'fs';
import { createServer } from 'http';
import { extname, join } from 'path';

// ── Параметры — должны совпадать с index.html ──────────────────────────────
const SALT        = 'maiiastream2024!!';
const ITERATIONS  = 3;
const MEMORY      = 65536;
const PARALLELISM = 1;
const HASH_LEN    = 32;
// ───────────────────────────────────────────────────────────────────────────

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js':   'application/javascript',
    '.css':  'text/css',
    '.ok':   'text/plain',
    '.png':  'image/png',
    '.jpg':  'image/jpeg',
    '.svg':  'image/svg+xml',
    '.ico':  'image/x-icon',
    '.json': 'application/json',
    '.wasm': 'application/wasm',
};

// Спрашиваем пароль в терминале (не отображается)
function askPassword() {
    return new Promise((resolve) => {
        const rl = createInterface({ input: process.stdin, output: process.stdout });
        process.stdout.write('Введи пароль: ');
        // Скрываем ввод
        if (process.stdin.isTTY) process.stdin.setRawMode(true);
        let password = '';
        process.stdin.on('data', (char) => {
            char = char.toString();
            if (char === '\n' || char === '\r' || char === '\u0004') {
                if (process.stdin.isTTY) process.stdin.setRawMode(false);
                process.stdout.write('\n');
                rl.close();
                resolve(password);
            } else if (char === '\u0003') {
                process.exit();
            } else if (char === '\u007f') {
                password = password.slice(0, -1);
            } else {
                password += char;
            }
        });
    });
}

// Удаляем старые .ok файлы
function removeOldOkFiles() {
    const files = readdirSync('.');
    const old = files.filter(f => f.endsWith('.ok'));
    if (old.length > 0) {
        old.forEach(f => { unlinkSync(f); console.log(`🗑️  Удалён старый файл: ${f}`); });
    }
}

// Локальный HTTP сервер
function startServer(port = 3000) {
    const server = createServer((req, res) => {
        let filePath = '.' + req.url.split('?')[0];
        if (filePath === './') filePath = './index.html';

        if (!existsSync(filePath)) {
            res.writeHead(404); res.end('Not found'); return;
        }

        const ext = extname(filePath);
        const mime = MIME[ext] || 'application/octet-stream';

        try {
            const data = readFileSync(filePath);
            res.writeHead(200, { 'Content-Type': mime });
            res.end(data);
        } catch {
            res.writeHead(500); res.end('Error');
        }
    });

    server.listen(port, () => {
        console.log(`\n🌐 Локальный сервер запущен: http://localhost:${port}`);
        console.log('   Открой эту ссылку в браузере и проверь вход.');
        console.log('   Нажми Ctrl+C чтобы остановить.\n');
    });
}

// ── Главная логика ──────────────────────────────────────────────────────────
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('  Настройка пароля — Streamer Multi-Tool');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const password = await askPassword();

if (!password) {
    console.error('❌ Пароль не может быть пустым!');
    process.exit(1);
}

console.log('\n⏳ Считаю Argon2id хэш (это займёт 1-2 секунды)...');

const hash = await argon2id({
    password,
    salt: SALT,
    parallelism: PARALLELISM,
    iterations: ITERATIONS,
    memorySize: MEMORY,
    hashLength: HASH_LEN,
    outputType: 'hex'
});

removeOldOkFiles();

const fileName = `${hash}.ok`;
writeFileSync(fileName, 'ok');
console.log(`✅ Создан файл-ключ: ${fileName}`);
console.log('\n📁 Не забудь залить этот файл на GitHub вместе с index.html и argon2.min.js!\n');

startServer(3000);
