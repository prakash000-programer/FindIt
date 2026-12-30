# FindIt – Smart Campus Lost & Found Portal

A web-based Lost & Found Management System designed for college campuses. FindIt helps students report lost or found belongings, search for missing items, submit ownership claims, and securely recover their belongings through an admin verification process.

## 1. Project Overview

Students frequently lose personal belongings such as ID cards, wallets, books, keys, and electronic devices within college campuses. Finding the rightful owner of these belongings can be difficult without a centralised reporting system.

**FindIt** provides a common digital platform where students can report lost and found items, search available reports, and claim their belongings. Administrators verify claims and manage the recovery process.

## 2. Objectives

- Provide a centralised platform for lost and found items.
- Allow students to report lost and found belongings.
- Enable users to search and filter reported items.
- Allow students to submit ownership claims.
- Provide an admin dashboard to verify claims.
- Track the status of reported items.
- Deploy the application using Docker containers.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Java 17, Spring Boot |
| Database | PostgreSQL |
| API Communication | REST API |
| Containerization | Docker |
| Multi-container Deployment | Docker Compose |
| Version Control | Git and GitHub |

## 4. Main Features

### User Features
- User registration and login.
- View user dashboard.
- Report lost items.
- Report found items.
- Browse all active lost and found reports.
- Search and filter items.
- View item details.
- Submit ownership claims.
- Track personal reports and claims.

### Admin Features
- Admin login.
- View dashboard statistics.
- Manage reported items.
- View registered users.
- View pending ownership claims.
- Approve or reject ownership claims.
- Manage the item recovery process.

## 5. User Roles

### USER
- Register and log in.
- Report lost or found items.
- Browse available reports.
- Submit claims for found items.
- View personal reports and claims.

### ADMIN
- Access the admin dashboard.
- Manage reported items and users.
- Review ownership claims.
- Approve or reject claims.

Public registration is restricted to the USER role. Admin accounts are created through a controlled setup process.

## 6. Application Workflow

1. A student registers and logs in.
2. The student reports a lost or found item.
3. Other students browse and search the reported items.
4. A student who recognises a found item submits an ownership claim.
5. The administrator reviews the claim and its ownership description.
6. The administrator approves or rejects the claim.
7. When approved, the item status changes to `RETURNED`.

### Item Status

- `ACTIVE`
- `CLAIMED`
- `RETURNED`

### Claim Status

- `PENDING`
- `APPROVED`
- `REJECTED`

### Report Type

- `LOST`
- `FOUND`

## 7. Project Structure

```text
findit-lost-and-found/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   │   └── admin/
│   │   ├── services/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/findit/
│   │   │   │       ├── config/
│   │   │   │       ├── controller/
│   │   │   │       ├── dto/
│   │   │   │       ├── entity/
│   │   │   │       ├── repository/
│   │   │   │       ├── service/
│   │   │   │       └── security/
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   ├── Dockerfile
│   └── pom.xml
│
├── database/
│   └── init.sql
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 8. Database Design

The application uses PostgreSQL with three primary tables.

### users
Stores registered user and administrator information.

- id
- name
- email
- password
- role

### items
Stores lost and found item information.

- id
- title
- description
- category
- location
- report_type
- status
- reporter_id
- created_at

### claims
Stores ownership claim information.

- id
- item_id
- claimant_id
- ownership_description
- status
- created_at

Relationships:

- One user can report multiple items.
- One user can submit multiple claims.
- One item can have multiple claim records.
- Each claim belongs to one item and one claimant.

## 9. Backend REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get logged-in user |

### Items

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/items` | Report an item |
| GET | `/api/items` | Get all items |
| GET | `/api/items/{id}` | Get item details |
| PUT | `/api/items/{id}` | Update item |
| DELETE | `/api/items/{id}` | Delete item |

