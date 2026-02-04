import { eq, desc, like, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, articles, categories, media, articleLikes, articleViews } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Article queries

export async function getArticles(limit: number = 20, offset: number = 0, categoryId?: number) {
  const db = await getDb();
  if (!db) return [];

  let whereCondition: any = eq(articles.isPublished, true);
  if (categoryId) {
    whereCondition = and(eq(articles.isPublished, true), eq(articles.categoryId, categoryId));
  }

  return db
    .select()
    .from(articles)
    .where(whereCondition)
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset);
}

export async function getArticleById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getArticleByVkPostId(vkPostId: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(articles).where(eq(articles.vkPostId, vkPostId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function searchArticles(query: string, limit: number = 20, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(articles)
    .where(
      and(
        eq(articles.isPublished, true),
        like(articles.titleRu, `%${query}%`)
      )
    )
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset)
    .execute();
}

export async function getFeaturedArticles(limit: number = 5) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(articles)
    .where(and(eq(articles.isPublished, true), eq(articles.isFeatured, true)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
}

export async function getArticleMedia(articleId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(media).where(eq(media.articleId, articleId)).orderBy(sql`\`order\``);
}

export async function getCategories() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(categories).orderBy(categories.nameRu);
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getCategoryBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getArticleCount(categoryId?: number) {
  const db = await getDb();
  if (!db) return 0;

  let whereCondition: any = eq(articles.isPublished, true);
  if (categoryId) {
    whereCondition = and(eq(articles.isPublished, true), eq(articles.categoryId, categoryId));
  }

  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(articles).where(whereCondition);
  return result[0]?.count || 0;
}

export async function recordArticleView(articleId: number, ipHash?: string) {
  const db = await getDb();
  if (!db) return;

  await db.insert(articleViews).values({
    articleId,
    ipHash: ipHash || undefined,
  });

  // Update view count
  await db
    .update(articles)
    .set({ viewCount: sql`viewCount + 1` })
    .where(eq(articles.id, articleId));
}

export async function recordArticleLike(articleId: number, ipHash?: string) {
  const db = await getDb();
  if (!db) return;

  await db.insert(articleLikes).values({
    articleId,
    ipHash: ipHash || undefined,
  });

  // Update like count
  await db
    .update(articles)
    .set({ likeCount: sql`likeCount + 1` })
    .where(eq(articles.id, articleId));
}

export async function hasUserLikedArticle(articleId: number, ipHash: string) {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(articleLikes)
    .where(and(eq(articleLikes.articleId, articleId), eq(articleLikes.ipHash, ipHash)))
    .limit(1);

  return result.length > 0;
}
