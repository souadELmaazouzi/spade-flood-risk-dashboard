# Deploying SPADE Dashboard to Vercel

This guide explains how to deploy the dashboard to Vercel for production use.

## Prerequisites

- GitHub account
- Vercel account (free at vercel.com)
- Your backend URL (where SPADE backend will send events)

## Deployment Options

### Option 1: Deploy via Vercel Website (Easiest)

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Select "Next.js" framework
   - Click "Deploy"

3. **Set Environment Variables**
   - After deployment, go to Project Settings → Environment Variables
   - Add:
     - `NEXT_PUBLIC_SPADE_BACKEND_URL` = your backend URL
   - Redeploy (Settings → Redeploy)

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   # First deployment (interactive setup)
   vercel

   # Answer prompts:
   # - Project name: spade-dashboard
   # - Framework: Next.js
   # - Source directory: ./
   ```

3. **Add Environment Variables**
   ```bash
   vercel env add NEXT_PUBLIC_SPADE_BACKEND_URL
   # Enter your backend URL
   
   vercel deploy --prod
   ```

### Option 3: Connect GitHub Branch

1. **Create Vercel Project**
   - Go to [vercel.com](https://vercel.com)
   - New Project → Import → Select GitHub repo

2. **GitHub Integration**
   - Automatically deploys on every push to `main`
   - Preview deployments for pull requests
   - Rollback from Vercel dashboard

## Environment Configuration

### Frontend URL Structure

After deployment, your dashboard will be at:
```
https://<project-name>.vercel.app
```

### Backend Configuration

Update your SPADE backend with the production frontend URL:

```python
# Before deployment (development)
FRONTEND_URL = "http://localhost:3000"

# After deployment (production)
FRONTEND_URL = "https://<project-name>.vercel.app"
```

Or use environment variables:

```python
import os

FRONTEND_URL = os.getenv("SPADE_FRONTEND_URL", "http://localhost:3000")
```

## Vercel Environment Variables

Set these in Vercel Project Settings → Environment Variables:

```
NEXT_PUBLIC_SPADE_BACKEND_URL=https://your-backend.example.com
```

(Optional for custom polling interval):
```
NEXT_PUBLIC_SPADE_POLL_INTERVAL=2000
```

## Monitoring Deployments

### View Deployment Status
- **Vercel Dashboard**: [vercel.com/dashboard](https://vercel.com/dashboard)
- See build logs, deployment history, analytics

### Check Production Logs
```bash
# With Vercel CLI
vercel logs <project-name>
```

### Test Production Dashboard
```bash
# Test event submission
curl -X POST https://<project-name>.vercel.app/api/spade/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "SIMULATION_START",
    "timestamp": "'$(date -u +%Y-%m-%dT%H:%M:%S.000Z)'",
    "source": "TestScript",
    "message": "Test",
    "data": {"n_regions": 3}
  }'
```

## Optimization & Performance

### Build Optimization

The project includes:
- ✅ Next.js 16 (latest stable)
- ✅ React 19 (optimized rendering)
- ✅ Turbopack (default bundler, 5-7x faster)
- ✅ Automatic image optimization
- ✅ Code splitting

### Cache Strategy

Vercel automatically caches:
- Static assets (CSS, JS, fonts) → 31536000s (1 year)
- HTML pages → 0s (always fresh)
- API routes → no cache (live updates)

### API Performance

- SSE connections: no timeout (keeps alive)
- Event endpoint: <50ms latency
- Polling endpoint: <10ms latency

## Scaling

### Free Tier Limits
- **Bandwidth**: 100GB/month
- **Build time**: 45 minutes/month
- **Functions**: 6 deployments/day

### Pro Tier (if needed)
- Unlimited bandwidth & deployments
- Advanced analytics
- $20/month

For SPADE dashboard:
- Low bandwidth usage (~1MB/hour continuous)
- Event processing: minimal serverless overhead
- Free tier is typically sufficient

## Troubleshooting

### Build Failures

**Error: `Cannot find module`**
```bash
# Delete node_modules and package-lock.json locally
rm -rf node_modules package-lock.json
npm install

