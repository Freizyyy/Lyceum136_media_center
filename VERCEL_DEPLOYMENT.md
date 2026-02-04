# Vercel Deployment Guide - Lyceum Review

This guide explains how to deploy the Lyceum Review website to Vercel.

## Prerequisites

- GitHub account with the project repository
- Vercel account (free tier available at https://vercel.com)
- Project pushed to GitHub

## Step-by-Step Deployment

### 1. Push Project to GitHub

If you haven't already, push your project to GitHub:

```bash
git init
git add .
git commit -m "Initial commit: Lyceum Review website"
git remote add origin https://github.com/YOUR_USERNAME/lyceum-review-web.git
git branch -M main
git push -u origin main
```

### 2. Connect to Vercel

#### Option A: Using Vercel Dashboard (Recommended)

1. Go to https://vercel.com/new
2. Click "Import Git Repository"
3. Paste your GitHub repository URL
4. Select your GitHub account and authorize Vercel
5. Click "Import"

#### Option B: Using Vercel CLI

```bash
npm install -g vercel
vercel login
cd /path/to/lyceum-review-web
vercel
```

### 3. Configure Environment Variables

In the Vercel dashboard, go to **Settings → Environment Variables** and add:

**Required Variables:**
```
DATABASE_URL=mysql://user:password@host:port/database
JWT_SECRET=your-secret-key-here
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im
OWNER_OPEN_ID=your-owner-id
OWNER_NAME=Your Name
VK_ACCESS_TOKEN=your-vk-api-token
```

**Optional Variables:**
```
VITE_ANALYTICS_ENDPOINT=your-analytics-url
VITE_ANALYTICS_WEBSITE_ID=your-analytics-id
VITE_APP_TITLE=Lyceum Review
VITE_APP_LOGO=https://your-logo-url.png
```

**Important:** Make sure to set these for all environments (Production, Preview, Development).

### 4. Database Configuration

Your database must be accessible from Vercel's servers:

1. **For TiDB Cloud (Recommended):**
   - Ensure SSL is enabled (it is by default)
   - Add Vercel IP addresses to your firewall whitelist (or allow all)
   - Use the DATABASE_URL provided by TiDB

2. **For MySQL/MariaDB:**
   - Ensure the server is publicly accessible
   - Use SSL/TLS for secure connections
   - Update DATABASE_URL with your connection details

3. **Test Connection:**
   ```bash
   # From Vercel CLI
   vercel env pull
   node -e "import('./server/db.ts').then(m => m.getDb())"
   ```

### 5. Deploy

#### Automatic Deployment
- Every push to `main` branch automatically deploys to production
- Pull requests create preview deployments

#### Manual Deployment
```bash
vercel --prod
```

### 6. Post-Deployment

After successful deployment:

1. **Verify the site:**
   - Visit your Vercel URL (e.g., `lyceum-review-web.vercel.app`)
   - Check that all pages load correctly
   - Test bilingual switching (RU/EN)
   - Test dark/light theme toggle

2. **Check logs:**
   - Go to Vercel dashboard → Deployments
   - Click on the latest deployment
   - View build logs and runtime logs

3. **Set custom domain (optional):**
   - In Vercel dashboard → Settings → Domains
   - Add your custom domain (e.g., `lyceum.example.com`)
   - Follow DNS configuration instructions

4. **Monitor performance:**
   - Use Vercel Analytics (included in Pro plan)
   - Check Web Vitals in the dashboard
   - Monitor database query performance

## Troubleshooting

### Build Fails

**Error: "Cannot find module"**
- Ensure all dependencies are in `package.json`
- Run `pnpm install` locally and verify it works
- Check that imports use correct paths

**Error: "DATABASE_URL not set"**
- Verify environment variables are added in Vercel dashboard
- Redeploy after adding variables
- Check that variables are set for the correct environment

### Runtime Errors

**Error: "Connection refused"**
- Database is not accessible from Vercel
- Check database firewall/security groups
- Verify DATABASE_URL is correct
- Test connection locally with the same URL

**Error: "SSL certificate problem"**
- Update SSL configuration in database connection
- Ensure `ssl: { rejectUnauthorized: false }` is set
- Contact database provider for SSL certificate issues

### Performance Issues

**Slow page loads:**
- Check Vercel Analytics for bottlenecks
- Optimize database queries
- Consider upgrading to Vercel Pro for more resources

**Large bundle size:**
- The JavaScript bundle is ~760KB (gzipped: 209KB)
- This is acceptable for a content-heavy site
- Consider code splitting if needed

## VK API Integration

The VK sync script (`server/vk-sync.mjs`) can be run:

### Option 1: Manual Sync via CLI
```bash
# From your local machine
VK_ACCESS_TOKEN=your-token node server/vk-sync.mjs
```

### Option 2: Scheduled Sync (Future Enhancement)
Set up a cron job or use Vercel Cron Functions to automatically sync posts:
- Create `.vercel/crons/vk-sync.ts`
- Configure in `vercel.json`
- Sync runs automatically at scheduled times

### Option 3: API Endpoint
Create a tRPC procedure that triggers sync:
```typescript
admin.syncVk: adminProcedure.mutation(async () => {
  // Call VK sync logic
});
```

## Monitoring & Maintenance

### Regular Tasks

1. **Weekly:**
   - Check Vercel deployment logs for errors
   - Monitor database performance
   - Review analytics data

2. **Monthly:**
   - Update dependencies: `pnpm update`
   - Run security audit: `pnpm audit`
   - Backup database

3. **As Needed:**
   - Sync VK posts manually
   - Update content and categories
   - Deploy new features

### Useful Commands

```bash
# View deployment logs
vercel logs

# View environment variables
vercel env list

# Pull environment variables locally
vercel env pull

# Redeploy latest commit
vercel --prod

# Check build output
vercel build
```

## Rollback

If something goes wrong:

1. **Revert to previous deployment:**
   - Go to Vercel dashboard → Deployments
   - Find the working deployment
   - Click "Promote to Production"

2. **Revert code:**
   ```bash
   git revert HEAD
   git push origin main
   ```

## Custom Domain Setup

1. In Vercel dashboard → Settings → Domains
2. Add your domain (e.g., `lyceumreview.ru`)
3. Choose DNS provider:
   - **Vercel Nameservers:** Update your domain registrar
   - **CNAME:** Add CNAME record to your DNS provider
4. Wait for DNS propagation (up to 48 hours)

## SSL/HTTPS

- Automatically enabled for all Vercel deployments
- Free SSL certificates via Let's Encrypt
- Auto-renewal handled by Vercel

## Performance Optimization

### Recommended Settings

1. **Enable Vercel Analytics:**
   - Provides real-time performance insights
   - Available in Pro plan

2. **Use Vercel Edge Caching:**
   - Set Cache-Control headers in responses
   - Reduce database load

3. **Optimize Images:**
   - Use Vercel Image Optimization
   - Automatic format conversion (WebP, AVIF)

### Database Optimization

1. Add indexes to frequently queried columns
2. Optimize N+1 queries in tRPC procedures
3. Implement caching for static content

## Support & Resources

- **Vercel Docs:** https://vercel.com/docs
- **Vercel Community:** https://vercel.com/support
- **Project README:** See README.md for project details
- **GitHub Issues:** Report bugs and request features

## FAQ

**Q: How much does Vercel cost?**
A: Vercel has a free tier. Pro plan starts at $20/month with additional features.

**Q: Can I use a custom domain?**
A: Yes, add it in Vercel dashboard → Settings → Domains.

**Q: How do I update the site?**
A: Push changes to GitHub, Vercel automatically deploys.

**Q: How do I access logs?**
A: Vercel dashboard → Deployments → Select deployment → Logs tab.

**Q: Can I run background jobs?**
A: Yes, use Vercel Cron Functions or external services like EasyCron.

**Q: How do I backup my database?**
A: Contact your database provider for backup options.

## Next Steps

1. ✅ Deploy to Vercel
2. ✅ Set up custom domain
3. ✅ Configure automatic VK sync
4. ✅ Set up monitoring and alerts
5. ✅ Plan regular maintenance schedule

---

**Last Updated:** February 2026
**Version:** 1.0.0
