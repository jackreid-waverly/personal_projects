# Book Scout

A visual book discovery app that lets you:

- discover books by genre + mood
- sort by rating/year/title
- see a quick rating distribution chart
- jump to Goodreads search pages for each book

## Quick start (recommended)

```bash
npm start
```

Then open this exact URL:

- <http://127.0.0.1:8000/index.html>

## Alternate run command

```bash
python3 -m http.server 8000
```

## If your preview says "Not Found"

That usually means the server is running from a different folder.
Run from the repository root (`/workspace/personal_projects`) and use:

```bash
cd /workspace/personal_projects
python3 -m http.server 8000
```

Then open:

- <http://127.0.0.1:8000/index.html>

## How to use

1. Choose a **Genre** and **Reading mood**.
2. Click **Find books**.
3. Pick a **Sort by** option.
4. Use links on each card:
   - **Open Library** for catalog details
   - **Goodreads** to see community stars/reviews

## Notes about ratings

Goodreads does not provide an easy unauthenticated public ratings API for this app setup.
So the app fetches rating values from Google Books when available, and also gives a direct Goodreads search link per result.
