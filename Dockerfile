# הפגישות שלי: אתר סטטי (HTML/CSS/JS) שמוגש עם nginx.
FROM node:22-alpine@sha256:4e5e4d771c83a7427bf92fa7706b43a3bb0e0374ff2583319a4af2e46e05e694 AS build
WORKDIR /app
COPY . .
RUN mkdir -p dist && cp *.html *.js *.css *.svg *.jpg *.webmanifest dist/ \
 && if [ -d fonts ]; then cp -r fonts dist/; fi

# בדיקות אוטומטיות: רצות על כל שינוי לפני שהוא עולה לאוויר.
FROM build AS test
RUN node --test "tests/*.test.mjs"

# שרת האתר: nginx בגרסה נעולה (בלי רכיבי Go), רץ כמשתמש רגיל ולא כמנהל, עם הגנות אבטחה בכל תשובה (ראו nginx.conf).
FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03
USER root
# עדכוני אבטחה לחבילות המערכת (openssl, busybox) מעבר למה שיש בתמונה.
RUN apk upgrade --no-cache
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
USER nginx
