# Support Ticket System

A full-stack support ticket management system with AI-powered ticket classification.

## Tech Stack
- **Backend:** Django 5, Django REST Framework
- **Frontend:** React 19, Vite, Bootstrap 5
- **Database:** PostgreSQL 15
- **AI Integration:** Groq API (`openai/gpt-oss-20b`)
- **Infrastructure:** Docker & Docker Compose

## Features
- **Ticket Submission:** Auto-classifies category and priority using LLM as you type.
- **Ticket Management:** Filter by status, category, priority, and search by text.
- **Status Updates:** Update ticket status directly from the list.
- **Analytics Dashboard:** Real-time statistics with database-level aggregation.

## Setup Instructions

### Prerequisites
- Docker and Docker Compose installed.
- (Optional) Python 3.11+ and Node.js 20.19+ for local development without Docker.

### Running with Docker (Recommended)

1.  Clone or unzip the repository.
2.  Create a `.env` file in the root directory with your own [Groq API key](https://console.groq.com/keys):
    ```
    GROQ_API_KEY=your_key_here
    ```
3.  Run the application:
    ```bash
    docker-compose up --build
    ```
4.  Access the application:
    - **Frontend:** [http://localhost:5173](http://localhost:5173)
    - **Backend API:** [http://localhost:8000/api/](http://localhost:8000/api/)

### Notes on the LLM
- No API key is included in this repository, and `.env` is ignored by Git.
- If the key is missing or a Groq call fails, tickets can still be submitted. The suggestion falls back to `general` / `medium`, and failed calls are logged by the backend. If every ticket gets those values, check the backend log.
- The model can be changed by setting `GROQ_MODEL` in the backend service's environment in `docker-compose.yml`.

## Design Decisions

### LLM Choice: Groq (`openai/gpt-oss-20b`)
Suggestions appear while the user is typing, so response time matters more than using the largest model. I chose Groq for its fast inference and a small model because sorting a ticket into a few fixed categories is a simple task.

### Database Aggregation
The statistics endpoint (`/api/tickets/stats/`) uses Django's `aggregate` and `annotate` functions to perform calculations at the database level. This ensures scalability even with thousands of tickets, avoiding inefficient Python-level loops.

### Containerization
The project is split into `backend` and `frontend` services efficiently:
- The backend runs migrations automatically on startup.
- The frontend calls the backend API directly at `http://localhost:8000/api`.
- Data persistence is handled via a Docker volume `postgres_data`.

## API Endpoints

- `GET /api/tickets/` - List tickets (supports filtering).
- `POST /api/tickets/` - Create a ticket.
- `PATCH /api/tickets/<id>/` - Update ticket status.
- `POST /api/tickets/classify/` - Get LLM suggestions.
- `GET /api/tickets/stats/` - Get aggregated statistics.
