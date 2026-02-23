# Book Scout

A visual book discovery app that lets you:

- discover books by genre + mood
- sort by rating/year/title
- see a quick rating distribution chart
- jump to Goodreads search pages for each book

## How to run

```bash
python3 -m http.server 8000
```

Open: <http://localhost:8000>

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
