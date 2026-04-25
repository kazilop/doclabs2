# Образ с Chromium для скриншотов ФГИС (Playwright).
# Сборка: docker build -t doclabs .
# Запуск: docker run -p 3000:3000 -e DATABASE_URL=... -e AUTH_SECRET=... -e AUTH_URL=https://... doclabs

FROM mcr.microsoft.com/playwright:v1.49.1-noble
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build?schema=public"
ENV AUTH_SECRET="docker-build-placeholder-min-32-characters!!"
RUN npx prisma generate
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start", "--", "-H", "0.0.0.0", "-p", "3000"]
