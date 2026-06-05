import os
from dotenv import load_dotenv

load_dotenv()

LLM_BASE_URL: str        = os.getenv("LLM_BASE_URL", "http://127.0.0.1:8080")
LLM_MODEL_NAME: str      = os.getenv("LLM_MODEL_NAME", "qwen2.5-14b-q4_k_m")
LLM_TIMEOUT_SECONDS: int = int(os.getenv("LLM_TIMEOUT_SECONDS", "60"))
LLM_TEMPERATURE: float   = float(os.getenv("LLM_TEMPERATURE", "0.7"))
LLM_MAX_TOKENS: int      = int(os.getenv("LLM_MAX_TOKENS", "512"))
LLM_MOCK_MODE: bool      = os.getenv("LLM_MOCK_MODE", "false").lower() == "true"

API_HOST: str    = os.getenv("API_HOST", "0.0.0.0")
API_PORT: int    = int(os.getenv("API_PORT", "8000"))
PROMPT_DIR: str  = os.path.join(os.path.dirname(__file__), "prompts")
PROMPT_VERSION: str = "1.0.0"
