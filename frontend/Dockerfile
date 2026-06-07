FROM node:24-alpine
WORKDIR /app
COPY package* ./
RUN npm ci && npm install -g serve
COPY . .
ARG VITE_BASE
ARG VITE_BACKEND_URL
ENV VITE_BASE=$VITE_BASE
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL
RUN npm run build
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]