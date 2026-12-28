# TaskMaster

A gamified to-do app: completing tasks earns XP and coins to level up, unlock achievements and buy equipment. It is being rebuilt as a QA automation portfolio project.

## Run it

You need Docker with Compose.

```bash
docker compose up --build --wait
```

- Web: http://localhost:4200
- API docs: http://localhost:3000/api/docs

Register any user to start. To stop it, run `docker compose down`; add `-v` to delete the data too.

Ports and credentials have local defaults. To change them, copy `.env.example` to `.env`.

## Structure

- [`apps/api`](apps/api): NestJS and PostgreSQL
- [`apps/web`](apps/web): Angular
