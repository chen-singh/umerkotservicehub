# Umerkot Smart Local Services Finder

React (Vite) frontend + Spring Boot backend.

## Run
**Backend** (Java 17+, Maven):
    cd backend && mvn spring-boot:run        # http://localhost:8080
**Frontend** (Node 18+):
    cd frontend && npm install && npm run dev   # http://localhost:5173

Admin login: admin@umerkot.pk / admin123 (change in backend/src/main/resources/application.properties)
Database: H2 file in backend/data (console: /h2-console). Sample verified providers are seeded on first run.

## Features
- Register/login (JWT), roles: USER, PROVIDER, ADMIN
- Provider profiles: category, description, phone, WhatsApp, address, area, map location, service radius
- Search by category, text, rating; nearby search with "Use my location" + radius; sort by distance/rating
- Map view of providers and service areas, direct Call / WhatsApp / Directions buttons
- Ratings and reviews (one per user, recalculated average)
- Admin panel: verify/unverify/reject providers, remove reviews, stats. New providers stay hidden until verified.

## MySQL instead of H2
Replace datasource lines in application.properties:
    spring.datasource.url=jdbc:mysql://localhost:3306/finder?createDatabaseIfNotExist=true
    spring.datasource.username=root
    spring.datasource.password=yourpass
