const { PrismaClient } = require('@prisma/client');

// Singleton Prisma client — sab controllers isi ko use karenge
// (multiple PrismaClient instances banane se connection pool exhaust ho sakta hai)
const prisma = new PrismaClient();

module.exports = prisma;
