const { z } = require("zod");

const taskStatusSchema = z.enum(["pending", "completed"]);

const createTaskSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: "title is required" })
      .min(1, "title cannot be empty")
      .max(500, "title is too long"),
    description: z.string().max(5000).optional().nullable(),
    status: taskStatusSchema.optional(),
  }),
});

const updateTaskSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive("id must be a positive integer"),
  }),
  body: z
    .object({
      title: z.string().min(1).max(500).optional(),
      description: z.string().max(5000).optional().nullable(),
      status: taskStatusSchema.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "at least one field must be provided for update",
    }),
});

const taskIdParamSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive("id must be a positive integer"),
  }),
});

const listTasksQuerySchema = z.object({
  query: z.object({
    status: taskStatusSchema.optional(),
  }),
});

function mapApiStatusToPrisma(status) {
  return status === "completed" ? "COMPLETED" : "PENDING";
}

function mapPrismaStatusToApi(status) {
  return status === "COMPLETED" ? "completed" : "pending";
}

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  taskIdParamSchema,
  listTasksQuerySchema,
  mapApiStatusToPrisma,
  mapPrismaStatusToApi,
};
