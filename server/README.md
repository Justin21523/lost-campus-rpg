# Lost Yokai LLM Adapter

FastAPI adapter between the game frontend and a local llama.cpp server.

## Architecture

```
Frontend (port 3000) → /api/llm/* → FastAPI adapter (port 8000) → llama.cpp (port 8080)
```

## Setup

```bash
cd server
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## Environment (optional .env in server/)

```
LLM_SERVER_URL=http://localhost:8080
LLM_MODEL_NAME=qwen2.5-14b
LLM_MAX_TOKENS=512
LLM_TEMPERATURE=0.7
API_PORT=8000
```

## Start llama.cpp server

```bash
./llama-server -m models/qwen2.5-14b-q4_k_m.gguf --port 8080 --ctx-size 4096
```

## Start this adapter

```bash
cd server
source .venv/bin/activate
python main.py
# or: uvicorn main:app --reload --port 8000
```

## API docs

Visit http://localhost:8000/docs after starting the adapter.

## In-game debug panel

Press **F7** in the game (dev mode only) to open the LLM Debug Panel.

## Safety

- All LLM output is tagged `needsReview: true`, `llmGenerated: true`, `source: "llm"`.
- No LLM output is applied to game state automatically.
- The adapter never writes to any database or file.
