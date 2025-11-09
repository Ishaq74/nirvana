import { pgTable, varchar, integer, timestamp } from 'drizzle-orm/pg-core';

export const reservations = pgTable('reservations', {
  id: integer('id').primaryKey().notNull(),
  name: varchar('name', { length: 128 }),
  email: varchar('email', { length: 256 }),
  phone: varchar('phone', { length: 64 }),
  service_type: varchar('service_type', { length: 64 }),
  service_name: varchar('service_name', { length: 128 }),
  preferred_date: varchar('preferred_date', { length: 32 }),
  preferred_time: varchar('preferred_time', { length: 32 }),
  message: varchar('message', { length: 1024 }),
  status: varchar('status', { length: 32 }).default('pending'),
  created_at: timestamp('created_at', { mode: 'string' }).defaultNow(),
  updated_at: timestamp('updated_at', { mode: 'string' }).defaultNow(),
});
