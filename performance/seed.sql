-- Fills the local database with a year of use, so the load test runs
-- against realistic volumes: 1,000 users with 200 completed tasks each.
-- These users cannot log in: their password is not a valid hash.
-- It does nothing if the database already has them.
SELECT EXISTS (SELECT FROM "user" WHERE email = 'seed-1@example.com') AS seeded \gset
\if :seeded
  \quit
\endif

BEGIN;

INSERT INTO "user" (email, username, password)
SELECT 'seed-' || n || '@example.com', 'seed-' || n, 'not-a-hash'
FROM generate_series(1, 1000) AS n;

INSERT INTO user_settings ("userId")
SELECT id FROM "user" WHERE email LIKE 'seed-%';

INSERT INTO wallet ("userId", coins)
SELECT id, 1000 FROM "user" WHERE email LIKE 'seed-%';

INSERT INTO task (title, type, "isCompleted", "xpReward", "coinReward", "userId")
SELECT 'Task ' || n, 'mission', true, 10, 5, u.id
FROM "user" u CROSS JOIN generate_series(1, 200) AS n
WHERE u.email LIKE 'seed-%';

INSERT INTO task_completion ("taskId", "userId", "xpEarned", "coinsEarned", "completedAt")
SELECT t.id, t."userId", 10, 5, now() - random() * interval '365 days'
FROM task t JOIN "user" u ON u.id = t."userId"
WHERE u.email LIKE 'seed-%';

INSERT INTO transaction (amount, type, description, "walletId", "createdAt")
SELECT 5, 'income', 'Task reward', w.id, now() - random() * interval '365 days'
FROM wallet w JOIN "user" u ON u.id = w."userId"
CROSS JOIN generate_series(1, 200)
WHERE u.email LIKE 'seed-%';

COMMIT;
ANALYZE;
