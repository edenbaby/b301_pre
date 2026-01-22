# Development environment for Django + React application
FROM python:3.12-slim

# Install Node.js and npm for React frontend
RUN apt-get update && \
    apt-get install -y curl && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy dependency files
COPY requirements.txt .
COPY reactfrontend/package*.json ./reactfrontend/

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Install Node dependencies
WORKDIR /app/reactfrontend
RUN npm ci

# Return to app directory
WORKDIR /app

# Copy application code
COPY . .

# Default to bash shell for development
CMD ["/bin/bash"]