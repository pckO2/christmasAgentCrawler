# A Christmas multiagent
This is a system that completes the previous repository https://github.com/pckO2/multiagentBasket including tools inside the agents and also creating an API from crawling information using Playwright.

## Crawler and "MCP" Server
The crawler/scrapper is a optinonal tool. It generates some json files inside the crawler/data that will be exposed as API. To execute de crawler:
    cd crawler
    npm install
    npm start
    npm install express
    npx playwright install --with-deps

And to run the crawler and generate the data:
    node index.js

Finally to run this API you should launch:
    node server.js 

And the API will be exposed at port 3000.

### MCP Server
To create the final MCP server (the original was using fastmcp but this offered a better data quality inside smolagents)
    cd mcp
    pip install fastapi uvicorn httpx
    pip install sse-starlette

And to run it:
    uvicorn mcpserver:app --host 0.0.0.0 --port 8000 --reload

This will create the MCP server that is a bridge to the previous API at port 8000

## Agents and Backend
To install the agents you should run:
    cd backendAgents
    python3 -m pip install smolagents   
    python3 -m pip install ollama 
    pip install sseclient-py requests

You can run the agents 

But to run the API for the frontend you should run:
    uvicorn mapiAgents:app --host 0.0.0.0 --port 8000 --reload

This will run the API at the port 8000 to directly use with the frontend

## Frontend
To create the frontend we run:
    cd agentes-frontend
    npm install
    npm install -D tailwindcss postcss autoprefixer
    npx tailwindcss@latest init -p
    npm install lucide-react
    npm install -D @tailwindcss/postcss

Tailwind give a serie of problemas but finalley run.

And to run it:
    npm run dev










Notes

npm install
npm start
//npm install axios cheerio
//npx playwright install
npm install express
npx playwright install --with-deps


node index.js



frontend

npm create vite@latest reyes-react --template react
cd reyes-react
npm install







RUN API
node ./server.js

RUN MCP SERVER
uvicorn mcpserver:app --host 0.0.0.0 --port 8000 --reload

RUN AGENTS API
uvicorn apiAgents:app --host 0.0.0.0 --port 8888 --reload

RUN WEB
npm run dev