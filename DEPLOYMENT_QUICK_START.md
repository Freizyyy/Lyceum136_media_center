# Lyceum Review - Vercel Deployment Quick Start

## 🚀 Deploy in 5 Minutes

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Lyceum Review - Ready for Vercel"
git remote add origin https://github.com/YOUR_USERNAME/lyceum-review-web.git
git push -u origin main
```

### Step 2: Connect to Vercel
1. Go to https://vercel.com/new
2. Click "Import Git Repository"
3. Paste: `https://github.com/YOUR_USERNAME/lyceum-review-web.git`
4. Click "Import"

### Step 3: Add Environment Variables
In Vercel dashboard, go to **Settings → Environment Variables** and add these:

```
DATABASE_URL=mysql://user:password@host:port/database
JWT_SECRET=your-secret-key
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im
OWNER_OPEN_ID=your-owner-id
OWNER_NAME=Your Name
VK_ACCESS_TOKEN=your-vk-token
```

**Where to get these values:**
- `DATABASE_URL`: From your TiDB/MySQL provider
- `JWT_SECRET`: Generate a random string (e.g., `openssl rand -hex 32`)
- `VITE_APP_ID`: From Manus OAuth settings
- `OWNER_OPEN_ID`: Your Manus user ID
- `VK_ACCESS_TOKEN`: From VK API settings

### Step 4: Deploy
Click "Deploy" button in Vercel dashboard.

That's it! 🎉

---

## ✅ Verify Deployment

After deployment completes:

1. **Visit your site:**
   - Go to `https://your-project-name.vercel.app`
   - Check that pages load correctly
   - Test language toggle (RU/EN)
   - Test dark/light theme

2. **Check logs:**
   - Vercel dashboard → Deployments
   - Click latest deployment
   - View build and runtime logs

3. **Test features:**
   - Homepage loads with hero section
   - News page shows articles from database
   - Article detail pages work
   - Gallery pages display media
   - About and Contacts pages render

---

## 🔧 Common Issues & Fixes

### Issue: "DATABASE_URL not set"
**Solution:** Add environment variables in Vercel dashboard and redeploy.

### Issue: Database connection refused
**Solution:** 
- Check DATABASE_URL is correct
- Ensure database is accessible from internet
- Add Vercel IP addresses to firewall (or allow all)

### Issue: Build fails
**Solution:**
- Check build logs in Vercel dashboard
- Run `pnpm build` locally to test
- Ensure all dependencies are in package.json

### Issue: Site shows 404
**Solution:**
- Wait for deployment to complete (check status)
- Clear browser cache
- Check that routes are configured correctly

---

## 📊 Monitor Your Site

### View Logs
```bash
vercel logs
```

### View Environment Variables
```bash
vercel env list
```

### Redeploy Latest
```bash
vercel --prod
```

---

## 🔄 Update Your Site

Every time you push to GitHub:
```bash
git add .
git commit -m "Your changes"
git push origin main
```

Vercel automatically deploys! ✨

---

## 🌐 Add Custom Domain

1. Vercel dashboard → Settings → Domains
2. Add your domain (e.g., `lyceumreview.ru`)
3. Follow DNS configuration
4. Wait for DNS propagation

---

## 📚 Full Documentation

For detailed information, see **VERCEL_DEPLOYMENT.md**

---

## 💡 Pro Tips

1. **Preview URLs:** Every PR gets a preview deployment
2. **Automatic rollback:** Click "Promote to Production" on any previous deployment
3. **Environment variables:** Use different values for Production/Preview/Development
4. **Analytics:** Enable Vercel Analytics for performance insights (Pro plan)

---

## 🆘 Need Help?

- **Vercel Docs:** https://vercel.com/docs
- **Project README:** See README.md
- **Deployment Guide:** See VERCEL_DEPLOYMENT.md

---

**Ready to deploy? Click the Deploy button in Vercel dashboard!** 🚀
