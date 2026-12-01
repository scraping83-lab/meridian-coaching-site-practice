# Meridian Coaching — website

Static marketing site for Meridian Coaching, a career coaching practice. Plain HTML, CSS, and a
little JavaScript. No build step: the `site/` folder is deployed to GitHub Pages as is.

## Layout

- `site/` — the published site (5 pages, one stylesheet, three JavaScript modules, SVG portraits)
- `tests/test_site.py` — pytest suite that checks the HTML: metadata, heading order, internal links,
  fragments, image alt text, coach cards, pricing consistency, form labels, placeholders
- `tests/js/` — Node test runner suite for the pricing calculator and the contact form validation

## Run the tests

```bash
pip install -r requirements-dev.txt
pytest -v
npm test
```

