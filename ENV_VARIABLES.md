# Environment Variables Configuration

This document explains all environment variables needed for Lyceum Review deployment.

## Required Variables

### Database Configuration
```
DATABASE_URL=mysql://user:password@host:port/database
```
- **Description:** MySQL/TiDB database connection string
- **Example:** `mysql://root:password123@db.example.com:3306/lyceum_review`
- **Where to get:** TiDB Cloud console or your MySQL provider
- **Note:** Must use SSL for TiDB Cloud

### Authentication & Security
```
JWT_SECRET=your-secret-key-here
```
- **Description:** Secret key for JWT token signing
- **How to generate:** `openssl rand -hex 32`
- **Security:** Keep this secret, never commit to git
- **Length:** At least 32 characters recommended

### Manus OAuth
```
VITE_APP_ID=your-manus-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im
```
- **Description:** OAuth configuration for Manus authentication
- **Where to get:** Manus developer dashboard
- **Note:** VITE_APP_ID is exposed to frontend (safe)

### Owner Information
```
OWNER_OPEN_ID=your-manus-user-id
OWNER_NAME=Your Name
```
- **Description:** Information about the project owner
- **OWNER_OPEN_ID:** Your unique Manus user ID
- **OWNER_NAME:** Your full name
- **Used for:** Admin access and notifications

### VK API
```
VK_ACCESS_TOKEN=your-vk-api-token
```
- **Description:** Access token for VK API to fetch posts
- **Where to get:** https://vk.com/dev
- **Permissions needed:** wall.get (read posts from group)
- **Used for:** Syncing posts from Lyceum Review VK group
- **Security:** Keep this secret

## Optional Variables

### Analytics
```
VITE_ANALYTICS_ENDPOINT=your-analytics-url
VITE_ANALYTICS_WEBSITE_ID=your-analytics-id
```
- **Description:** Analytics service configuration
- **Example:** Plausible, Umami, or Google Analytics
- **Default:** Analytics disabled if not set

### App Branding
```
VITE_APP_TITLE=Lyceum Review
VITE_APP_LOGO=https://your-logo-url.png
```
- **Description:** Website title and logo
- **VITE_APP_TITLE:** Shown in browser tab and header
- **VITE_APP_LOGO:** URL to your logo image
- **Default:** "Lyceum Review" and built-in logo

## Auto-Injected Variables (Manus Platform)

These are automatically provided by the Manus platform:

```
BUILT_IN_FORGE_API_KEY=auto-injected
BUILT_IN_FORGE_API_URL=https://api.manus.im
VITE_FRONTEND_FORGE_API_KEY=auto-injected
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
```

- **Description:** Manus built-in APIs for LLM, storage, notifications
- **No action needed:** These are automatically set by Manus
- **Security:** API keys are secure and environment-specific

## Setting Variables in Vercel

### 1. In Vercel Dashboard
1. Go to your project → Settings → Environment Variables
2. Add each variable:
   - **Name:** Variable name (e.g., `DATABASE_URL`)
   - **Value:** Variable value
   - **Environments:** Select where to apply (Production, Preview, Development)

### 2. Via Vercel CLI
```bash
vercel env add DATABASE_URL
# Enter value when prompted
```

### 3. Via `.env.local` (Local Development)
Create `.env.local` in project root:
```
DATABASE_URL=mysql://localhost:3306/lyceum_review
JWT_SECRET=dev-secret-key
VITE_APP_ID=dev-app-id
# ... other variables
```

**Important:** Never commit `.env.local` to git!

## Environment-Specific Values

### Production
- Use real database (TiDB Cloud)
- Use real OAuth credentials
- Use real VK API token
- Enable analytics

### Preview (Pull Requests)
- Can use same database as production (or separate staging DB)
- Use same OAuth credentials
- Use same VK API token
- Optional: Disable analytics

### Development (Local)
- Use local database or test database
- Use dev OAuth credentials
- Use test VK API token
- Analytics optional

## Verifying Variables

### Check Variables Are Set
```bash
# Via Vercel CLI
vercel env list

# Pull to local
vercel env pull
cat .env.local
```

### Test Database Connection
```bash
node -e "
import('./server/db.ts').then(m => m.getDb()).then(db => {
  console.log('Database connected:', !!db);
});
"
```

### Test OAuth Configuration
```bash
# Check that OAuth URLs are accessible
curl https://api.manus.im/health
curl https://auth.manus.im/health
```

## Security Best Practices

1. **Never commit secrets to git:**
   ```bash
   # Add to .gitignore
   .env
   .env.local
   .env.*.local
   ```

2. **Use strong JWT_SECRET:**
   ```bash
   openssl rand -hex 32
   ```

3. **Rotate VK_ACCESS_TOKEN regularly:**
   - Generate new token every 3-6 months
   - Revoke old tokens

4. **Use different values per environment:**
   - Production: Real credentials
   - Preview: Same or staging credentials
   - Development: Test credentials

5. **Audit variable access:**
   - Vercel dashboard shows who accessed variables
   - Review regularly

## Troubleshooting

### "DATABASE_URL not set"
- Check variable is added in Vercel dashboard
- Verify it's set for the correct environment
- Redeploy after adding variable

### "Connection refused"
- Check DATABASE_URL is correct
- Verify database is accessible from internet
- Check firewall/security group settings

### "Invalid OAuth credentials"
- Verify VITE_APP_ID is correct
- Check OAuth URLs are accessible
- Ensure OAuth app is active

### "VK API error"
- Verify VK_ACCESS_TOKEN is valid
- Check token has correct permissions
- Ensure token hasn't expired

## Updating Variables

### In Production
1. Update variable in Vercel dashboard
2. Redeploy: `vercel --prod`
3. Verify in deployment logs

### Locally
1. Update `.env.local`
2. Restart dev server: `pnpm dev`
3. Changes take effect immediately

## Reference

- **Vercel Docs:** https://vercel.com/docs/concepts/projects/environment-variables
- **Manus OAuth:** https://manus.im/docs/oauth
- **VK API:** https://vk.com/dev/manuals
- **TiDB Cloud:** https://tidbcloud.com/console

---

**Last Updated:** February 2026
