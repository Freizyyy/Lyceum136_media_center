#!/usr/bin/env node

import axios from 'axios';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const VK_API_URL = 'https://api.vk.com/method';
const VK_API_VERSION = '5.131';
const VK_ACCESS_TOKEN = process.env.VK_ACCESS_TOKEN || 'ca53c01cca53c01cca53c01cffc96d7188cca53ca53c01ca3d21ffbfdef112253c26cd2';

// Group ID for lyceumreview (we'll use the group screen name to get ID)
const GROUP_SCREEN_NAME = 'lyceumreview';

const categoryMap = {
  'событие': 1,
  'достижение': 2,
  'объявление': 3,
  'новость': 1,
  'конкурс': 2,
  'олимпиада': 2,
  'мероприятие': 1,
};

async function getGroupId() {
  try {
    console.log('Fetching group ID...');
    const response = await axios.get(`${VK_API_URL}/groups.getById`, {
      params: {
        group_id: GROUP_SCREEN_NAME,
        access_token: VK_ACCESS_TOKEN,
        v: VK_API_VERSION,
      },
    });

    if (response.data.error) {
      throw new Error(`VK API Error: ${response.data.error.error_msg}`);
    }

    const groupId = response.data.response[0].id;
    console.log(`✓ Found group ID: ${groupId}`);
    return groupId;
  } catch (error) {
    console.error('Error fetching group ID:', error.message);
    throw error;
  }
}

async function fetchGroupPosts(groupId, offset = 0, count = 100) {
  try {
    console.log(`Fetching posts (offset: ${offset}, count: ${count})...`);
    const response = await axios.get(`${VK_API_URL}/wall.get`, {
      params: {
        owner_id: -groupId,
        access_token: VK_ACCESS_TOKEN,
        v: VK_API_VERSION,
        count: count,
        offset: offset,
        extended: 1,
        fields: 'photo_100,verified,domain',
      },
    });

    if (response.data.error) {
      throw new Error(`VK API Error: ${response.data.error.error_msg}`);
    }

    console.log(`✓ Fetched ${response.data.response.items.length} posts`);
    return response.data.response;
  } catch (error) {
    console.error('Error fetching posts:', error.message);
    throw error;
  }
}

async function getConnection() {
  return await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'lyceum_review',
    ssl: { rejectUnauthorized: false },
  });
}

function parseDatabaseUrl(url) {
  // Parse mysql://user:password@host:port/database
  const match = url.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/([^?]+)/);
  if (!match) {
    throw new Error('Invalid DATABASE_URL format');
  }
  return {
    user: match[1],
    password: match[2],
    host: match[3],
    port: parseInt(match[4]),
    database: match[5],
    ssl: { rejectUnauthorized: false },
  };
}

async function savePostsToDatabase(posts, groupId) {
  let connection;
  try {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      throw new Error('DATABASE_URL not set');
    }

    const dbConfig = parseDatabaseUrl(dbUrl);
    connection = await mysql.createConnection(dbConfig);

    console.log('Connected to database');

    let savedCount = 0;
    let skippedCount = 0;

    for (const post of posts) {
      try {
        // Skip reposts and other non-original content
        if (post.copy_history || !post.text) {
          skippedCount++;
          continue;
        }

        const vkPostId = post.id;
        const title = post.text.substring(0, 200) || 'Untitled';
        const content = post.text;
        const publishedAt = new Date(post.date * 1000);

        // Determine category based on content
        let categoryId = 1; // default to news
        const textLower = content.toLowerCase();
        for (const [keyword, catId] of Object.entries(categoryMap)) {
          if (textLower.includes(keyword)) {
            categoryId = catId;
            break;
          }
        }

        // Get featured image from attachments
        let featuredImage = null;
        if (post.attachments && post.attachments.length > 0) {
          const photoAttachment = post.attachments.find(a => a.type === 'photo');
          if (photoAttachment && photoAttachment.photo) {
            // Get the largest available photo
            const sizes = photoAttachment.photo.sizes;
            if (sizes && sizes.length > 0) {
              featuredImage = sizes[sizes.length - 1].url;
            }
          }
        }

        // Check if post already exists
        const [existing] = await connection.query(
          'SELECT id FROM articles WHERE vkPostId = ?',
          [vkPostId]
        );

        if (existing.length > 0) {
          skippedCount++;
          continue;
        }

        // Insert article
        const [result] = await connection.query(
          `INSERT INTO articles 
           (titleRu, titleEn, excerptRu, excerptEn, contentRu, contentEn, 
            categoryId, featuredImage, vkPostId, publishedAt, 
            isFeatured, viewCount, likeCount)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0)`,
          [
            title,
            title,
            content.substring(0, 300),
            content.substring(0, 300),
            content,
            content,
            categoryId,
            featuredImage,
            vkPostId,
            publishedAt,
          ]
        );

        // Save media attachments
        if (post.attachments && post.attachments.length > 0) {
          for (const attachment of post.attachments) {
            if (attachment.type === 'photo' && attachment.photo) {
              const sizes = attachment.photo.sizes;
              if (sizes && sizes.length > 0) {
                const photoUrl = sizes[sizes.length - 1].url;
                await connection.query(
                  `INSERT INTO media (articleId, type, url, caption, createdAt)
                   VALUES (?, 'image', ?, ?, NOW())`,
                  [result.insertId, photoUrl, null]
                );
              }
            } else if (attachment.type === 'video' && attachment.video) {
              const videoUrl = `https://vk.com/video${attachment.video.owner_id}_${attachment.video.id}`;
              await connection.query(
                `INSERT INTO media (articleId, type, url, caption, createdAt)
                 VALUES (?, 'video', ?, ?, NOW())`,
                [result.insertId, videoUrl, null]
              );
            }
          }
        }

        savedCount++;
        console.log(`✓ Saved: ${title.substring(0, 50)}...`);
      } catch (error) {
        console.error(`Error saving post ${post.id}:`, error.message);
        skippedCount++;
      }
    }

    console.log(`\nSummary: ${savedCount} posts saved, ${skippedCount} skipped`);
    return { savedCount, skippedCount };
  } catch (error) {
    console.error('Database error:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

let globalGroupId = null;

async function main() {
  try {
    console.log('🚀 Starting VK Group Post Sync...\n');

    // Get group ID
    globalGroupId = await getGroupId();

    // Fetch posts (get multiple batches to get more content)
    let allPosts = [];
    const batchSize = 100;
    const maxBatches = 5; // Fetch up to 500 posts

    for (let i = 0; i < maxBatches; i++) {
      const offset = i * batchSize;
      const response = await fetchGroupPosts(globalGroupId, offset, batchSize);
      
      if (response.items && response.items.length > 0) {
        allPosts = allPosts.concat(response.items);
        
        // Stop if we got fewer items than requested (reached the end)
        if (response.items.length < batchSize) {
          break;
        }
      } else {
        break;
      }

      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log(`\n📊 Total posts fetched: ${allPosts.length}\n`);

    // Save to database
    const { savedCount, skippedCount } = await savePostsToDatabase(allPosts, globalGroupId);

    console.log('\n✅ Sync completed successfully!');
    console.log(`Total saved: ${savedCount}, Total skipped: ${skippedCount}`);
  } catch (error) {
    console.error('\n❌ Sync failed:', error.message);
    process.exit(1);
  }
}

main();
