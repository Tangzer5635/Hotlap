# HOTLAP

Classement de chronos sim racing (Assetto Corsa, ACC, Forza Motorsport, iRacing) au look timing screen F1.

## Fonctionnalités

- **Accueil** : stats globales, derniers records battus, derniers chronos
- **Circuits** : cartes avec le détenteur du record
- **Leaderboard** : meilleur tour de chaque pilote, filtres jeu / catégorie / météo, écart, vitesse moyenne, export CSV
- **Saisie de chrono** : détection du record du circuit et du record perso, position obtenue
- **Championnat** : classement général au barème F1 (25-18-15-12-10-8-6-4-2-1) avec podium
- **Fiche pilote** : stats, records, courbe de progression, suppression d'un tour
- **Duel** : comparaison de deux pilotes circuit par circuit
- **Garage** : ajout, modification et suppression des pilotes (numéro + couleur), circuits et voitures

Codes couleur : **violet** = record absolu, **vert** = record perso.

## Stack

- Back : Spring Boot, Java 21, Spring Data JPA, PostgreSQL
- Front : Angular (signals, reactive forms), SCSS
- Infra : Docker Compose (Postgres + back + Nginx)

## Lancer

```bash
./mvnw clean package -DskipTests
(cd front && npm install && npx ng build)
docker compose up -d --build
```

Appli : http://localhost:8090

## Développer

```bash
docker compose up -d db
./mvnw spring-boot:run          # API sur :8082
cd front && npx ng serve        # front sur :4200 (proxy /api -> 8082)
```
