# Demo image: the API also serves the web, so one free service is enough.
# Locally, docker-compose.yml runs them separately.
FROM node:22-alpine AS web
WORKDIR /app
COPY apps/web/package.json apps/web/package-lock.json ./
RUN npm ci
COPY apps/web ./
RUN npm run build

FROM node:22-alpine AS api
WORKDIR /app
COPY apps/api/package.json apps/api/package-lock.json ./
RUN npm ci
COPY apps/api ./
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
ENV NODE_ENV=production WEB_ROOT=/app/web
WORKDIR /app
COPY --from=api /app/node_modules ./node_modules
COPY --from=api /app/dist ./dist
COPY --from=web /app/dist/taskmaster-frontend/browser ./web
COPY apps/api/package.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/main"]
