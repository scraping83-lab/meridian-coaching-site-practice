"""Static checks for the Meridian Coaching site.

Every test reads the files under site/ the way a crawler or a build checker would.
"""

import re
from pathlib import Path

import pytest
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
PAGES = sorted(p.name for p in SITE.glob("*.html"))
EXTERNAL = ("http://", "https://", "mailto:", "tel:")
HEADING_LEVELS = {"h1": 1, "h2": 2, "h3": 3, "h4": 4, "h5": 5, "h6": 6}


def load(name):
    return BeautifulSoup((SITE / name).read_text(encoding="utf-8"), "html.parser")


def split_href(href):
    """Return (page, fragment). page is None for a same-page fragment link."""
    href = href.strip()
    if "#" in href:
        page, fragment = href.split("#", 1)
        return (page or None), fragment
    return href, None


def is_internal(href):
    return not href.startswith(EXTERNAL)


def test_pages_discovered():
    assert len(PAGES) >= 5, PAGES


@pytest.mark.parametrize("page", PAGES)
def test_metadata(page):
    soup = load(page)
    assert soup.html.get("lang") == "en"
    assert "Meridian Coaching" in soup.title.string
    description = soup.find("meta", attrs={"name": "description"})
    assert description is not None, "missing meta description"
    assert 50 <= len(description["content"]) <= 160


@pytest.mark.parametrize("page", PAGES)
def test_single_h1(page):
    assert len(load(page).find_all("h1")) == 1


@pytest.mark.parametrize("page", PAGES)
def test_heading_order_never_skips_a_level(page):
    levels = [HEADING_LEVELS[h.name] for h in load(page).find_all(list(HEADING_LEVELS))]
    for previous, current in zip(levels, levels[1:]):
        assert current <= previous + 1, f"jumped from h{previous} to h{current}"


@pytest.mark.parametrize("page", PAGES)
def test_primary_nav_links_every_page(page):
    nav = load(page).find("header").find("nav")
    targets = {a["href"] for a in nav.find_all("a", href=True)}
    assert targets == set(PAGES)


def test_internal_links_and_assets_resolve():
    broken = []
    for page in PAGES:
        soup = load(page)
        refs = [a["href"] for a in soup.find_all("a", href=True)]
        refs += [tag["href"] for tag in soup.find_all("link", href=True)]
        refs += [tag["src"] for tag in soup.find_all(["script", "img"], src=True)]
        for ref in refs:
            if not is_internal(ref):
                continue
            target, _ = split_href(ref)
            if target and not (SITE / target).is_file():
                broken.append(f"{page}: {ref}")
    assert not broken, broken


def test_anchor_fragments_resolve():
    missing = []
    for page in PAGES:
        soup = load(page)
        for a in soup.find_all("a", href=True):
            if not is_internal(a["href"]):
                continue
            target, fragment = split_href(a["href"])
            if not fragment:
                continue
            target_soup = load(target) if target else soup
            if not target_soup.find(id=fragment):
                missing.append(f"{page}: {a['href']}")
    assert not missing, missing


def test_images_have_alt_text():
    missing = []
    for page in PAGES:
        for img in load(page).find_all("img"):
            if not img.get("alt", "").strip():
                missing.append(f"{page}: {img.get('src')}")
    assert not missing, missing


def test_coach_cards_are_complete():
    soup = load("coaches.html")
    cards = soup.select("article.coach")
    assert len(cards) >= 4
    for card in cards:
        assert card.find("img", src=re.compile(r"^images/coach-")) is not None
        assert card.find("h2").get_text(strip=True)
        assert card.select_one(".role").get_text(strip=True)
        assert len(card.select("ul li")) >= 2
        name = card.find("h2").get_text(strip=True).lower()
        assert card["id"] == name.replace(" ", "-")


def test_pricing_page_matches_pricing_module():
    soup = load("pricing.html")
    shown = {card["data-plan"]: int(card["data-price"]) for card in soup.select("[data-plan][data-price]")}
    module = (SITE / "js" / "pricing.js").read_text(encoding="utf-8")
    defined = {key: int(price) for key, price in re.findall(r'(\w+):\s*\{[^}]*monthly:\s*(\d+)', module)}
    assert shown == defined


def test_calculator_addons_match_pricing_module():
    soup = load("pricing.html")
    offered = {box["value"] for box in soup.select('#calculator [name="addons"]')}
    module = (SITE / "js" / "pricing.js").read_text(encoding="utf-8")
    addons_block = module.split("export const ADDONS", 1)[1].split("};", 1)[0]
    defined = set(re.findall(r"(\w+):\s*\{", addons_block))
    assert offered == defined


def test_contact_form_fields_have_labels():
    soup = load("contact.html")
    form = soup.select_one("#contact-form")
    assert form is not None
    for field in form.find_all(["input", "select", "textarea"]):
        label = form.find("label", attrs={"for": field.get("id")})
        assert label is not None, f"unlabelled field: {field.get('name')}"


def test_contact_form_has_an_error_slot_for_every_text_field():
    form = load("contact.html").select_one("#contact-form")
    fields = {f["name"] for f in form.find_all(["input", "textarea"])}
    slots = {span["data-error-for"] for span in form.select("[data-error-for]")}
    assert fields == slots


def test_every_image_declares_dimensions():
    missing = []
    for page in PAGES:
        for img in load(page).find_all("img"):
            if not (img.get("width") and img.get("height")):
                missing.append(f"{page}: {img.get('src')}")
    assert not missing, missing


def test_no_inline_event_handlers():
    offenders = []
    for page in PAGES:
        for tag in load(page).find_all(True):
            for attr in tag.attrs:
                if attr.lower().startswith("on"):
                    offenders.append(f"{page}: <{tag.name} {attr}>")
    assert not offenders, offenders


def test_scripts_load_as_modules():
    for page in PAGES:
        scripts = load(page).find_all("script", src=True)
        assert scripts, f"{page} has no script"
        for script in scripts:
            assert script.get("type") == "module"


def test_brand_link_returns_home_on_every_page():
    for page in PAGES:
        brand = load(page).select_one("header a.brand")
        assert brand is not None and brand["href"] == "index.html", page


def test_css_urls_resolve():
    css = (SITE / "styles.css").read_text(encoding="utf-8")
    for ref in re.findall(r"url\(['\"]?([^'\")]+)['\"]?\)", css):
        assert (SITE / ref).is_file(), ref


def test_calculator_lists_every_plan_from_the_module():
    soup = load("pricing.html")
    offered = {opt["value"] for opt in soup.select('#calculator [name="plan"] option')}
    module = (SITE / "js" / "pricing.js").read_text(encoding="utf-8")
    plans_block = module.split("export const PLANS", 1)[1].split("};", 1)[0]
    defined = set(re.findall(r"(\w+):\s*\{", plans_block))
    assert offered == defined


def test_no_placeholder_copy():
    pattern = re.compile(r"lorem ipsum|\bTODO\b|\bTBD\b|FIXME|placeholder text", re.IGNORECASE)
    offenders = []
    for path in SITE.rglob("*"):
        if path.suffix in {".html", ".css", ".js", ".txt"}:
            if pattern.search(path.read_text(encoding="utf-8")):
                offenders.append(str(path.relative_to(SITE)))
    assert not offenders, offenders
