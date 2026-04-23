FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY index.html styles.css app.js server.cjs ./

ENV NODE_ENV=production
ENV PORT=5173
ENV HOST=0.0.0.0
ENV DATA_DIR=/app/data
ENV UPLOAD_DIR=/app/uploads
ENV SUPABASE_STATE_TABLE=tender_app_state
ENV SUPABASE_STATE_ROW_ID=main
ENV SUPABASE_STORAGE_BUCKET=tender-files

RUN mkdir -p /app/data /app/uploads

EXPOSE 5173

CMD ["node", "server.cjs"]
