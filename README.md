# LevelUp – plano de estudos com XP e recompensas

1. `docker compose up -d`            (Postgres)
2. `cd backend && ./mvnw spring-boot:run`  ou `mvn spring-boot:run`  (porta 8080, Java 21)
3. `cd frontend && npm install && npm run dev`  (http://localhost:5173)

Regras: cada tarefa dá XP pela dificuldade (15/30/60/120). XP gasto em recompensas sai do saldo,
mas o nível usa o total ganho. "Estudar antes de gastar": só resgata após ganhar `app.min-xp-today` XP no dia.
