# FIFA World Cup 2026 Referee Management API

This is a professional REST API designed to manage the refereeing body of the FIFA World Cup 2026. Built with Node.js, Express, PostgreSQL, and Sequelize ORM, it follows a strict MVC architecture with custom middleware for request logging, validation, and centralized error handling.

---

## Technical Stack
- **Runtime**: Node.js (>= 18.0.0)
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Sequelize ORM
- **Architecture**: MVC (Model-View-Controller)

---

## Project Structure
```text
referee-api/
├── config/
│   └── database.js           # Sequelize connection instance
├── models/
│   ├── index.js              # Model loading and relationships mapping
│   ├── arbitre.model.js      # Arbitre schema (PK)
│   ├── match.model.js        # Match schema (PK, indexes)
│   └── affectation.model.js  # Affectation junction schema (FK, composite unique)
├── controllers/
│   ├── arbitre.controller.js      # Referees business logic
│   ├── match.controller.js        # Matches business logic
│   └── affectation.controller.js  # Assignments & stats business logic
├── routes/
│   ├── arbitre.routes.js     # Referees routing table
│   ├── match.routes.js       # Matches routing table
│   └── affectation.routes.js # Assignments routing table
├── middlewares/
│   ├── logger.middleware.js   # Request logger middleware
│   ├── validate.middleware.js # Strict request validators (body, params, FK checks)
│   └── error.middleware.js    # Centralized global error handling
├── server.js                 # Application bootstrapper
├── package.json              # Project manifests & dependencies
├── .env                      # Application credentials (ignored in git)
├── .env.example              # Sample environment template
└── README.md                 # Project documentation
```

---

## Getting Started

### 1. Prerequisites
Ensure you have **Node.js** (v18+) and **PostgreSQL** server running locally.

### 2. Database Creation
Connect to your local PostgreSQL server and create a database named `referee_db`:
```sql
CREATE DATABASE referee_db;
```

### 3. Installation
Clone or navigate to the project directory and install the packages:
```bash
npm install
```

### 4. Configuration
Create a `.env` file in the root directory (based on `.env.example`):
```env
PORT=3000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=your_postgres_user
DB_PASSWORD=your_postgres_password
DB_NAME=referee_db
```

### 5. Running the Application
- **Development Mode** (with hot-reload):
  ```bash
  npm run dev
  ```
- **Production Mode**:
  ```bash
  npm start
  ```

Once launched, the console will output confirmations for database connection, Sequelize schema/index sync, and server port mapping.

---

## API Documentation

### 1. Arbitres (`/arbitres`)
- `POST /arbitres`: Create a new referee.
- `GET /arbitres`: Get all referees (paginated `?page=1&limit=10`, optional filtering: `?statut=actif`).
- `GET /arbitres/search`: Search referees by federation (required parameter: `?confederation=UEFA`).
- `GET /arbitres/:id`: Get referee details by ID.
- `PUT /arbitres/:id`: Update referee details.
- `DELETE /arbitres/:id`: Delete a referee.
- `GET /arbitres/:id/matchs`: Eager-loads all matches assigned to a referee, including the specific role.

### 2. Matchs (`/matchs`)
- `POST /matchs`: Create a new match.
- `GET /matchs`: Get all matches (paginated `?page=1&limit=10`, optional filtering: `?phase=finale`, `?ville=Mexico`).
- `GET /matchs/:id`: Get match details by ID.
- `PUT /matchs/:id`: Update match details.
- `DELETE /matchs/:id`: Delete a match.
- `GET /matchs/:id/arbitres`: Eager-loads all referees assigned to a match, including the role they performed.

### 3. Affectations (`/affectations`)
- `POST /affectations`: Create a referee-to-match assignment.
  - *Validation*: Custom checks verify if the `arbitreId` and `matchId` exist in the database.
  - *Constraint*: A composite unique index on `(arbitreId, matchId, role)` prevents assigning the same referee to the same match with the same role twice.
- `GET /affectations`: Get all assignments (paginated).
- `GET /affectations/:id`: Get assignment details by ID.
- `PUT /affectations/:id`: Update assignment details.
- `DELETE /affectations/:id`: Delete an assignment.

### 4. Stats (`/stats`)
- `GET /stats/total`: Get total metrics (returns `totalArbitres`, `totalMatchs`, and `totalAffectations` in the database).

---

## Postman Collection
A pre-configured Postman Collection is included in the project root: `referee-api.postman_collection.json`. 

### Import & Test Instructions:
1. Open Postman.
2. Click **Import** and select the `referee-api.postman_collection.json` file.
3. The collection is configured with a collection variable `baseUrl` set to `http://localhost:3000`.
4. Run requests inside folders:
   - **Arbitres**, **Matchs**, and **Affectations** contain full CRUD actions.
   - **Stats & Bonuses** verify pagination and statistical requirements.
   - **Middlewares & Error Checks** test validation parameters, invalid route IDs, invalid references, and unique constraint violation.