### Claims

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/claims` | Submit ownership claim |
| GET | `/api/claims/my` | View personal claims |
| GET | `/api/claims/{id}` | View claim details |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Dashboard statistics |
| GET | `/api/admin/items` | Manage items |
| GET | `/api/admin/users` | View users |
| GET | `/api/admin/claims` | View claims |
| PUT | `/api/admin/claims/{id}/approve` | Approve claim |
| PUT | `/api/admin/claims/{id}/reject` | Reject claim |

## 10. Business Rules

- Only authenticated users can report items or submit claims.
- Only users can register through the public registration page.
- Users cannot claim their own found items.
- Only active FOUND items can receive ownership claims.
- Users cannot submit duplicate pending claims for the same item.
- Only administrators can approve or reject claims.
- Approved claims change the item status to `RETURNED`.
- Rejected claims leave the item available as `ACTIVE`.
- Backend authorization must enforce all role and ownership restrictions.

## 11. Docker Deployment

FindIt uses Docker Compose to run three separate services:

| Service | Container Purpose | Port |
|---|---|---|
| Frontend | React application served by Nginx | 3000 |
| Backend | Spring Boot REST API | 8080 |
| Database | PostgreSQL | 5432 (internal) |

### Architecture

```text
              USER BROWSER
                   |
                   |
             localhost:3000
                   |
                   v
          +----------------+
          |    FRONTEND    |
          | React + Nginx  |
          +----------------+
                   |
                   | /api requests
                   v
          +----------------+
          |     BACKEND    |
          |  Spring Boot   |
          +----------------+
                   |
                   | JDBC
                   v
          +----------------+
          |    DATABASE    |
          |   PostgreSQL   |
          +----------------+
```

All services communicate through a Docker network created by Docker Compose.

### Prerequisites

Install the following:

- Docker Desktop
- Git
- Visual Studio Code
- Java 17 (for local backend development)
- Node.js (for local frontend development)

### Environment Configuration

Create a `.env` file in the root directory using `.env.example` as a reference.

Example:

```env
DB_PASSWORD=your_secure_password
```

Do not commit the actual `.env` file to GitHub.

### Build and Run

Run the following commands from the project root:

```bash
docker compose up --build -d
```

Check running containers:

```bash
docker ps
```

View application logs:

```bash
docker compose logs -f
```

View individual service logs:

```bash
docker compose logs frontend
docker compose logs backend
docker compose logs database
```

Open the application:

```text
http://localhost:3000
```

Stop containers:

```bash
docker compose down
```

To stop containers and remove the associated database volume:

```bash
docker compose down -v
```

**Warning:** The `-v` option deletes the persisted database data.

## 12. GitHub Collaboration Workflow

All team members collaborate through one common GitHub repository.

### Branch Strategy

| Branch | Responsibility |
|---|---|
| `main` | Stable integrated project |
| `feature/frontend-ui` | Frontend pages and components |
| `feature/frontend-integration` | Frontend routing and API integration |
| `feature/backend-api` | Backend REST APIs |
| `feature/database` | Database and entity implementation |
| `feature/docker-deployment` | Docker and deployment configuration |

### Basic Git Commands

Clone the repository:

```bash
git clone <repository-url>
```

Create a feature branch:

```bash
git checkout -b feature/your-task
```

Check modified files:

```bash
git status
```

Stage changes:

```bash
git add .
```

Commit changes:

```bash
git commit -m "Add feature description"
```

Push the branch:

```bash
git push -u origin feature/your-task
```

Create a Pull Request on GitHub and merge it into `main` after review.

## 13. Testing and Verification

Before final demonstration, verify:

- User registration and login.
- Lost item reporting.
- Found item reporting.
- Item browsing and searching.
- Ownership claim submission.
- Admin claim approval and rejection.
- Item status updates.
- Frontend and backend communication.
- Database persistence.
- Docker container health.
- Application access through the browser.

## 14. Expected Assessment Demonstration

1. Start all Docker services.
2. Show running containers using `docker ps`.
3. Open FindIt in the browser.
4. Register or log in as a student.
5. Report a lost item.
6. Log in as another user and report a found item.
7. Search for the found item.
8. Submit an ownership claim.
9. Log in as an administrator.
10. Review and approve the claim.
11. Show the item status as `RETURNED`.
12. Demonstrate Docker logs and container status.

## 15. Future Enhancements

- Item image uploads.
- Email notifications.
- Advanced search filters.
- QR-based item identification.
- Mobile-friendly enhancements.

These are optional future enhancements and are not required for the initial assessment version.

## 16. Team Collaboration

The project is developed collaboratively by a four-member team.

- **Frontend Team:** User interface, pages, components, routing, and frontend integration.
- **Backend Team:** Spring Boot APIs, business logic, authentication, and application services.
- **Database:** PostgreSQL schema, relationships, and data management.
- **DevOps:** Dockerfiles, Docker Compose, container management, and deployment.

All team members contribute through GitHub branches, commits, and Pull Requests.

---

## Project Name

**FindIt – Smart Campus Lost & Found Portal**

*Making lost belongings easier to find and return within the campus community.*