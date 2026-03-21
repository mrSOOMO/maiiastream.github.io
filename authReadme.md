Отлично! Теперь у тебя есть имя файла. Вот полная инструкция на будущее — сохрани её:

---

## 🔐 Инструкция: смена пароля

### Шаг 1 — Убедись что установлен `hash-wasm`
```bash
npm install hash-wasm
```

### Шаг 2 — Создай `gen-hash.mjs`
```js
import { argon2id } from 'hash-wasm';

const password = 'ТВОЙ_ПАРОЛЬ_ЗДЕСЬ';
const salt = 'maiiastream2024!!';

const hash = await argon2id({
    password: password,
    salt: salt,
    parallelism: 1,
    iterations: 3,
    memorySize: 65536,
    hashLength: 32,
    outputType: 'hex'
});

console.log('Имя файла:', hash + '.ok');
```

### Шаг 3 — Запусти и скопируй результат
```bash
node gen-hash.mjs
```

### Шаг 4 — Создай файл-ключ в репозитории
Создай файл с именем из результата, например:
```
cdc27bc0....ok
```
Содержимое файла — одно слово:
```
ok
```

### Шаг 5 — Удали старый `.ok` файл
Если меняешь пароль — старый `.ok` файл нужно удалить из репозитория.

### Шаг 6 — Удали `gen-hash.mjs`
```bash
del gen-hash.mjs
```
⚠️ Обязательно — там твой пароль в открытом виде!

### Шаг 7 — Залей изменения на GitHub
Через IntelliJ: commit → push.

---

Теперь создай файл `cdc27bc0....ok` (с полным именем которое выдал скрипт) в папке проекта, содержимое `ok`, удали `gen-hash.mjs` и залей на GitHub. Старый `.ok` файл не забудь удалить!