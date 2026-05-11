const fastify = require("fastify")({ logger: true });

const PORT = 3000;
const LIMIT = 5_000_000_000;
const CHUNK_SIZE = 100_000_000;

function calculateSumInChunks(limit, chunkSize) {
  return new Promise((resolve) => {
    let sum = 0;
    let current = 1;

    function runChunk() {
      const end = Math.min(current + chunkSize - 1, limit);

      for (; current <= end; current += 1) {
        sum += current;
      }

      if (current <= limit) {
        // Чанкирование разбивает тяжёлый цикл на части. setImmediate отдаёт управление Event Loop,
        // поэтому между частями сервер успевает обработать другие запросы, например GET /fast.
        setImmediate(runChunk);
        return;
      }

      resolve(sum);
    }

    runChunk();
  });
}

fastify.get("/fast", async () => {
  return { message: "I am fast" };
});

fastify.get("/slow", async () => {
  const result = await calculateSumInChunks(LIMIT, CHUNK_SIZE);

  return { result };
});

fastify.listen({ port: PORT }, (error, address) => {
  if (error) {
    fastify.log.error(error);
    process.exit(1);
  }

  fastify.log.info(`Server is running at ${address}`);
});