# Then push to GitHub
git add .
git commit -m "Fix dependencies"
git push
```

**Error: `Next.js version mismatch`**
```bash
# Update Next.js to 16.x
npm install next@latest
npm run build
```

### Runtime Issues

**Dashboard not loading**
1. Check Vercel logs: `vercel logs <project>`
2. Open browser DevTools → Console
3. Check Network tab for failed requests

**Events not appearing**
1. Verify `NEXT_PUBLIC_SPADE_BACKEND_URL` is set
2. Check backend sends to correct URL
3. Test with curl (see above)

**SSE not working**
1. Check Vercel Functions are enabled
2. Dashboard falls back to polling automatically
3. Polling should still work (~2s delay)

### CORS Issues

If backend sends requests back to dashboard:

```bash
# Add CORS headers in backend
headers = {
    'Access-Control-Allow-Origin': 'https://<project-name>.vercel.app',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
    'Access-Control-Allow-Headers': 'Content-Type',
}
```

## Custom Domain

### Add Custom Domain

1. **In Vercel Dashboard**
   - Project Settings → Domains
   - Add your domain (e.g., dashboard.example.com)
   - Follow DNS setup instructions

2. **Update DNS Records**
   - Add CNAME record: `dashboard.example.com` → `vercel.com`
   - Or use Vercel's nameservers

3. **Update Backend URL**
   ```python
   FRONTEND_URL = "https://dashboard.example.com"
   ```

### SSL/HTTPS

Vercel automatically provides:
- ✅ Free SSL certificate
- ✅ HTTPS enforcement
- ✅ Certificate renewal

## Rollback

### Revert to Previous Deployment

1. **In Vercel Dashboard**
   - Deployments tab
   - Click "..." on previous deployment
   - Select "Promote to Production"

2. **Via CLI**
   ```bash
   vercel --prod --target=<deployment-id>
   ```

## GitHub Integration

### Preview Deployments

Every pull request automatically gets a preview URL:
```
https://<project>-git-<branch>.<username>.vercel.app
```

### Auto-Deployment Settings

In Vercel Dashboard → Project Settings:
- Auto-deploy on push to `main`
- Preview deployments for PRs
- Skip deployments on certain files

## Monitoring & Analytics

### Vercel Analytics (Pro)
- Real-time traffic monitoring
- Performance metrics
- Deployment insights

### Manual Monitoring
```bash
# Check function execution time
curl -i https://<project-name>.vercel.app/api/spade/events/latest
# Look for X-Vercel-Region, X-Response-Time headers
```

## Security

### Environment Secrets

Never commit secrets! Use Vercel:

```bash
# Set secure environment variable
vercel env add SECRET_KEY
# Type value (not shown in CLI)

# Deploy with secrets
vercel --prod
```

### Rate Limiting

Vercel includes basic DDoS protection. For SPADE:
- Event rate: ~10/second is fine
- Dashboard users: typically <10 concurrent

### CORS & CSP

Update if needed in `next.config.mjs`:
```javascript
module.exports = {
  headers: async () => [
    {
      source: '/api/spade/:path*',
      headers: [
        {
          key: 'Access-Control-Allow-Origin',
          value: 'https://your-backend.example.com'
        }
      ]
    }
  ]
}
```

## Cost Estimation

**Free Tier:**
- Hosting: $0
- Bandwidth: 100GB/month (included)
- Storage: 5GB (projects)

**Pro Tier (if needed):**
- Monthly: $20
- Better performance & analytics

**For typical SPADE simulation:**
- 1 simulation: ~50MB data transfer
- 100 simulations: ~5GB (still free)
- Dashboard itself: <1MB

## Next Steps

1. **Deploy now:** `vercel` or via website
2. **Test events:** Run test script against production
3. **Monitor:** Check Vercel dashboard regularly
4. **Scale:** Upgrade to Pro if needed

## Support

- **Vercel Help**: [vercel.com/support](https://vercel.com/support)
- **Docs**: [vercel.com/docs](https://vercel.com/docs)
- **GitHub Issues**: Report issues in your repo

---

For more info, see:
- [README_SPADE.md](./README_SPADE.md) - Dashboard overview
- [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) - Backend integration
- [SPADE_SETUP.md](./SPADE_SETUP.md) - Configuration details
