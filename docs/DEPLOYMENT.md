# SikshaLive Production Deployment Runbook (AWS + Cloudflare Stream)

Target budget: **~$55–$68 over 90 days** (comfortably inside a **$100 AWS credit** for up to 10,000 enrolled students).

---

## 1. AWS Budgets Guardrail (Do This First)

1. Open **AWS Billing & Cost Management → Budgets → Create budget → Cost budget**.
2. Set monthly budget to **$35.00** (or 3-month tracking against your $100 credit).
3. Configure two email alerts:
   - **Alert 1**: **$50.00** (50% of 90-day credit)
   - **Alert 2**: **$85.00** (85% urgent warning)

---

## 2. Amazon RDS PostgreSQL 16 (`db.t4g.micro`)

1. Launch **Amazon RDS → PostgreSQL 16** in `ap-south-1` (Mumbai) or your nearest region:
   - Instance class: `db.t4g.micro` (2 vCPU Graviton, 1 GB RAM)
   - Storage: `20 GB GP3 SSD`
   - Single-AZ deployment with automated 7-day snapshots.
2. Construct `DATABASE_URL` with explicit pooling limits so serverless workers never exhaust the ~85 `max_connections` ceiling:
   ```env
   DATABASE_URL="postgresql://<user>:<pass>@<rds-endpoint>:5432/sikshalive?sslmode=require&connection_limit=5&pool_timeout=15&connect_timeout=10"
   ```

---

## 3. Amazon S3 + CloudFront (PDF Notes & Thumbnails Only)

1. Create a private S3 bucket (e.g., `sikshalive-assets-prod`) with **Block All Public Access** enabled.
2. Configure S3 CORS to allow `PUT` from `NEXT_PUBLIC_APP_URL` only.
3. Create an **Amazon CloudFront** distribution fronting the S3 bucket using **Origin Access Control (OAC)**—never make the S3 bucket public.
4. Create a scoped IAM user with `s3:PutObject` on `arn:aws:s3:::sikshalive-assets-prod/thumbnails/*` and `arn:aws:s3:::sikshalive-assets-prod/materials/*`.
5. Never upload video files to S3; route all videos to Cloudflare Stream.

---

## 4. Cloudflare Stream (DRM Signed Video Playback)

1. Enable **Cloudflare Stream** and create an API Token with `Account.Stream:Edit`.
2. Generate a **Stream Signing Key** via Cloudflare API (`POST /accounts/{id}/stream/keys`) and store:
   - `CLOUDFLARE_STREAM_SIGNING_KEY_ID` (`id`)
   - `CLOUDFLARE_STREAM_SIGNING_JWK` (base64-encoded `jwk`)
   - `NEXT_PUBLIC_CLOUDFLARE_STREAM_CUSTOMER_CODE` (from your Cloudflare Stream subdomain)
3. SikshaLive signs 2-hour RS256 tokens locally in `<1ms` with `downloadable: false`.

---

## 5. AWS Amplify Hosting & Custom Domain (External Registrar + ACM SSL)

1. Push this repository to GitHub/GitLab and connect it in **AWS Amplify Hosting** (Next.js SSR).
2. Add all environment variables from `.env.example` in **Amplify → Hosting → Environment variables**.
3. Under **Amplify → Domain management → Add domain**, add `app.sikshalive.in` (and `cdn.sikshalive.in` on CloudFront).
4. In your external registrar (Namecheap / GoDaddy / Cloudflare DNS):
   - Add the **ACM CNAME validation records** provided by Amplify for free auto-renewing SSL.
   - Point `app.sikshalive.in` CNAME to the Amplify distribution domain.
   - Point `cdn.sikshalive.in` CNAME to the CloudFront distribution domain.

---

## 6. Production Migration & Smoke Check

```bash
npx prisma migrate deploy
curl -i https://app.sikshalive.in/api/health
```

Verify:
- `GET /api/health` returns `200 OK` with `dbLatencyMs < 25`.
- Execute one test enrollment on a `TEAMS_ONLY` course, complete lessons, pass the Final Test, and open `/verify/<certificateCode>` in an incognito browser window.
