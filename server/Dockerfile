FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY public/data ./public/data
COPY server ./server
ENV PORT=8787
EXPOSE 8787
USER node
CMD ["node", "server/index.mjs"]
