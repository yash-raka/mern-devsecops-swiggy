# WHY: Use a lightweight Alpine Linux image with Node.js 20.
# Smaller images build faster and have fewer OS packages, reducing the security attack surface.
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /app

# WHY: Copy only package files first so Docker can cache the 'npm install' layer.
# If your code changes later, Docker skips reinstalling dependencies unless package.json changed.
COPY package*.json ./

# Install only production dependencies (skip dev tools) for a leaner, safer image
RUN npm ci --omit=dev

# Copy the rest of your backend source code into the container
COPY . .

# DevSecOps Best Practice: Switch to the built-in non-root 'node' user.
# Running containers as root is a major security risk if an attacker exploits the app.
USER node

# Document that the Express server listens on port 5000
EXPOSE 5000

# Start the backend server when the container launches
CMD ["node", "server.js"]


# node:20-alpine: Gives your backend a tiny, stripped-down Linux environment with Node.js pre-installed.
# Layer Caching (COPY package*.json before COPY . .): Makes future rebuilds take 2 seconds instead of 2 minutes.
# USER node: A core DevSecOps rule—never run production containers as the root administrator.
# .dockerignore: Guarantees your .env MongoDB password is never hardcoded inside the image.