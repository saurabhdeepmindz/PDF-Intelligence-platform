# Image of event-worker. Built only by the pipeline. Runs as a non-root user; no secret is copied or set here.
FROM node:22-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build --if-present

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /src /app
USER node
EXPOSE 3000
# Start command: to confirm when the service has code
CMD ["node", "apps/event-worker/dist/main.js"]
