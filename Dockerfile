FROM node:24-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY *.js *.mjs *.html *.css LICENSE-sql.js.txt ./
COPY roles/ roles/
COPY adapters/ adapters/
COPY dist/ dist/
USER node
CMD ["node","server.mjs"]
