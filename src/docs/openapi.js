/** @type {Record<string, unknown>} */
const openapiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Taskmaster Pro API",
    description:
      "REST API for managing tasks: CRUD, optional filter by status (`pending` / `completed`), and Zod-backed request validation.",
    version: "1.0.0",
  },
  servers: [
    {
      url: "/",
      description: "Current server",
    },
  ],
  tags: [
    { name: "Health", description: "Availability check" },
    { name: "Tasks", description: "Task operations" },
  ],
  components: {
    schemas: {
      Task: {
        type: "object",
        required: ["id", "title", "description", "status", "createdAt"],
        properties: {
          id: { type: "integer", example: 1 },
          title: { type: "string", maxLength: 500, example: "Buy milk" },
          description: {
            type: "string",
            nullable: true,
            maxLength: 5000,
            example: "Lactose-free",
          },
          status: {
            type: "string",
            enum: ["pending", "completed"],
            example: "pending",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            description: "Creation timestamp (ISO 8601)",
          },
        },
      },
      TaskEnvelope: {
        type: "object",
        required: ["data"],
        properties: {
          data: { $ref: "#/components/schemas/Task" },
        },
      },
      TaskListEnvelope: {
        type: "object",
        required: ["data"],
        properties: {
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Task" },
          },
        },
      },
      CreateTaskBody: {
        type: "object",
        required: ["title"],
        properties: {
          title: {
            type: "string",
            minLength: 1,
            maxLength: 500,
            example: "New task",
          },
          description: {
            type: "string",
            nullable: true,
            maxLength: 5000,
          },
          status: {
            type: "string",
            enum: ["pending", "completed"],
            description: "Defaults to `pending` when omitted",
          },
        },
      },
      UpdateTaskBody: {
        type: "object",
        minProperties: 1,
        description:
          "At least one field must be sent. Same length constraints as on create.",
        properties: {
          title: { type: "string", minLength: 1, maxLength: 500 },
          description: { type: "string", nullable: true, maxLength: 5000 },
          status: { type: "string", enum: ["pending", "completed"] },
        },
      },
      HealthResponse: {
        type: "object",
        required: ["ok"],
        properties: {
          ok: { type: "boolean", example: true },
        },
      },
      ErrorResponse: {
        type: "object",
        required: ["error"],
        properties: {
          error: { type: "string", example: "Task not found" },
        },
      },
      ValidationErrorResponse: {
        type: "object",
        required: ["error", "details"],
        properties: {
          error: { type: "string", example: "Validation failed" },
          details: {
            type: "object",
            additionalProperties: {
              type: "array",
              items: { type: "string" },
            },
            description: "Field-level messages (Zod `flatten` shape)",
          },
        },
      },
    },
    parameters: {
      TaskId: {
        name: "id",
        in: "path",
        required: true,
        schema: { type: "integer", minimum: 1 },
        description: "Numeric task identifier",
      },
      TaskStatusFilter: {
        name: "status",
        in: "query",
        required: false,
        schema: { type: "string", enum: ["pending", "completed"] },
        description: "Filter the list by task status",
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Service health",
        operationId: "getHealth",
        responses: {
          "200": {
            description: "Service is up",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/HealthResponse" },
              },
            },
          },
        },
      },
    },
    "/api/tasks": {
      get: {
        tags: ["Tasks"],
        summary: "List tasks",
        description:
          "Returns all tasks ordered by `createdAt` descending. Optionally filters by `status`.",
        operationId: "listTasks",
        parameters: [{ $ref: "#/components/parameters/TaskStatusFilter" }],
        responses: {
          "200": {
            description: "Task list",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TaskListEnvelope" },
              },
            },
          },
          "400": {
            description: "Invalid query (e.g. disallowed `status` value)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationErrorResponse" },
              },
            },
          },
          "500": {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      post: {
        tags: ["Tasks"],
        summary: "Create task",
        operationId: "createTask",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateTaskBody" },
            },
          },
        },
        responses: {
          "201": {
            description: "Task created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TaskEnvelope" },
              },
            },
          },
          "400": {
            description: "Invalid request body",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationErrorResponse" },
              },
            },
          },
          "500": {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/tasks/{id}": {
      get: {
        tags: ["Tasks"],
        summary: "Get task by id",
        operationId: "getTaskById",
        parameters: [{ $ref: "#/components/parameters/TaskId" }],
        responses: {
          "200": {
            description: "Task found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TaskEnvelope" },
              },
            },
          },
          "400": {
            description: "Non-numeric or invalid `id`",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationErrorResponse" },
              },
            },
          },
          "404": {
            description: "Task does not exist",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "500": {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      patch: {
        tags: ["Tasks"],
        summary: "Update task (partial)",
        operationId: "updateTask",
        parameters: [{ $ref: "#/components/parameters/TaskId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateTaskBody" },
            },
          },
        },
        responses: {
          "200": {
            description: "Task updated",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TaskEnvelope" },
              },
            },
          },
          "400": {
            description: "Invalid body or `id`",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationErrorResponse" },
              },
            },
          },
          "404": {
            description: "Task not found or Prisma record missing",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "500": {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      delete: {
        tags: ["Tasks"],
        summary: "Delete task",
        operationId: "deleteTask",
        parameters: [{ $ref: "#/components/parameters/TaskId" }],
        responses: {
          "204": {
            description: "Deleted successfully (no response body)",
          },
          "400": {
            description: "Invalid `id`",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationErrorResponse" },
              },
            },
          },
          "404": {
            description: "Task does not exist",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          "500": {
            description: "Internal server error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
  },
};

module.exports = openapiDocument;
