pip install fastapi uvicorn httpx
pip install sse-starlette

uvicorn mcpserver:app --reload
uvicorn mcpserver:app --host 0.0.0.0 --port 8000 --reload

