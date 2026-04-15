const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  await prisma.task.deleteMany({});

  await prisma.task.createMany({
    data: [
      {
        title: "Configurar entorno de desarrollo",
        description: "Instalar dependencias, Prisma y variables de entorno.",
        status: "COMPLETED",
      },
      {
        title: "Diseñar modelo de tareas",
        description: "Definir campos id, título, descripción, estado y fecha.",
        status: "COMPLETED",
      },
      {
        title: "Implementar endpoints REST",
        description: "CRUD bajo /api/tasks con validación y manejo de errores.",
        status: "PENDING",
      },
      {
        title: "Añadir filtro por estado",
        description: "GET /api/tasks?status=pending|completed",
        status: "PENDING",
      },
      {
        title: "Escribir pruebas automatizadas",
        description: null,
        status: "PENDING",
      },
    ],
  });

  const count = await prisma.task.count();
  console.log(`Seed completado: ${count} tareas insertadas.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
