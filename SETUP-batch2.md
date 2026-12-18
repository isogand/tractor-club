# Batch 2 setup

1. Install the push library:
   npm i web-push
   npm i -D @types/web-push

2. Environment variables (.env.local):
   npx web-push generate-vapid-keys      # run once, copy the two keys
   VAPID_PUBLIC_KEY=...
   VAPID_PRIVATE_KEY=...
   VAPID_SUBJECT=mailto:info@tractor-club.com
   CRON_SECRET=<long random string>       # protects the club-only endpoints below
   (Without the VAPID keys the push switch stays hidden; everything else works.)

3. Push and "install" only work on https (or localhost).

4. Club-only endpoints (Authorization: Bearer $CRON_SECRET):
   GET  /api/cron/sweeps         every 5 minutes: 2-hour reminder, live, full time, price drops
   POST /api/cron/goal           for every goal  {"matchId","minute","scorer","forClub","score":{"club","opponent"}}
   POST /api/cron/draws          {"action":"create","titleFa","titleEn","costPerEntry","maxEntries","winners","endsAt"}
                                 {"action":"run","drawId":1}   (after endsAt)

5. Replace the placeholder icons in public/icons/ and src/app/apple-icon.png with the real logo.
