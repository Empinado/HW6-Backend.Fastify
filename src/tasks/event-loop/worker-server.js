const path = require("path");
const { Worker } = require("worker_threads");
const fastify = require("fastify")({ logger: true });

const PORT = 3000;
const LIMIT = 5_000_000_000;

function runSlowWorker(limit) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(path.join(__dirname, "slow-worker.js"), {
      workerData: { limit },
    });

    worker.on("message", resolve);
    worker.on("error", reject);
    worker.on("exit", (code) => {
      if (code !== 0) {
        reject(new Error(`Worker stopped with exit code ${code}`));
      }
    });
  });
}

fastify.get("/fast", async () => {
  return { message: "I am fast" };
});

fastify.get("/slow", async () => {
  const result = await runSlowWorker(LIMIT);

  return { result };
});

// Чанкирование проще и не создаёт отдельный поток, но вычисление всё равно идёт в основном процессе частями.
// worker_threads сложнее, зато тяжёлая CPU-задача реально уходит в отдельный поток и почти не мешает Event Loop.

fastify.listen({ port: PORT }, (error, address) => {
  if (error) {
    fastify.log.error(error);
    process.exit(1);
  }

  fastify.log.info(`Server is running at ${address}`);
});
