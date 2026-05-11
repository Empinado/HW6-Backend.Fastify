# Event Loop — ответы

## 1.1. Предсказание порядка выполнения

Мой ожидаемый порядок:

```text
1: sync start
12: sync end
6: nextTick
4: promise.then 1
5: promise.then 2
2: setTimeout 0
3: setImmediate
7: readFile callback
11: inner nextTick
10: inner promise
9: inner setImmediate
8: inner setTimeout 0
```

Сначала выполняется весь синхронный код, поэтому первыми будут `1: sync start` и `12: sync end`.

После синхронного кода Node.js очищает очередь микрозадач. При этом `process.nextTick` имеет приоритет выше, чем `Promise.then`, поэтому сначала выводится `6: nextTick`, а потом уже цепочка промисов: `4: promise.then 1` и `5: promise.then 2`.

Дальше Event Loop переходит к macrotasks. `setTimeout(..., 0)` выполняется на фазе `timers`, а `setImmediate` — на фазе `check`. В основном потоке их порядок иногда может зависеть от окружения, но обычно сначала срабатывает таймер, потом `setImmediate`.

`fs.readFile` — это I/O-операция. Её колбэк попадает в Event Loop после завершения чтения файла. Внутри этого колбэка снова сначала выполняется синхронный `console.log("7: readFile callback")`, потом микрозадачи: `process.nextTick` перед `Promise.then`, то есть `11` перед `10`.

После I/O-колбэка `setImmediate` обычно сработает раньше внутреннего `setTimeout(..., 0)`, потому что Event Loop после фазы `poll` переходит в фазу `check`. Поэтому внутри `readFile` сначала будет `9: inner setImmediate`, а потом `8: inner setTimeout 0`.

Важно: порядок `setTimeout(..., 0)` и `setImmediate`, которые объявлены в основном коде, в Node.js не стоит считать железно гарантированным. Но внутри I/O-колбэка порядок намного стабильнее: `setImmediate` обычно раньше таймера.
