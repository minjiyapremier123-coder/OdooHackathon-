import { PrismaClient } from '@prisma/client';
import { createClient } from '@libsql/client';

// 1. Import the entire module to bypass the strict named export bug
import * as libSqlModule from '@prisma/adapter-libsql';

// 2. Safely extract the constructor regardless of how TSX/Node wraps it
const PrismaLibSQL = 
  (libSqlModule as any).PrismaLibSQL || 
  (libSqlModule as any).default?.PrismaLibSQL || 
  (libSqlModule as any).default || 
  libSqlModule;

// 3. Create the pure JS database connection
const libsql = createClient({
  url: 'file:./prisma/dev.db',
});

// 4. Initialize the adapter and Prisma
const adapter = new PrismaLibSQL(libsql);
export const prisma = new PrismaClient({ adapter });