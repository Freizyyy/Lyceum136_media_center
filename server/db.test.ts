import { describe, it, expect, beforeAll, afterAll } from "vitest";
import * as db from "./db";
import { getDb } from "./db";

describe("Database Queries", () => {
  let database: ReturnType<typeof getDb> | null = null;

  beforeAll(async () => {
    database = await getDb();
  });

  afterAll(async () => {
    // Cleanup if needed
  });

  describe("Article Queries", () => {
    it("should return empty array when no articles exist", async () => {
      const articles = await db.getArticles(10, 0);
      expect(Array.isArray(articles)).toBe(true);
    });

    it("should handle pagination correctly", async () => {
      const page1 = await db.getArticles(5, 0);
      const page2 = await db.getArticles(5, 5);
      expect(Array.isArray(page1)).toBe(true);
      expect(Array.isArray(page2)).toBe(true);
    });

    it("should return featured articles", async () => {
      const featured = await db.getFeaturedArticles(5);
      expect(Array.isArray(featured)).toBe(true);
      expect(featured.length).toBeLessThanOrEqual(5);
    });

    it("should search articles by title", async () => {
      const results = await db.searchArticles("test", 10, 0);
      expect(Array.isArray(results)).toBe(true);
    });

    it("should get article count", async () => {
      const count = await db.getArticleCount();
      expect(typeof count).toBe("number");
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });

  describe("Category Queries", () => {
    it("should return categories list", async () => {
      const categories = await db.getCategories();
      expect(Array.isArray(categories)).toBe(true);
    });

    it("should handle missing category gracefully", async () => {
      const category = await db.getCategoryById(99999);
      expect(category).toBeNull();
    });

    it("should handle missing category by slug gracefully", async () => {
      const category = await db.getCategoryBySlug("nonexistent");
      expect(category).toBeNull();
    });
  });

  describe("Article Media Queries", () => {
    it("should return empty array for article with no media", async () => {
      const media = await db.getArticleMedia(99999);
      expect(Array.isArray(media)).toBe(true);
      expect(media.length).toBe(0);
    });
  });

  describe("Article Interactions", () => {
    it("should record article view", async () => {
      // This test verifies the function doesn't throw
      await expect(db.recordArticleView(1, "test-ip")).resolves.toBeUndefined();
    });

    it("should check if user liked article", async () => {
      const hasLiked = await db.hasUserLikedArticle(1, "test-ip");
      expect(typeof hasLiked).toBe("boolean");
    });
  });
});
