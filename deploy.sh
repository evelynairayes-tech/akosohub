#!/bin/bash

# AkósoHub VPS Auto-Deployment Script
# This script automates the setup of AkósoHub on a fresh Ubuntu VPS.

echo "🚀 Starting AkósoHub Deployment..."

# 1. Update System
echo "📦 Updating system packages..."
sudo apt update -y && sudo apt upgrade -y

# 2. Install Node.js (v18+)
echo "🟢 Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 3. Install PM2 (Process Manager)
echo "🔄 Installing PM2..."
sudo npm install -g pm2

# 4. Install Nginx
echo "🌐 Installing Nginx..."
sudo apt install -y nginx

# 5. Configure Nginx
echo "⚙️ Configuring Nginx reverse proxy..."
sudo tee /etc/nginx/sites-available/akosohub <<EOF
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/akosohub /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo systemctl restart nginx

# 6. Clone and Setup Project
echo "📂 Setting up project..."
# Note: Replace with your actual repo URL
# git clone https://github.com/your-username/akosohub.git
# cd akosohub

# For now, we assume the script is run from the project root
npm install
npm run build

# 7. Start Application
echo "🚀 Launching application with PM2..."
pm2 start server.ts --name akosohub --interpreter tsx

# 8. Setup PM2 to start on boot
pm2 save
pm2 startup

echo "✅ AkósoHub is now deployed and running!"
echo "📍 Access your app at your server's IP address."
