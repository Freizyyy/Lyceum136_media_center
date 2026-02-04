# Lyceum Review - Media Center Website

A sophisticated, modern news and media website for Lyceum 136 school media center, built with Next.js-like architecture using React, Express, and tRPC.

## Features

### Core Functionality
- **VK API Integration**: Automatically fetch and display posts from the Lyceum Review VK group
- **Article Management**: Full article listing with pagination, filtering, and search
- **Bilingual Support**: Russian and English with persistent language preference
- **Dark/Light Theme**: Sophisticated theme system with OKLCH color palette
- **Responsive Design**: Mobile-first design that works on all devices

### Pages & Sections
- **Home**: Hero section with featured articles and latest news
- **News**: Article listing with pagination, category filtering, and search
- **Article Detail**: Full article view with media gallery and social sharing
- **Gallery**: Photo and video galleries with tab navigation
- **About**: Mission statement, values, team profiles, and history
- **Contacts**: Contact form, location information, and social links

### Design
- **Editorial Typography**: Bodoni Moda serif for headlines, Lora for body text
- **Sophisticated Palette**: Minimalist cream background with high-contrast typography
- **Smooth Animations**: Fade-in effects, hover states, and smooth transitions
- **Accessibility**: Proper semantic HTML, keyboard navigation, and ARIA labels

## Tech Stack

### Frontend
- React 19 with TypeScript
- Tailwind CSS 4 with OKLCH colors
- tRPC for type-safe API calls
- Wouter for routing
- Lucide React for icons

### Backend
- Express.js
- tRPC for RPC procedures
- Drizzle ORM for database queries
- MySQL/TiDB database

### Development
- Vite for fast development
- TypeScript for type safety
- Vitest for unit testing
- Drizzle Kit for migrations

## Installation

### Prerequisites
- Node.js 18+ and pnpm
- MySQL database (or TiDB)

### Setup Steps

1. **Clone and install dependencies**
   ```bash
   cd lyceum-review-web
   pnpm install
   ```

2. **Configure environment variables**
   Create a `.env.local` file with:
   ```
   DATABASE_URL=mysql://user:password@host:port/database
   JWT_SECRET=your-secret-key
   VITE_APP_ID=your-app-id
   OAUTH_SERVER_URL=https://api.manus.im
   VITE_OAUTH_PORTAL_URL=https://auth.manus.im
   ```

3. **Initialize database**
   ```bash
   pnpm db:push
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```

   The site will be available at `http://localhost:3000`

## VK API Integration

### Setup VK API Access

1. **Get VK API Access Token**
   - Go to https://vk.com/dev
   - Create a new application
   - Get your access token with appropriate permissions
   - Store it securely

2. **Sync Posts from VK**
   - Use the admin dashboard to trigger VK sync
   - Or call the tRPC procedure: `admin.syncVk`
   - Posts are automatically categorized based on content

3. **Automatic Sync** (Future Enhancement)
   - Set up a cron job to sync posts periodically
   - Example: Every 10 minutes during school hours

### VK Group Information
- **Group ID**: 216209221
- **URL**: https://vk.com/lyceumreview

## Project Structure

```
lyceum-review-web/
├── client/
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable components
│   │   ├── contexts/        # React contexts (Theme, Language)
│   │   ├── lib/             # Utilities and tRPC client
│   │   ├── App.tsx          # Main app component
│   │   ├── main.tsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── public/              # Static assets
│   └── index.html           # HTML template
├── server/
│   ├── routers.ts           # tRPC procedures
│   ├── db.ts                # Database queries
│   ├── vk-service.ts        # VK API integration
│   └── _core/               # Framework internals
├── drizzle/
│   ├── schema.ts            # Database schema
│   └── migrations/          # SQL migrations
├── shared/                  # Shared types and constants
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── vite.config.ts
```

## Database Schema

### Tables
- **users**: User accounts and authentication
- **articles**: News articles and posts
- **categories**: Article categories
- **media**: Images and videos associated with articles
- **articleLikes**: User likes on articles
- **articleViews**: View tracking for articles
- **vkSyncLogs**: VK API sync history

## Available Scripts

```bash
# Development
pnpm dev              # Start dev server

# Building
pnpm build            # Build for production
pnpm start            # Start production server

# Database
pnpm db:push          # Generate and run migrations

# Testing
pnpm test             # Run vitest tests
pnpm check            # TypeScript type checking

# Formatting
pnpm format           # Format code with Prettier
```

## Bilingual Support

The website supports Russian and English with:
- Language context for global state
- Persistent language preference in localStorage
- Language toggle in header
- Comprehensive translation dictionary

### Adding Translations
Edit `client/src/contexts/LanguageContext.tsx` and add new keys to the `translations` object.

## Theme System

The website includes a sophisticated dark/light theme system:
- OKLCH color space for perceptually uniform colors
- CSS variables for easy customization
- Persistent theme preference
- Smooth transitions between themes

### Customizing Colors
Edit `client/src/index.css` to modify the color palette in the `:root` and `.dark` selectors.

## Admin Features

### Admin Dashboard (Future Enhancement)
- Featured article management
- Category management
- Content moderation
- VK sync status monitoring

### Admin Procedures
- `admin.syncVk`: Sync posts from VK
- `admin.toggleFeatured`: Mark articles as featured
- `admin.updateArticle`: Edit article content

## Testing

Run the test suite:
```bash
pnpm test
```

Tests cover:
- Database queries
- tRPC procedures
- Authentication flow
- Article operations

## Deployment

### Vercel Deployment
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

### Manual Deployment
```bash
pnpm build
pnpm start
```

## SEO & Meta Tags

The website includes:
- Proper meta tags for all pages
- Open Graph tags for social sharing
- Structured data for search engines
- Sitemap and robots.txt (to be added)

## Performance

- Static Site Generation where possible
- Image optimization
- Code splitting
- Caching strategies
- Database query optimization

## Security

- CSRF protection
- SQL injection prevention (via Drizzle ORM)
- XSS protection (React escaping)
- Secure authentication with JWT
- HTTPS enforcement

## Troubleshooting

### Database Connection Issues
- Verify DATABASE_URL is correct
- Check MySQL/TiDB server is running
- Ensure user has proper permissions

### VK API Errors
- Verify access token is valid
- Check VK API rate limits
- Ensure group ID is correct

### Build Errors
- Clear node_modules: `rm -rf node_modules && pnpm install`
- Clear build cache: `rm -rf dist`
- Run type check: `pnpm check`

## Contributing

To contribute to this project:
1. Create a feature branch
2. Make your changes
3. Write tests for new features
4. Submit a pull request

## License

This project is part of Lyceum 136 and is available for educational purposes.

## Support

For issues or questions:
- Email: info@lyceum136.ru
- VK: https://vk.com/lyceumreview
- Phone: +7 (913) 999-99-99

## Changelog

### Version 1.0.0 (Initial Release)
- Core website structure
- VK API integration
- Article management
- Bilingual support
- Dark/light theme
- Responsive design
- Admin procedures (basic)

## Future Enhancements

- [ ] Admin dashboard UI
- [ ] Automatic VK sync with cron jobs
- [ ] Push notifications
- [ ] Email newsletter subscription
- [ ] RSS feed
- [ ] Advanced analytics
- [ ] Comment system
- [ ] User authentication
- [ ] Article recommendations
- [ ] Search engine optimization improvements
