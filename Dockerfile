# הפגישות שלי: אתר סטטי (HTML/CSS/JS) שמוגש עם Caddy.
FROM node:22-alpine@sha256:2dcba0c1231f6aeb65339ab6c76a46f4c1e5f697de5a48243abdcbf50edbc498 AS build
WORKDIR /app
COPY . .
RUN mkdir -p dist && cp *.html *.js *.css *.svg *.jpg *.webmanifest dist/ \
 && if [ -d fonts ]; then cp -r fonts dist/; fi

# בדיקות אוטומטיות: רצות על כל שינוי לפני שהוא עולה לאוויר.
FROM build AS test
RUN node --test "tests/*.test.mjs"

# תוכנת השרת (Caddy) נבנית מחדש עם רכיב הרשת המעודכן golang.org/x/net (תיקון אבטחה).
FROM caddy:2-builder-alpine@sha256:9b3b78b3c3217d80a9c3b1ed0bef225f88a08b13b6ab49d2acb9c25236ce2d8b AS caddybuild
RUN xcaddy build --replace golang.org/x/net=golang.org/x/net@v0.62.0 --replace github.com/klauspost/compress=github.com/klauspost/compress@v1.20.2 --output /usr/bin/caddy

# שרת האתר: גרסה נעולה, רץ כמשתמש רגיל ולא כמנהל, עם הגנות אבטחה בכל תשובה (ראו Caddyfile).
FROM caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0
# עדכוני אבטחה לחבילות המערכת (openssl, busybox) מעבר למה שיש בתמונה.
RUN apk upgrade --no-cache \
 && setcap -r /usr/bin/caddy \
 && addgroup -S web && adduser -S -G web -H -s /sbin/nologin web \
 && mkdir -p /config /data && chown -R web:web /config /data
COPY --from=caddybuild /usr/bin/caddy /usr/bin/caddy
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
USER web
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]

