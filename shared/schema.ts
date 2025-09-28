import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const files = pgTable("files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerUid: varchar("owner_uid").notNull(),
  username: text("username"),
  originalFilename: text("original_filename").notNull(),
  mimetype: text("mimetype").notNull(),
  size: integer("size").notNull(),
  encryptedData: text("encrypted_data").notNull(), // Encrypted file data (JSON string)
  uploadTimestamp: timestamp("upload_timestamp").notNull().default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertFileSchema = createInsertSchema(files).pick({
  ownerUid: true,
  username: true,
  originalFilename: true,
  mimetype: true,
  size: true,
  encryptedData: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertFile = z.infer<typeof insertFileSchema>;
export type File = typeof files.$inferSelect;
