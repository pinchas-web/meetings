# הפגישות שלי: אתר סטטי (HTML/CSS/JS) שמוגש עם Caddy.
FROM node:22-alpine@sha256:4e5e4d771c83a7427bf92fa7706b43a3bb0e0374ff2583319a4af2e46e05e694 AS build
WORKDIR /app
COPY . .
RUN mkdir -p dist && cp *.html *.js *.css *.svg *.jpg *.webmanifest dist/ \
 && if [ -d fonts ]; then cp -r fonts dist/; fi

# בדיקות אוטומטיות: רצות על כל שינוי לפני שהוא עולה לאוויר.
FROM build AS test
RUN node --test "tests/*.test.mjs"

# שרת האתר: גרסה נעולה, רץ כמשתמש רגיל ולא כמנהל, עם הגנות אבטחה בכל תשובה (ראו Caddyfile).
FROM caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0
# עדכוני אבטחה לחבילות המערכת (openssl, busybox) מעבר למה שיש בתמונה.
RUN apk upgrade --no-cache \
 && setcap -r /usr/bin/caddy \
 && addgroup -S web && adduser -S -G web -H -s /sbin/nologin web \
 && mkdir -p /config /data && chown -R web:web /config /data
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
USER web
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
