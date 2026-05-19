from urllib.parse import urlparse
from html.parser import HTMLParser

import requests
from langchain_core.documents import Document

try:
    from bs4 import BeautifulSoup
except ImportError:  # pragma: no cover - fallback keeps local installs working
    BeautifulSoup = None


SCRAPE_HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; ChatPlatformBot/1.0; +https://localhost)",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}


class ReadableTextParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip_depth = 0
        self.title = ""
        self._in_title = False
        self.parts: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag in {"script", "style", "noscript", "svg", "canvas", "iframe"}:
            self.skip_depth += 1
        if tag == "title":
            self._in_title = True

    def handle_endtag(self, tag):
        if tag in {"script", "style", "noscript", "svg", "canvas", "iframe"} and self.skip_depth:
            self.skip_depth -= 1
        if tag == "title":
            self._in_title = False

    def handle_data(self, data):
        text = " ".join(data.split())
        if not text or self.skip_depth:
            return
        if self._in_title:
            self.title = text
        elif len(text) >= 20:
            self.parts.append(text)


def _validate_url(url: str) -> str:
    parsed = urlparse(url.strip())
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("Please enter a valid http or https URL.")
    return parsed.geturl()


def scrape_url(url: str) -> Document:
    clean_url = _validate_url(url)
    session = requests.Session()
    session.trust_env = False
    response = session.get(clean_url, headers=SCRAPE_HEADERS, timeout=20)
    response.raise_for_status()

    content_type = response.headers.get("content-type", "")
    if "text/html" not in content_type:
        raise ValueError("The URL must return an HTML page that can be scraped.")

    if BeautifulSoup is None:
        parser = ReadableTextParser()
        parser.feed(response.text)
        title = parser.title or clean_url
        sections = [f"Title: {title}", *parser.parts]
    else:
        soup = BeautifulSoup(response.text, "html.parser")
        for tag in soup(["script", "style", "noscript", "svg", "canvas", "iframe"]):
            tag.decompose()

        title = soup.title.get_text(" ", strip=True) if soup.title else clean_url
        description_tag = soup.find("meta", attrs={"name": "description"})
        description = description_tag.get("content", "").strip() if description_tag else ""

        sections: list[str] = []
        if title:
            sections.append(f"Title: {title}")
        if description:
            sections.append(f"Description: {description}")

        for element in soup.find_all(["h1", "h2", "h3", "p", "li", "td", "th"]):
            text = " ".join(element.get_text(" ", strip=True).split())
            if len(text) >= 20:
                sections.append(text)

    page_text = "\n".join(dict.fromkeys(sections)).strip()
    if len(page_text) < 80:
        raise ValueError("Could not extract enough readable text from this page.")

    return Document(
        page_content=page_text,
        metadata={
            "source": clean_url,
            "title": title,
            "type": "website",
        },
    )
