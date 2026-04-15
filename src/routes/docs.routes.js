const swaggerUi = require("swagger-ui-express");
const openapiDocument = require("../docs/openapi");

const swaggerUiOptions = {
  customSiteTitle: "Taskmaster Pro API — Swagger",
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: "list",
    filter: true,
    tryItOutEnabled: true,
  },
};

/**
 * @param {import("express").Application} app
 */
function registerDocs(app) {
  app.get("/openapi.json", (req, res) => {
    res.json(openapiDocument);
  });

  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(openapiDocument, swaggerUiOptions),
  );
}

module.exports = { registerDocs };
