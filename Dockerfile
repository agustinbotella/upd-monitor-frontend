# ---- Build stage ----
    FROM node:20-alpine AS build
    WORKDIR /app
    # Install deps with cache
    COPY package*.json ./
    RUN npm ci
    # Copy source and build
    COPY . .
    # If Vite: this creates /app/dist ; if CRA: /app/build
    RUN npm run build
    
    # ---- Serve stage (Nginx) ----
    FROM nginx:1.27-alpine
    # Replace default server with SPA-friendly config
    COPY nginx.conf /etc/nginx/conf.d/default.conf
    
    # ⬇️ COPY THE RIGHT FOLDER:
    # Vite -> /app/dist ; CRA -> /app/build   (uncomment the one you use)
    COPY --from=build /app/dist  /usr/share/nginx/html
    # COPY --from=build /app/build /usr/share/nginx/html
    
    EXPOSE 80
    CMD ["nginx", "-g", "daemon off;"]
    