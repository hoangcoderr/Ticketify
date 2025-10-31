# ----- Stage 1: Build -----
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
# COPY yarn.lock ./

RUN npm install --legacy-peer-deps
# RUN yarn install # Nếu dùng Yarn thì không cần sửa

COPY . .
ARG API_BASE_URL
ENV REACT_APP_API_BASE_URL=${API_BASE_URL}
RUN npm run build
# RUN yarn build

# ----- Stage 2: Serve -----
# (Giữ nguyên stage 2 với Nginx)
FROM nginx:1.25-alpine
COPY --from=build /app/build /usr/share/nginx/html
# COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]