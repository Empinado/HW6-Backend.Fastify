const fs = require("fs/promises");
const path = require("path");

const TEST_FILES_DIR = path.join(__dirname, "test-files");
const CPU_LIMIT = 1_000_000_000;

function calculateSum(limit) {
  let sum = 0;

  for (let i = 1; i <= limit; i += 1) {
    sum += i;
  }

  return sum;
}

async function readFiles() {
  const files = Array.from({ length: 10 }, (_, index) =>
    path.join(TEST_FILES_DIR, `file-${index + 1}.txt`)
  );

  return Promise.all(files.map((file) => fs.readFile(file, "utf8")));
}

async function main() {
  console.time("I/O-bound");
  await readFiles();
  console.timeEnd("I/O-bound");

  setTimeout(() => console.log("I should fire in 100ms"), 100);

  console.time("CPU-bound");
  const result = calculateSum(CPU_LIMIT);
  console.timeEnd("CPU-bound");

  console.log({ result });

  // I/O-bound операции уходят в системные механизмы/libuv и не держат JS-поток занятым всё время.
  // CPU-bound цикл выполняется прямо в основном JS-потоке, поэтому Event Loop не может вовремя обработать setTimeout.
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
