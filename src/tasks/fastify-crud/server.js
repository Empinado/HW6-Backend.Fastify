const fastify = require("fastify")({ logger: true });

const PORT = 3000;

const categories = [];
const products = [];
const users = [];

let nextCategoryId = 1;
let nextProductId = 1;
let nextUserId = 1;

const categoryBodySchema = {
  type: "object",
  required: ["name"],
  additionalProperties: false,
  properties: {
    name: { type: "string", minLength: 1, maxLength: 50 },
    description: { type: "string", maxLength: 300 },
  },
};

const productBodySchema = {
  type: "object",
  required: ["name", "price", "categoryId"],
  additionalProperties: false,
  properties: {
    name: { type: "string", minLength: 1, maxLength: 200 },
    price: { type: "number", minimum: 0.01 },
    categoryId: { type: "integer", minimum: 1 },
    inStock: { type: "boolean" },
  },
};

const userBodySchema = {
  type: "object",
  required: ["name", "email"],
  additionalProperties: false,
  properties: {
    name: { type: "string", minLength: 1, maxLength: 100 },
    email: { type: "string", format: "email" },
    role: { type: "string", enum: ["customer", "admin"] },
  },
};

function findById(collection, id) {
  return collection.find((item) => item.id === Number(id));
}

function findIndexById(collection, id) {
  return collection.findIndex((item) => item.id === Number(id));
}

function categoryExists(categoryId) {
  return categories.some((category) => category.id === Number(categoryId));
}

function emailExists(email, ignoredUserId) {
  return users.some(
    (user) => user.email === email && user.id !== Number(ignoredUserId)
  );
}

fastify.get("/api/categories", async () => {
  return categories;
});

fastify.get("/api/categories/:id", async (request, reply) => {
  const category = findById(categories, request.params.id);

  if (!category) {
    return reply.code(404).send({ error: "Category not found" });
  }

  return category;
});

fastify.post(
  "/api/categories",
  { schema: { body: categoryBodySchema } },
  async (request, reply) => {
    const category = {
      id: nextCategoryId,
      name: request.body.name,
      description: request.body.description ?? "",
    };

    nextCategoryId += 1;
    categories.push(category);

    return reply.code(201).send(category);
  }
);

fastify.put(
  "/api/categories/:id",
  { schema: { body: categoryBodySchema } },
  async (request, reply) => {
    const index = findIndexById(categories, request.params.id);

    if (index === -1) {
      return reply.code(404).send({ error: "Category not found" });
    }

    categories[index] = {
      ...categories[index],
      name: request.body.name,
      description: request.body.description ?? "",
    };

    return categories[index];
  }
);

fastify.delete("/api/categories/:id", async (request, reply) => {
  const index = findIndexById(categories, request.params.id);

  if (index === -1) {
    return reply.code(404).send({ error: "Category not found" });
  }

  const hasProducts = products.some(
    (product) => product.categoryId === Number(request.params.id)
  );

  if (hasProducts) {
    return reply.code(400).send({ error: "Category has products" });
  }

  const [deletedCategory] = categories.splice(index, 1);

  return deletedCategory;
});

fastify.get("/api/products", async (request) => {
  let result = [...products];

  if (request.query.categoryId !== undefined) {
    result = result.filter(
      (product) => product.categoryId === Number(request.query.categoryId)
    );
  }

  if (request.query.inStock !== undefined) {
    const inStock = request.query.inStock === "true";
    result = result.filter((product) => product.inStock === inStock);
  }

  return result;
});

fastify.get("/api/products/:id", async (request, reply) => {
  const product = findById(products, request.params.id);

  if (!product) {
    return reply.code(404).send({ error: "Product not found" });
  }

  return product;
});

fastify.post(
  "/api/products",
  { schema: { body: productBodySchema } },
  async (request, reply) => {
    if (!categoryExists(request.body.categoryId)) {
      return reply.code(400).send({ error: "Category not found" });
    }

    const product = {
      id: nextProductId,
      name: request.body.name,
      price: request.body.price,
      categoryId: request.body.categoryId,
      inStock: request.body.inStock ?? true,
      createdAt: new Date().toISOString(),
    };

    nextProductId += 1;
    products.push(product);

    return reply.code(201).send(product);
  }
);

fastify.put(
  "/api/products/:id",
  { schema: { body: productBodySchema } },
  async (request, reply) => {
    const index = findIndexById(products, request.params.id);

    if (index === -1) {
      return reply.code(404).send({ error: "Product not found" });
    }

    if (!categoryExists(request.body.categoryId)) {
      return reply.code(400).send({ error: "Category not found" });
    }

    products[index] = {
      ...products[index],
      name: request.body.name,
      price: request.body.price,
      categoryId: request.body.categoryId,
      inStock: request.body.inStock ?? true,
    };

    return products[index];
  }
);

fastify.delete("/api/products/:id", async (request, reply) => {
  const index = findIndexById(products, request.params.id);

  if (index === -1) {
    return reply.code(404).send({ error: "Product not found" });
  }

  const [deletedProduct] = products.splice(index, 1);

  return deletedProduct;
});

fastify.get("/api/users", async (request) => {
  if (!request.query.role) {
    return users;
  }

  return users.filter((user) => user.role === request.query.role);
});

fastify.get("/api/users/:id", async (request, reply) => {
  const user = findById(users, request.params.id);

  if (!user) {
    return reply.code(404).send({ error: "User not found" });
  }

  return user;
});

fastify.post(
  "/api/users",
  { schema: { body: userBodySchema } },
  async (request, reply) => {
    if (emailExists(request.body.email)) {
      return reply.code(409).send({ error: "Email already exists" });
    }

    const user = {
      id: nextUserId,
      name: request.body.name,
      email: request.body.email,
      role: request.body.role ?? "customer",
      createdAt: new Date().toISOString(),
    };

    nextUserId += 1;
    users.push(user);

    return reply.code(201).send(user);
  }
);

fastify.put(
  "/api/users/:id",
  { schema: { body: userBodySchema } },
  async (request, reply) => {
    const index = findIndexById(users, request.params.id);

    if (index === -1) {
      return reply.code(404).send({ error: "User not found" });
    }

    if (emailExists(request.body.email, request.params.id)) {
      return reply.code(409).send({ error: "Email already exists" });
    }

    users[index] = {
      ...users[index],
      name: request.body.name,
      email: request.body.email,
      role: request.body.role ?? "customer",
    };

    return users[index];
  }
);

fastify.delete("/api/users/:id", async (request, reply) => {
  const index = findIndexById(users, request.params.id);

  if (index === -1) {
    return reply.code(404).send({ error: "User not found" });
  }

  const [deletedUser] = users.splice(index, 1);

  return deletedUser;
});

fastify.listen({ port: PORT }, (error, address) => {
  if (error) {
    fastify.log.error(error);
    process.exit(1);
  }

  fastify.log.info(`CRUD server is running at ${address}`);
});
