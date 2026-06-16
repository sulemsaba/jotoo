#!/bin/bash
# Build the admin panel and copy to Next.js public directory
cd /home/z/my-project/admin
echo "Building admin panel..."
npx vite build
echo "Copying to public directory..."
rm -rf /home/z/my-project/public/admin/assets
cp -r dist/* /home/z/my-project/public/admin/
echo "Done! Admin panel updated."
