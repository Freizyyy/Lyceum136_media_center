import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Categories for organizing articles
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  nameRu: varchar("nameRu", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }).notNull(),
  descriptionRu: text("descriptionRu"),
  descriptionEn: text("descriptionEn"),
  color: varchar("color", { length: 7 }).default("#000000"),
  icon: varchar("icon", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Articles/News posts
 */
export const articles = mysqlTable("articles", {
  id: int("id").autoincrement().primaryKey(),
  vkPostId: varchar("vkPostId", { length: 100 }).unique(),
  titleRu: varchar("titleRu", { length: 500 }).notNull(),
  titleEn: varchar("titleEn", { length: 500 }),
  contentRu: text("contentRu").notNull(),
  contentEn: text("contentEn"),
  excerptRu: varchar("excerptRu", { length: 500 }),
  excerptEn: varchar("excerptEn", { length: 500 }),
  categoryId: int("categoryId"),
  authorId: int("authorId"),
  featuredImage: varchar("featuredImage", { length: 500 }),
  viewCount: int("viewCount").default(0),
  likeCount: int("likeCount").default(0),
  isFeatured: boolean("isFeatured").default(false),
  isPublished: boolean("isPublished").default(true),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Article = typeof articles.$inferSelect;
export type InsertArticle = typeof articles.$inferInsert;

/**
 * Media files associated with articles
 */
export const media = mysqlTable("media", {
  id: int("id").autoincrement().primaryKey(),
  articleId: int("articleId").notNull(),
  type: mysqlEnum("type", ["image", "video"]).notNull(),
  url: varchar("url", { length: 500 }).notNull(),
  thumbnailUrl: varchar("thumbnailUrl", { length: 500 }),
  title: varchar("title", { length: 255 }),
  caption: text("caption"),
  order: int("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Media = typeof media.$inferSelect;
export type InsertMedia = typeof media.$inferInsert;

/**
 * VK API sync logs for tracking
 */
export const vkSyncLogs = mysqlTable("vkSyncLogs", {
  id: int("id").autoincrement().primaryKey(),
  lastSyncTime: timestamp("lastSyncTime"),
  postsProcessed: int("postsProcessed").default(0),
  status: mysqlEnum("status", ["success", "failed", "pending"]).default("pending"),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type VkSyncLog = typeof vkSyncLogs.$inferSelect;
export type InsertVkSyncLog = typeof vkSyncLogs.$inferInsert;

/**
 * Article likes/reactions tracking
 */
export const articleLikes = mysqlTable("articleLikes", {
  id: int("id").autoincrement().primaryKey(),
  articleId: int("articleId").notNull(),
  userId: int("userId"),
  ipHash: varchar("ipHash", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ArticleLike = typeof articleLikes.$inferSelect;
export type InsertArticleLike = typeof articleLikes.$inferInsert;

/**
 * Article views tracking
 */
export const articleViews = mysqlTable("articleViews", {
  id: int("id").autoincrement().primaryKey(),
  articleId: int("articleId").notNull(),
  userId: int("userId"),
  ipHash: varchar("ipHash", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ArticleView = typeof articleViews.$inferSelect;
export type InsertArticleView = typeof articleViews.$inferInsert;
