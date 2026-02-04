# Lyceum Review - Deployment Checklist

Use this checklist to ensure your project is ready for Vercel deployment.

## Pre-Deployment ✅

### Code Quality
- [x] TypeScript compilation passes (`pnpm check`)
- [x] All tests pass (`pnpm test` - 19/19 passing)
- [x] No console errors or warnings
- [x] Code formatted (`pnpm format`)
- [x] No hardcoded secrets in code

### Build & Dependencies
- [x] Production build succeeds (`pnpm build`)
- [x] Build output is optimized (~1.3MB total)
- [x] All dependencies are in package.json
- [x] No missing imports or modules
- [x] Node modules are clean

### Database
- [x] Schema is up to date (`pnpm db:push`)
- [x] Database is accessible from internet
- [x] SSL is enabled (for TiDB)
- [x] 451 articles loaded from VK
- [x] Test connection works

### Configuration
- [x] `vercel.json` is configured
- [x] `.vercelignore` excludes unnecessary files
- [x] Build command is correct
- [x] Output directory is set to `dist`
- [x] Routes are properly configured

## Vercel Setup

### Repository
- [ ] Project pushed to GitHub
- [ ] GitHub account connected to Vercel
- [ ] Repository is public or Vercel has access

### Environment Variables
- [ ] `DATABASE_URL` is set
- [ ] `JWT_SECRET` is set
- [ ] `VITE_APP_ID` is set
- [ ] `OAUTH_SERVER_URL` is set
- [ ] `VITE_OAUTH_PORTAL_URL` is set
- [ ] `OWNER_OPEN_ID` is set
- [ ] `OWNER_NAME` is set
- [ ] `VK_ACCESS_TOKEN` is set
- [ ] Variables are set for Production environment
- [ ] Variables are verified in Vercel dashboard

### Deployment
- [ ] Vercel project is created
- [ ] Git repository is connected
- [ ] Build command is: `pnpm build`
- [ ] Output directory is: `dist`
- [ ] Node version is 18+ (default is fine)

## Post-Deployment Verification

### Site Functionality
- [ ] Homepage loads successfully
- [ ] Hero section displays correctly
- [ ] Navigation menu works
- [ ] Language toggle (RU/EN) works
- [ ] Theme toggle (dark/light) works

### Pages
- [ ] Home page loads with featured articles
- [ ] News page shows articles with pagination
- [ ] Article detail page displays full content
- [ ] Gallery page shows photos and videos
- [ ] About page displays information
- [ ] Contacts page shows contact form

### Features
- [ ] Search functionality works
- [ ] Category filtering works
- [ ] Pagination works
- [ ] Social sharing buttons appear
- [ ] Images load correctly
- [ ] Videos embed properly

### Performance
- [ ] Page load time is acceptable (<3s)
- [ ] No 404 errors
- [ ] No console errors
- [ ] Database queries are fast
- [ ] Images are optimized

### Monitoring
- [ ] Vercel deployment logs show no errors
- [ ] Build logs are clean
- [ ] Runtime logs show normal operation
- [ ] Database connection is stable

## Custom Domain (Optional)

- [ ] Domain is registered
- [ ] Domain is added in Vercel dashboard
- [ ] DNS records are configured
- [ ] SSL certificate is issued
- [ ] Domain resolves correctly
- [ ] HTTPS is working

## Maintenance

### Regular Tasks
- [ ] Set up monitoring alerts
- [ ] Schedule database backups
- [ ] Plan VK sync schedule
- [ ] Set up error tracking
- [ ] Configure analytics

### Documentation
- [ ] README.md is up to date
- [ ] VERCEL_DEPLOYMENT.md is saved
- [ ] DEPLOYMENT_QUICK_START.md is saved
- [ ] ENV_VARIABLES.md is saved
- [ ] Team knows how to deploy

## Rollback Plan

- [ ] Know how to revert to previous deployment
- [ ] Have database backup procedure
- [ ] Know how to access Vercel logs
- [ ] Have contact info for database provider
- [ ] Have GitHub access for code rollback

## Security

- [ ] No secrets in `.env` files
- [ ] `.env.local` is in `.gitignore`
- [ ] Database password is strong
- [ ] JWT_SECRET is strong
- [ ] VK token is kept secret
- [ ] OAuth credentials are secure
- [ ] SSL/HTTPS is enforced

## Performance Optimization

- [ ] Consider enabling Vercel Analytics
- [ ] Monitor Web Vitals
- [ ] Optimize database queries
- [ ] Enable caching where possible
- [ ] Monitor bundle size

## Final Sign-Off

- [ ] All checks completed
- [ ] Team has reviewed
- [ ] Ready for production
- [ ] Deployment date: ___________
- [ ] Deployed by: ___________

---

## Quick Deployment Commands

```bash
# 1. Push to GitHub
git add .
git commit -m "Ready for Vercel deployment"
git push origin main

# 2. In Vercel Dashboard
# - Click "Import Git Repository"
# - Select your GitHub repo
# - Add environment variables
# - Click "Deploy"

# 3. Verify
# - Check deployment logs
# - Visit your site
# - Test all features

# 4. Monitor
# - Set up alerts
# - Check logs regularly
# - Monitor performance
```

---

## Troubleshooting Reference

| Issue | Solution |
|-------|----------|
| Build fails | Check build logs, run `pnpm build` locally |
| Database connection error | Verify DATABASE_URL, check firewall |
| Environment variables not set | Add in Vercel dashboard, redeploy |
| Site shows 404 | Wait for deployment, clear cache |
| Slow performance | Check database queries, enable caching |
| SSL certificate error | Wait for DNS propagation, contact support |

---

## Support Resources

- **Vercel Docs:** https://vercel.com/docs
- **Project README:** See README.md
- **Deployment Guide:** See VERCEL_DEPLOYMENT.md
- **Quick Start:** See DEPLOYMENT_QUICK_START.md
- **Environment Variables:** See ENV_VARIABLES.md

---

**Last Updated:** February 2026
**Status:** ✅ Ready for Deployment
