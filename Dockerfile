FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8787
# 发布包已编译页面。后端只使用 Node.js 自带模块，无需 npm install。
COPY package.json ./
COPY server/ ./server/
COPY src/data/ ./src/data/
COPY dist/ ./dist/
RUN mkdir -p /app/var /app/backups && chown node:node /app/var /app/backups && chmod 700 /app/var /app/backups
USER node
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD ["node","-e","fetch('http://127.0.0.1:8787/api/health').then(r=>r.json()).then(x=>process.exit(x.ok===true?0:1)).catch(()=>process.exit(1))"]
CMD ["node","server/main.mjs"]
