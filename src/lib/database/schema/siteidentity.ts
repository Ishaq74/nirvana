import { pgTable, varchar, integer, timestamp } from 'drizzle-orm/pg-core';

export const siteSettings = pgTable('site_settings', {
  id: integer('id').primaryKey(),
  site_name: varchar('site_name', { length: 128 }).default('Neill Beauty'),
  site_description: varchar('site_description', { length: 512 }),
  contact_email: varchar('contact_email', { length: 128 }),
  contact_phone: varchar('contact_phone', { length: 32 }),
  contact_address: varchar('contact_address', { length: 256 }),
  social_instagram: varchar('social_instagram', { length: 128 }),
  social_facebook: varchar('social_facebook', { length: 128 }),
  social_tiktok: varchar('social_tiktok', { length: 128 }),
  business_hours: varchar('business_hours', { length: 128 }),
  updated_at: timestamp('updated_at', { mode: 'string' }).defaultNow(),
  smtp_host: varchar('smtp_host', { length: 128 }),
  smtp_port: integer('smtp_port').default(587),
  smtp_username: varchar('smtp_username', { length: 128 }),
  smtp_password: varchar('smtp_password', { length: 128 }),
  smtp_secure: integer('smtp_secure').default(1),
  smtp_from_name: varchar('smtp_from_name', { length: 128 }).default('Neill Beauty Contact'),
});