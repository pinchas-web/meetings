# הפגישות שלי: אתר סטטי (HTML/CSS/JS) שמוגש עם Caddy.
FROM node:22-alpine AS build
WORKDIR /app
COPY . .
RUN mkdir -p dist && cp *.html *.js *.css *.svg *.jpg *.webmanifest dist/ \
 && if [ -d fonts ]; then cp -r fonts dist/; fi

# בדיקות אוטומטיות: רצות על כל שינוי לפני שהוא עולה לאוויר.
FROM build AS test
RUN node --test "tests/*.test.mjs"

FROM caddy:2-alpine
COPY --from=build /app/dist /srv
CMD ["sh", "-c", "printf ':%s {\n\troot * /srv\n\tencode zstd gzip\n\ttry_files {path} /index.html\n\tfile_server\n}\n' \"${PORT:-8080}\" > /tmp/Caddyfile && exec caddy run --config /tmp/Caddyfile --adapter caddyfile"]
