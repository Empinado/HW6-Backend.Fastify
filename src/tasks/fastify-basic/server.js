const fastify = require("fastify")({ logger: true });

const PORT = 3000;

fastify.get("/", async () => {
  return { message: "Server is running" };
});

fastify.get("/health", async () => {
  return {
    status: "ok",
    uptime: process.uptime(),
  };
});

fastify.get("/time", async () => {
  const now = new Date();

  return {
    iso: now.toISOString(),
    unix: now.getTime(),
  };
});

async function shutdown() {
  try {
    await fastify.close();
    console.log("Server closed");
    process.exit(0);
  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

fastify.listen({ port: PORT }, (error, address) => {
  if (error) {
    fastify.log.error(error);
    process.exit(1);
  }

  fastify.log.info(`Server is running at ${address}`);
});
