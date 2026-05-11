const { add } = require("./math.cjs");

console.log(add(2, 3));

// В .cjs файле нельзя просто так использовать import, потому что .cjs явно считается CommonJS-модулем.
// В .mjs файле нельзя просто так использовать require, потому что .mjs явно считается ESM-модулем.
// "type": "module" в package.json делает обычные .js файлы ESM-модулями; без него .js обычно работает как CommonJS.
