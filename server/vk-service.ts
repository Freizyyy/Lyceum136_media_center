import axios from "axios";
import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { articles, media, vkSyncLogs, InsertArticle, InsertMedia } from "../drizzle/schema";

const VK_API_URL = "https://api.vk.com/method";
const VK_GROUP_ID = 216209221; // Lyceum Review group ID from URL
const VK_API_VERSION = "5.131";

interface VkPost {
  id: number;
  owner_id: number;
  text: string;
  date: number;
  attachments?: VkAttachment[];
  likes?: { count: number };
  views?: { count: number };
}

interface VkAttachment {
  type: string;
  photo?: VkPhoto;
  video?: VkVideo;
}

interface VkPhoto {
  id: number;
  owner_id: number;
  photo_75?: string;
  photo_130?: string;
  photo_604?: string;
  photo_807?: string;
  photo_1280?: string;
}

interface VkVideo {
  id: number;
  owner_id: number;
  title: string;
  description: string;
  image?: VkPhoto[];
  player?: string;
}

/**
 * Extract the largest available photo URL
 */
function getPhotoUrl(photo: VkPhoto): string {
  return (
    photo.photo_1280 ||
    photo.photo_807 ||
    photo.photo_604 ||
    photo.photo_130 ||
    photo.photo_75 ||
    ""
  );
}

/**
 * Generate thumbnail from photo
 */
function getThumbnailUrl(photo: VkPhoto): string {
  return photo.photo_604 || photo.photo_130 || photo.photo_75 || "";
}

/**
 * Fetch posts from VK group
 */
export async function fetchVkPosts(accessToken: string, count: number = 100) {
  try {
    const response = await axios.get(`${VK_API_URL}/wall.get`, {
      params: {
        owner_id: -VK_GROUP_ID,
        count,
        v: VK_API_VERSION,
        access_token: accessToken,
        extended: 1,
      },
    });

    if (response.data.error) {
      throw new Error(`VK API Error: ${response.data.error.error_msg}`);
    }

    return response.data.response.items as VkPost[];
  } catch (error) {
    console.error("Error fetching VK posts:", error);
    throw error;
  }
}

/**
 * Extract main image from VK post
 */
function extractMainImage(post: VkPost): string | null {
  if (!post.attachments || post.attachments.length === 0) {
    return null;
  }

  for (const attachment of post.attachments) {
    if (attachment.type === "photo" && attachment.photo) {
      return getPhotoUrl(attachment.photo);
    }
  }

  return null;
}

/**
 * Extract media from VK post attachments
 */
function extractMedia(post: VkPost): Array<{ type: "image" | "video"; url: string; thumbnail?: string }> {
  const mediaList: Array<{ type: "image" | "video"; url: string; thumbnail?: string }> = [];

  if (!post.attachments) {
    return mediaList;
  }

  for (const attachment of post.attachments) {
    if (attachment.type === "photo" && attachment.photo) {
      mediaList.push({
        type: "image",
        url: getPhotoUrl(attachment.photo),
        thumbnail: getThumbnailUrl(attachment.photo),
      });
    } else if (attachment.type === "video" && attachment.video) {
      const videoImage = attachment.video.image?.[0];
      mediaList.push({
        type: "video",
        url: attachment.video.player || "",
        thumbnail: videoImage ? getThumbnailUrl(videoImage) : undefined,
      });
    }
  }

  return mediaList;
}

/**
 * Determine category based on post content
 */
function categorizePost(text: string): string {
  const text_lower = text.toLowerCase();

  if (
    text_lower.includes("событие") ||
    text_lower.includes("прошёл") ||
    text_lower.includes("прошел") ||
    text_lower.includes("конкурс")
  ) {
    return "events";
  }

  if (
    text_lower.includes("победител") ||
    text_lower.includes("награ") ||
    text_lower.includes("достижение") ||
    text_lower.includes("успех")
  ) {
    return "achievements";
  }

  if (
    text_lower.includes("открыта регистрация") ||
    text_lower.includes("объявление") ||
    text_lower.includes("важно")
  ) {
    return "announcements";
  }

  return "news";
}

/**
 * Sync VK posts to database
 */
export async function syncVkPosts(accessToken: string) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    // Fetch posts from VK
    const vkPosts = await fetchVkPosts(accessToken, 50);

    let postsProcessed = 0;

    for (const vkPost of vkPosts) {
      const vkPostId = `${vkPost.owner_id}_${vkPost.id}`;

      // Check if post already exists
      const existingArticle = await db
        .select()
        .from(articles)
        .where(eq(articles.vkPostId, vkPostId))
        .limit(1);

      if (existingArticle.length > 0) {
        continue; // Skip if already synced
      }

      // Extract content
      const titleRu = vkPost.text.split("\n")[0].substring(0, 500);
      const contentRu = vkPost.text;
      const excerptRu = vkPost.text.substring(0, 200);
      const featuredImage = extractMainImage(vkPost);
      const category = categorizePost(vkPost.text);

      // Create article
      const articleData: InsertArticle = {
        vkPostId,
        titleRu,
        contentRu,
        excerptRu,
        featuredImage: featuredImage || undefined,
        viewCount: vkPost.views?.count || 0,
        likeCount: vkPost.likes?.count || 0,
        isPublished: true,
        publishedAt: new Date(vkPost.date * 1000),
      };

      const result = await db.insert(articles).values(articleData);
      const articleId = (result as any).insertId || (result as any)[0]?.id;

      // Extract and save media
      const mediaList = extractMedia(vkPost);
      for (let i = 0; i < mediaList.length; i++) {
        const mediaItem = mediaList[i];
        const mediaData: InsertMedia = {
          articleId: Number(articleId),
          type: mediaItem.type,
          url: mediaItem.url,
          thumbnailUrl: mediaItem.thumbnail,
          order: i,
        };
        await db.insert(media).values(mediaData);
      }

      postsProcessed++;
    }

    // Log sync
    await db.insert(vkSyncLogs).values({
      lastSyncTime: new Date(),
      postsProcessed,
      status: "success",
    });

    return {
      success: true,
      postsProcessed,
    };
  } catch (error) {
    console.error("Error syncing VK posts:", error);

    // Log error
    const db_instance = await getDb();
    if (db_instance) {
      await db_instance.insert(vkSyncLogs).values({
        status: "failed",
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        createdAt: new Date(),
      });
    }

    throw error;
  }
}

/**
 * Get VK group info
 */
export async function getVkGroupInfo(accessToken: string) {
  try {
    const response = await axios.get(`${VK_API_URL}/groups.getById`, {
      params: {
        group_id: VK_GROUP_ID,
        v: VK_API_VERSION,
        access_token: accessToken,
        fields: "description,members_count,photo_200",
      },
    });

    if (response.data.error) {
      throw new Error(`VK API Error: ${response.data.error.error_msg}`);
    }

    return response.data.response[0];
  } catch (error) {
    console.error("Error fetching VK group info:", error);
    throw error;
  }
}
