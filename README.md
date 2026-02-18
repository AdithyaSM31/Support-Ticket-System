# Support Ticket System

A full-stack support ticket management system with AI-powered ticket classification.

## Tech Stack
- **Backend:** Django 5, Django REST Framework
- **Frontend:** React 18, Vite, Bootstrap 5
- **Database:** PostgreSQL 15
- **AI Integration:** Groq API (Llama 3 8B)
- **Infrastructure:** Docker & Docker Compose

## Features
- **Ticket Submission:** Auto-classifies category and priority using LLM as you type.
- **Ticket Management:** Filter by status, category, priority, and search by text.
- **Status Updates:** Update ticket status directly from the list.
- **Analytics Dashboard:** Real-time statistics with database-level aggregation.

## Setup Instructions

### Prerequisites
- Docker and Docker Compose installed.
- (Optional) Python 3.11+ and Node.js 18+ for local development without Docker.

### Running with Docker (Recommended)

1.  Clone or unzip the repository.
2.  Ensure the `.env` file is present in the root directory (containing `GROQ_API_KEY`).
3.  Run the application:
    ```bash
    docker-compose up --build
    ```
4.  Access the application:
    - **Frontend:** [http://localhost:5173](http://localhost:5173)
    - **Backend API:** [http://localhost:8000/api/](http://localhost:8000/api/)

### ⚠️ Important Note regarding LLM
This project uses **Groq API** for ultra-fast inference. An API key is provided in the `.env` file for demonstration purposes. If it expires or hits limits, please update `GROQ_API_KEY` in `.env`.

## Design Decisions

### LLM Choice: Groq (Llama 3 8B)
I chose Groq's Llama 3 8B model because of its **exceptional speed**. For a user interface feature like "auto-classify as you type," latency is the most critical factor. Standard APIs like OpenAI can take seconds, which breaks the flow. Groq returns results in sub-second times, making the "real-time" suggestion feel instantaneous.

### Database Aggregation
The statistics endpoint (`/api/tickets/stats/`) uses Django's `aggregate` and `annotate` functions to perform calculations at the database level. This ensures scalability even with thousands of tickets, avoiding inefficient Python-level loops.

### Containerization
The project is split into `backend` and `frontend` services efficiently:
- The backend runs migrations automatically on startup.
- The frontend proxy is configured to talk to the backend service.
- Data persistence is handled via a Docker volume `postgres_data`.

## API Endpoints

- `GET /api/tickets/` - List tickets (supports filtering).
- `POST /api/tickets/` - Create a ticket.
- `PATCH /api/tickets/<id>/` - Update ticket status.
- `POST /api/tickets/classify/` - Get LLM suggestions.
- `GET /api/tickets/stats/` - Get aggregated statistics.
