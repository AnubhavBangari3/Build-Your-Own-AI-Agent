# Build Your Own AI Agent

A production-style Slack AI Agent that automatically analyzes new Slack community members using **Ollama**, performs lightweight web research, stores the analysis in **PostgreSQL**, and posts actionable insights back into Slack.

Built using **Node.js**, **Slack Bolt**, **LangChain**, **Ollama**, **Express**, and **Render PostgreSQL**.

---

## Features

- Detects when a new member joins Slack
- Detects when a member joins a channel
- Uses Ollama (Qwen3:8B) for local AI analysis
- erforms basic research:
-Company website lookup
- GitHub profile lookup
- Saves all analyses to PostgreSQL
- Posts formatted reports to Slack
- Marks analyses as sent to Slack
- Includes development testing endpoints
- Health check endpoint
- Graceful shutdown support

---

## Architecture

```text
Slack Event
     │
     ▼
Slack Bolt
     │
     ▼
Get User Information
     │
     ▼
Basic Research
├── Company Website
└── GitHub Profile
     │
     ▼
Ollama (Qwen3:8B)
     │
     ▼
Generate Fit Analysis
     │
     ▼
Save to PostgreSQL
     │
     ▼
Post Analysis to Slack
     │
     ▼
Mark as Sent
```

---

# Tech Stack

| Category | Technology |
|----------|------------|
| Backend | Node.js |
| Framework | Express |
| Slack Integration | Slack Bolt |
| Slack API | Slack Web API |
| AI | Ollama |
| LLM | Qwen3:8B |
| Prompting | LangChain |
| Database | PostgreSQL |
| Hosting DB | Render |
| HTTP Client | Axios |
| Environment Variables | Dotenv |

---

# Project Structure

```text
Build-Your-Own-AI-Agent/
│
├── index.js
├── db.js
├── package.json
├── package-lock.json
├── .gitignore
├── .env
└── README.md
```

---

# Getting Started

## Clone Repository

```bash
git clone https://github.com/AnubhavBangari3/Build-Your-Own-AI-Agent.git

cd Build-Your-Own-AI-Agent
```

---

## Install Dependencies

```bash
npm install
```

---

# Install Ollama

Download:

https://ollama.com/download

---

## Pull Qwen3:8B

```bash
ollama pull qwen3:8b
```

---

## Start Ollama

```bash
ollama serve
```

Default endpoint:

```text
http://localhost:11434
```

---

# PostgreSQL Setup

This project uses Render PostgreSQL.

Create a PostgreSQL instance on Render and copy the external database URL.

Example:

```env
DATABASE_URL=postgresql://username:password@host:5432/database
```

---

# Environment Variables

Create a `.env` file:

```env
# Slack Configuration
SLACK_BOT_TOKEN=
SLACK_APP_TOKEN=
SLACK_SIGNING_SECRET=
SLACK_PRIVATE_CHANNEL_ID=

# Database
DATABASE_URL=

# Ollama
OLLAMA_MODEL=qwen3:8b
OLLAMA_BASE_URL=http://localhost:11434

# Company Information
COMPANY_NAME=Your Company
COMPANY_PRODUCT=Your Product

# Application
PORT=3000
NODE_ENV=development
```

---

# ⚙️ Slack Setup

Create a Slack App:

https://api.slack.com/apps

---

## Required Bot Scopes

Add these scopes:

```text
users:read
users:read.email
channels:read
groups:read
chat:write
```

---

## Enable Socket Mode

Generate App Token:

```text
connections:write
```

---

## Subscribe to Events

Enable Event Subscriptions.

Add:

```text
team_join

member_joined_channel
```

---

# Run Application

Development mode:

```bash
npm run dev
```

Production:

```bash
node index.js
```

---

# Health Check

Open:

```text
http://localhost:3000/health
```

Response:

```json
{
    "status": "healthy",
    "timestamp": "2026-01-01T00:00:00.000Z"
}
```

---

# Testing Endpoint

Development only.

Endpoint:

```http
POST /test/analyze-member
```

URL:

```text
http://localhost:3000/test/analyze-member
```

Request:

```json
{
    "memberInfo": {
        "id": "U123",
        "name": "Anubhav Bangari",
        "email": "anubhav@example.com",
        "title": "Python AI Engineer",
        "timezone": "Asia/Kolkata"
    }
}
```

Response:

```json
{
    "success": true,
    "analysis": {
        "analysisId": 1,
        "memberInfo": {},
        "analysis": {},
        "researchData": []
    }
}
```

---

# Database Schema

Table:

```sql
member_analyses
```

Columns:

| Column | Type |
|----------|--------|
| id | SERIAL |
| member_id | VARCHAR |
| member_name | VARCHAR |
| member_email | VARCHAR |
| member_title | VARCHAR |
| member_timezone | VARCHAR |
| fit_score | INTEGER |
| insights | JSONB |
| recommendations | JSONB |
| research_data | JSONB |
| analyzed_at | TIMESTAMP |
| sent_to_slack | BOOLEAN |
| sent_to_slack_at | TIMESTAMP |

---

# AI Analysis Output

Example:

```json
{
    "fitScore": 85,
    "insights": [
        "Works in a technical role",
        "Likely decision maker",
        "Strong GitHub presence"
    ],
    "recommendations": [
        "Send onboarding resources",
        "Introduce premium features"
    ]
}
```

---

# Slack Message Example

```text
🔍 New Member: John Doe

Fit Score: 85/100
Email: john@example.com
Title: Senior Engineer

Insights:
• Strong technical background
• Active GitHub profile
• Likely product fit

Recommendations:
• Send demo
• Schedule follow-up
```

---

# Workflow

```text
New Slack Member
        ↓
Fetch User Info
        ↓
Basic Research
        ↓
Ollama Analysis
        ↓
Save to PostgreSQL
        ↓
Post to Slack
        ↓
Mark as Sent
```

---

# Scripts

```bash
npm run dev
```

Runs with file watching.

```bash
node index.js
```

Runs normally.

---

# Future Improvements

- LinkedIn enrichment
- Vector database integration
- RAG-based recommendations
- Multi-channel support
- Dashboard UI
- Analytics reporting
- Agent memory
- Automated follow-up sequences

---

# Author

**Anubhav Bangari**

GitHub:
https://github.com/AnubhavBangari3

---

# Support

If you found this project helpful, please consider giving it a star.

```text
⭐ Star this repository to support the project.
```