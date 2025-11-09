import { pgTable, serial, varchar, integer, timestamp } from 'drizzle-orm/pg-core';

export const timeSlots = pgTable('time_slots', {
  id: serial('id').primaryKey(),
  date: varchar('date', { length: 32 }).notNull(),
  startTime: varchar('start_time', { length: 16 }).notNull(),
  endTime: varchar('end_time', { length: 16 }).notNull(),
  serviceType: varchar('service_type', { length: 64 }),
  notes: varchar('notes', { length: 512 }),
  isAvailable: integer('is_available').default(1),
  reservedBy: varchar('reserved_by', { length: 128 }),
  createdAt: timestamp('created_at', { mode: 'string' }).defaultNow(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).defaultNow(),
});
