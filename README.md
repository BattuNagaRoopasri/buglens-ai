# BugLens AI

BugLens AI is a web-based JavaScript code analysis application.

## Features

- JavaScript code editor
- Static code analysis
- Bug and warning detection
- Line and column information
- Responsive user interface

## Tech Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- ESLint

## Project Structure

buglens-ai/
|
|-- backend/
|   |-- main.py
|   |-- analyzer.py
|   |-- requirements.txt
|   |-- Procfile
|   |-- .gitignore
|
|-- frontend/
|   |-- src/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |   |-- style.css
|   |-- index.html
|   |-- package.json
|   |-- vite.config.js
|   |-- eslint.config.js
|   |-- .gitignore
|
|-- Dockerfile
|-- render.yaml
|-- README.md

## Run Frontend

cd frontend
npm install
npm run dev

## Run Backend

cd backend
pip install -r requirements.txt
uvicorn main:app --reload

## API Endpoints

GET /
GET /health
POST /analyze
