FROM node:24-alpine
WORKDIR /app
COPY package* ./
RUN npm ci && npm install -g serve
COPY . .
ARG VITE_BASE
ENV VITE_BASE=$VITE_BASE
RUN npm run build
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]