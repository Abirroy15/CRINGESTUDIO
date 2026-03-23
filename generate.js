const cloudinary = require('cloudinary').v2;
const fs = require('fs');

cloudinary.config({
  cloud_name: 'dydy52tle',
  api_key:    '721686494128734',
  api_secret: 'IgMdoVsWOlqXf9_5zEUHU89sr7I',
});

function formatTitle(publicId) {
  return publicId
    .split('/').pop()
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

function guessCategory(publicId) {
  const name = publicId.toLowerCase();
  if (/dog|cat|animal|pet|doge|bear|frog|bird|monkey/.test(name)) return 'animals';
  if (/surprised|reaction|shocked|confused|brain|crying/.test(name)) return 'reaction';
  return 'classic';
}

async function generate() {
  const results = [];
  let nextCursor = null;
  let page = 1;

  do {
    console.log(`Fetching page ${page}...`);
    const res = await cloudinary.api.resources({
      type: 'upload',
      max_results: 500,
      direction: 'desc',    // ← newest uploads first
      next_cursor: nextCursor,
    });

    res.resources.forEach(r => {
      results.push({
        id: results.length + 1,
        publicId: r.public_id,
        title: formatTitle(r.public_id),
        category: guessCategory(r.public_id),
        url: r.secure_url,
        thumb: `https://res.cloudinary.com/dydy52tle/image/upload/w_400,f_auto,q_auto/${r.public_id}`,
      });
    });

    console.log(`  Got ${res.resources.length} images (total: ${results.length})`);
    nextCursor = res.next_cursor;
    page++;
  } while (nextCursor);

  fs.writeFileSync('memes.json', JSON.stringify(results, null, 2));
  console.log(`\n✅ DONE! memes.json created with ${results.length} memes.`);
}

generate();
