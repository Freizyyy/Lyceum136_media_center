import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { syncVkPosts } from "./vk-service";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Articles router
  articles: router({
    // Get paginated articles
    list: publicProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(1).max(100).default(20),
          categoryId: z.number().int().optional(),
          search: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        const offset = (input.page - 1) * input.limit;

        let articles;
        if (input.search) {
          articles = await db.searchArticles(input.search, input.limit, offset);
        } else {
          articles = await db.getArticles(input.limit, offset, input.categoryId);
        }

        const total = await db.getArticleCount(input.categoryId);

        return {
          articles,
          pagination: {
            page: input.page,
            limit: input.limit,
            total,
            pages: Math.ceil(total / input.limit),
          },
        };
      }),

    // Get single article
    getById: publicProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        const article = await db.getArticleById(input.id);
        if (!article) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        const mediaItems = await db.getArticleMedia(input.id);

        return {
          ...article,
          media: mediaItems,
        };
      }),

    // Get featured articles
    featured: publicProcedure
      .input(z.object({ limit: z.number().int().min(1).max(20).default(5) }))
      .query(async ({ input }) => {
        return db.getFeaturedArticles(input.limit);
      }),

    // Record view
    recordView: publicProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input, ctx }) => {
        const ipHash = ctx.req.headers["x-forwarded-for"] as string || "unknown";
        await db.recordArticleView(input.id, ipHash);
        return { success: true };
      }),

    // Like article
    like: publicProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input, ctx }) => {
        const ipHash = ctx.req.headers["x-forwarded-for"] as string || "unknown";
        const hasLiked = await db.hasUserLikedArticle(input.id, ipHash);

        if (hasLiked) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Already liked" });
        }

        await db.recordArticleLike(input.id, ipHash);
        return { success: true };
      }),
  }),

  // Categories router
  categories: router({
    list: publicProcedure.query(async () => {
      return db.getCategories();
    }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const category = await db.getCategoryBySlug(input.slug);
        if (!category) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return category;
      }),
  }),

  // Admin router
  admin: router({
    // Sync VK posts (admin only)
    syncVk: protectedProcedure
      .input(z.object({ accessToken: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        try {
          const result = await syncVkPosts(input.accessToken);
          return result;
        } catch (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error instanceof Error ? error.message : "Sync failed",
          });
        }
      }),

    // Toggle featured status
    toggleFeatured: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const article = await db.getArticleById(input.id);
        if (!article) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        // TODO: Update featured status in database
        return { success: true, isFeatured: !article.isFeatured };
      }),

    // Update article
    updateArticle: protectedProcedure
      .input(
        z.object({
          id: z.number().int(),
          titleRu: z.string().optional(),
          titleEn: z.string().optional(),
          contentRu: z.string().optional(),
          contentEn: z.string().optional(),
          categoryId: z.number().int().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        // TODO: Update article in database
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
