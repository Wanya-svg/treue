# TREUE — Homepage
Run:  npm install  &&  npm run dev

Apni files yahan rakho (naam exactly same):
- public/videos/hero-catch.mp4
- public/videos/ring.mp4
- public/images/gloves/: pink-black.png, pink-silver.png, sky-white.png, green-white.png,
  grey-green.png, navy-yellow.png, orange-white.png, purple-grey.png

src/data.js mein names, prices, WhatsApp number aur RING_BG (ring video ka background colour) badlo.
Collection aur Blog abhi placeholder pages hain.
Styling plain CSS mein hai (src/styles.css).

## Phase 4–5: Collection, Blog, Post, 404 (added)
Naye files (Home, Layout, data.js, styles.css ko nahi chheda):
- src/pages/Collection.jsx — tabs, search, colour/size/sort filters, New In rail, quick view (/collection?glove=slug), WhatsApp enquiry
- src/pages/Blog.jsx, Post.jsx (/blog/:slug), NotFound.jsx, GloveImg.jsx, pages.css
- src/content/catalog.js (products, built from src/data.js), src/content/posts.js (6 demo posts)
- src/main.jsx: sirf placeholder routes ko lazy-loaded real pages se replace kiya.

## Placeholder content (replace before launch)
- Product names, prices, WhatsApp number (src/data.js)
- Cuts, colours, sizes, new/featured flags, descriptions (src/content/catalog.js, SPEC)
- All 6 blog posts, pull quotes, "related gloves" (src/content/posts.js)
- Missing files: public/videos/*.mp4, public/images/gloves/*.png (labelled placeholders show until added), public/images/posters/ (not used by Home yet)
- Colour swatches under tiles stay hidden until real variants are added to `variants`.

## Collection update: cart + 3D viewer
- NEW badge tiles se hata diya.
- Har card pe Add to Cart (size choose karke). Cart browser mein save hota hai, order WhatsApp pe jata hai (no payment).
- Card click: zoom-in viewer, drag se rotate, zoom buttons (src/pages/Rotator.jsx).
- Photos: `<glove>-palm.png` aur `<glove>-side.png`, list `EXTRA` in src/content/catalog.js.
- Missing: pink-black side, green-white side, grey-green palm + side, orange-white palm + side.
