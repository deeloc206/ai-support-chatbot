# AI Support Chatbot

A website chat assistant that answers only from the business's own help articles, cites its source, refuses off-topic requests and turns questions it can't answer into tickets.

**Live demo:** https://deeloc206.github.io/ai-support-chatbot/ (press **▶ Play the demo** for a 30-second walkthrough, then try it yourself)

> Demo project with sample data (a fictional bike shop). The live demo uses in-browser retrieval and templated answers so it works without API keys; in production the answer is written by Claude or OpenAI from the retrieved articles via the n8n workflow in `n8n/`.

## The problem
Generic chatbots invent prices and policies. Businesses need a bot that sticks to their content and says "I don't know" instead of guessing.

## What it does
- Finds the most relevant help articles for each question
- Answers only from them and names the article it used
- Politely declines anything unrelated to the business
- Offers a ticket and asks for an email when the answer isn't in the articles
- Installs with one script tag on WordPress, Shopify, Webflow or plain HTML

## How it works
```mermaid
flowchart LR
  V[Visitor] --> W[Chat widget]
  W -->|question| N[n8n webhook]
  N --> K[(Help articles)]
  N --> R[Retrieve top 3 articles]
  R -->|relevant| A[Claude: answer only from articles]
  R -->|nothing relevant| T[Offer a ticket]
  A --> W
  T -->|email| S[(Tickets sheet)]
```

## Stack
Vanilla JS widget · n8n · Claude or OpenAI · Google Sheets (tickets). For large sites, swap the retrieval step for a vector store (Supabase pgvector, Pinecone).

## Repository
| Path | What |
|---|---|
| `index.html`, `app.js`, `engine.js`, `guide.js`, `guide.css` | Live demo page with the guided walkthrough (static, GitHub Pages) |
| `widget/support-widget.js` | Production widget, no dependencies |
| `n8n/support-bot.json` | Workflow: retrieval, answer, ticket webhook |
| `n8n/knowledge-base-sample.md` | Sample knowledge base (`## Title` per article) |

## Run the demo locally
Open `index.html`, or run `npx serve .`.

## Deploy
1. Host the knowledge base as markdown and set `KB_MARKDOWN_URL`.
2. n8n env vars: `BUSINESS_NAME`, `SITE_ORIGIN`, `TICKETS_SHEET_ID`; credentials: Anthropic, Google Sheets.
3. Import `n8n/support-bot.json` and activate.
4. Add to the site:
   ```html
   <script src="/support-widget.js" data-endpoint="https://your-n8n.example/webhook/support"></script>
   ```

The workflow is a template checked for structure; connect your own credentials and test before going live.

## License
MIT
