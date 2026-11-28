FROM node:24-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server/ ./server/
COPY lib/ ./lib/
COPY web/ ./web/
COPY docs/resource-use.md docs/third-party.md ./docs/
COPY docs/licenses/ ./docs/licenses/

ENV PIANO_HOST=0.0.0.0 PIANO_PORT=4173 PIANO_DATA_DIR=/app/data
EXPOSE 4173
VOLUME ["/app/data"]

CMD ["node", "server/app.mjs"]
