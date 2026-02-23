const moodToSubjectBoost = {
  light: ['humor', 'friendship'],
  emotional: ['relationships', 'grief'],
  thoughtful: ['philosophy', 'psychology'],
  adventurous: ['adventure', 'survival'],
  cozy: ['small_town', 'family']
};

const genreSelect = document.getElementById('genre');
const moodSelect = document.getElementById('mood');
const sortBySelect = document.getElementById('sortBy');
const findBooksBtn = document.getElementById('findBooks');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');
const cardTemplate = document.getElementById('book-card-template');
const ratingChart = document.getElementById('ratingChart');

let lastResults = [];

function starsFromRating(rating) {
  if (typeof rating !== 'number') return 'No rating';
  const full = Math.round(rating);
  return `${'★'.repeat(full)}${'☆'.repeat(5 - full)} (${rating.toFixed(1)}/5)`;
}

function goodreadsSearchUrl(title, author) {
  const query = encodeURIComponent(`${title} ${author}`);
  return `https://www.goodreads.com/search?q=${query}`;
}

function sortBooks(books, sortBy) {
  const sorted = [...books];
  if (sortBy === 'rating_desc') sorted.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  if (sortBy === 'rating_asc') sorted.sort((a, b) => (a.rating ?? 99) - (b.rating ?? 99));
  if (sortBy === 'year_desc') sorted.sort((a, b) => (b.year ?? -1) - (a.year ?? -1));
  if (sortBy === 'year_asc') sorted.sort((a, b) => (a.year ?? 99999) - (b.year ?? 99999));
  if (sortBy === 'title_asc') sorted.sort((a, b) => a.title.localeCompare(b.title));
  return sorted;
}

function drawRatingChart(books) {
  const ctx = ratingChart.getContext('2d');
  const width = ratingChart.width;
  const height = ratingChart.height;
  ctx.clearRect(0, 0, width, height);

  const buckets = [0, 0, 0, 0, 0];
  books.forEach((book) => {
    if (typeof book.rating === 'number') {
      const idx = Math.max(0, Math.min(4, Math.floor(book.rating) - 1));
      buckets[idx] += 1;
    }
  });

  const max = Math.max(1, ...buckets);
  const padding = 36;
  const barAreaWidth = width - padding * 2;
  const barWidth = barAreaWidth / buckets.length - 16;

  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText('Books by rating bucket', padding, 18);

  buckets.forEach((count, i) => {
    const x = padding + i * (barWidth + 16);
    const barHeight = (count / max) * (height - 70);
    const y = height - 30 - barHeight;

    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(x, y, barWidth, barHeight);

    ctx.fillStyle = '#0f172a';
    ctx.fillText(`${i + 1}★`, x + 2, height - 12);
    ctx.fillText(String(count), x + barWidth / 2 - 4, y - 6);
  });
}

function renderResults(books) {
  resultsEl.innerHTML = '';
  const sorted = sortBooks(books, sortBySelect.value);
  sorted.forEach((book) => {
    const node = cardTemplate.content.cloneNode(true);
    node.querySelector('.title').textContent = book.title;
    node.querySelector('.author').textContent = `by ${book.author}`;
    node.querySelector('.meta').textContent = book.year ? `First published: ${book.year}` : 'Publication year unavailable';
    node.querySelector('.rating').textContent = `Rating: ${starsFromRating(book.rating)}`;

    const openLibraryLink = node.querySelector('.open-library-link');
    openLibraryLink.href = book.openLibraryUrl;

    const goodreadsLink = node.querySelector('.goodreads-link');
    goodreadsLink.href = goodreadsSearchUrl(book.title, book.author);

    resultsEl.appendChild(node);
  });

  drawRatingChart(sorted);
}

async function fetchGoogleBooksRating(title, author) {
  const q = encodeURIComponent(`intitle:${title} inauthor:${author}`);
  const url = `https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=1&printType=books`;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = await response.json();
    const item = data.items?.[0];
    return item?.volumeInfo?.averageRating ?? null;
  } catch {
    return null;
  }
}

async function fetchRecommendations() {
  const genre = genreSelect.value;
  const mood = moodSelect.value;
  const query = [genre, ...(moodToSubjectBoost[mood] || [])].join(' ');

  statusEl.textContent = 'Searching for books and ratings…';
  resultsEl.innerHTML = '';

  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&language=eng&limit=24`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    const docs = (data.docs || []).filter((book) => book.title && book.author_name).slice(0, 12);

    if (docs.length === 0) {
      statusEl.textContent = 'No results found. Try a different mood or genre.';
      drawRatingChart([]);
      return;
    }

    const hydratedBooks = await Promise.all(
      docs.map(async (book) => {
        const title = book.title;
        const author = book.author_name[0];
        const rating = await fetchGoogleBooksRating(title, author);
        return {
          title,
          author,
          year: book.first_publish_year ?? null,
          rating,
          openLibraryUrl: `https://openlibrary.org${book.key || ''}`
        };
      })
    );

    lastResults = hydratedBooks;
    renderResults(lastResults);
    statusEl.textContent = `Showing ${lastResults.length} recommendations for ${genre.replace('_', ' ')} + ${mood}.`;
  } catch (error) {
    statusEl.textContent = `Could not load recommendations. ${error.message}`;
    drawRatingChart([]);
  }
}

sortBySelect.addEventListener('change', () => {
  if (lastResults.length > 0) {
    renderResults(lastResults);
  }
});

findBooksBtn.addEventListener('click', fetchRecommendations);
fetchRecommendations();
