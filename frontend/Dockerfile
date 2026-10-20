FROM node:20-alpine
# Set the working directory
WORKDIR /app
# Copy the package.json and package-lock.json files
COPY package*.json ./

# remove the node_modules folder if it exists
RUN rm -rf node_modules

# Install the dependencies
RUN npm install
# Copy the app files

# Install dependencies
RUN npm ci

COPY . .

ENV GENERATE_SOURCEMAP=false
ENV NODE_OPTIONS="--max-old-space-size=4096"
# Build the app
RUN npm run build
# Expose the port
EXPOSE 3000
# Run the app
CMD ["npm", "start"]