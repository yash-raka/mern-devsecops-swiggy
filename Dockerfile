# ==========================================
# STAGE 1: Build the React App
# WHY: React needs Node.js and npm only to compile JSX/CSS into static HTML/JS files.
# We use a "multi-stage build" so Node.js and raw source code are left behind after this stage.
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files first to leverage Docker layer caching
COPY package*.json ./
RUN npm ci

# Copy the rest of the frontend source code
COPY . .

# WHY: React bakes environment variables into the static bundle at BUILD time.
# Using ARG allows us to override the backend API URL during CI/CD or Docker Compose builds.
ARG REACT_APP_API_URL=http://localhost:5000
ENV REACT_APP_API_URL=$REACT_APP_API_URL

# Compile the optimized production bundle into /app/build
RUN npm run build

# ==========================================
# STAGE 2: Serve with Unprivileged Nginx
# WHY: Serving static files with Nginx is much faster and more secure than 'npm start'.
# 'nginx-unprivileged' is a DevSecOps best practice—it runs as a non-root user on port 8080.
# ==========================================
FROM nginxinc/nginx-unprivileged:alpine

# WHY: Override the default Nginx server block so React Router client-side URLs
# (/orders, /cart, /restaurant/:id) fall back to index.html instead of returning 404.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy ONLY the compiled static files from Stage 1 into Nginx's web directory
COPY --from=builder /app/build /usr/share/nginx/html

# Unprivileged Nginx listens on port 8080 by default (non-root users cannot bind to port 80)
EXPOSE 8080

# Start Nginx in the foreground so the container stays alive
CMD ["nginx", "-g", "daemon off;"]