
---

**Создай файл `gen-hash.mjs`** в папке проекта:

Попробуем  пакет — чистый JS без нативной компиляции:

```bash
npm install hash-wasm
```

Затем замени содержимое `gen-hash.mjs` на:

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
    outputType: 'encoded'
});

console.log('Твой хэш:', hash);
```

```bash
node gen-hash.mjs
```


Теперь **скопируй хэш** который получился — он выглядит примерно так:
```
$argon2id$v=19$m=65536,t=3,p=1$...
```

Но его нельзя использовать напрямую как имя файла — содержит символы `$`, `/`, `=`. Поэтому добавим конвертацию в безопасное имя.

Замени содержимое `gen-hash.mjs` на:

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
    outputType: 'hex'  // просто hex — безопасен как имя файла
});

console.log('Имя файла:', hash + '.ok');
```

Запусти снова:

```bash
node gen-hash.mjs
```

Скопируй результат — это и будет имя файла который мы создадим в репозитории.


Нужно поменять `outputType` — ты запустил старую версию скрипта. Убедись что в файле написано именно `outputType: 'hex'` а не `'encoded'`, сохрани файл и запусти снова:

```bash
node gen-hash.mjs
```

Должна выйти строка из букв и цифр без `$` и `=`.
```
(venv) PS D:\maiiastream.github.io> node gen-hash.mjs
Имя файла: 0f893
```

Отлично! Вот твоё имя файла. Теперь:

---

**Шаг 4 — Создай файл-ключ в репозитории**

В папке проекта создай файл с точно таким именем:

```
0f893....ok
```

Содержимое файла — просто одно слово:
```
ok
```

---

**Шаг 5 — Удали `gen-hash.mjs`** из папки проекта — там остался твой пароль в открытом виде!

```bash
del gen-hash.mjs
```

---

После этого скажи и начнём обновлять `index.html` — заменим SHA-256 логику на Argon2id через `hash-wasm` прямо в браузере.