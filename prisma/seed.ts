import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Init seeding...');
  console.log('Cleaning existing data...');
  await prisma.task.deleteMany();

  const tasksData = [
    {
      title: 'Configurar servidor de desarrollo',
      description:
        'Instalar y configurar Node.js, Express y las dependencias necesarias para el proyecto.',
      status: 'completada',
    },
    {
      title: 'Implementar API REST',
      description: 'Crear endpoints para CRUD de tareas con validaciones apropiadas.',
      status: 'completada',
    },
    {
      title: 'Configurar WebSocket',
      description:
        'Implementar comunicación en tiempo real para sincronización de tareas entre clientes.',
      status: 'completada',
    },
    {
      title: 'Diseñar interfaz de usuario',
      description: 'Crear una interfaz responsiva y amigable para gestionar las tareas.',
      status: 'completada',
    },
    {
      title: 'Implementar sistema de notificaciones',
      description: 'Agregar toasts y notificaciones para mejorar la experiencia del usuario.',
      status: 'en_progreso',
    },
    {
      title: 'Escribir tests unitarios',
      description: 'Crear suite de tests para validar la funcionalidad del backend.',
      status: 'en_progreso',
    },
    {
      title: 'Configurar CI/CD',
      description: 'Implementar pipeline de integración y despliegue continuo.',
      status: 'pendiente',
    },
    {
      title: 'Documentar API',
      description: 'Crear documentación completa de la API usando Swagger/OpenAPI.',
      status: 'pendiente',
    },
    {
      title: 'Optimizar rendimiento',
      description: 'Analizar y mejorar el rendimiento de las consultas a la base de datos.',
      status: 'pendiente',
    },
    {
      title: 'Implementar autenticación',
      description: 'Agregar sistema de usuarios y autenticación JWT.',
      status: 'pendiente',
    },
    {
      title: 'Configurar monitoreo',
      description: 'Implementar logging y métricas para monitorear la aplicación en producción.',
      status: 'pendiente',
    },
    {
      title: 'Revisar código',
      description: 'Realizar code review y refactoring para mejorar la calidad del código.',
      status: 'pendiente',
    },
  ];

  console.log(`Creating ${tasksData.length} sample tasks...`);

  for (const taskData of tasksData) {
    const task = await prisma.task.create({
      data: taskData,
    });
    console.log(`Task created: "${task.title}" (ID: ${task.id})`);
  }

  console.log('\nSeeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:');
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
