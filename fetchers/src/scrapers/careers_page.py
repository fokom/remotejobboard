"""Generic scraper for company careers pages.

Attempts to extract job listings from a careers page using common patterns.
This is a best-effort scraper; companies may need custom selectors.
"""

from urllib.parse import urljoin
from bs4 import BeautifulSoup
import requests


USER_AGENT = "RemoteJobBoardFetcher/1.0 (+https://remotejobboard.example.com)"


def fetch_jobs(source_url: str, limit: int = 50) -> list[dict]:
    """Fetch job listings from a company careers page.

    Args:
        source_url: The URL of the careers page.
        limit: Maximum number of jobs to return.

    Returns:
        A list of job dicts.
    """
    headers = {"User-Agent": USER_AGENT}
    jobs = []

    try:
        response = requests.get(source_url, headers=headers, timeout=30)
        response.raise_for_status()
    except requests.RequestException as exc:
        print(f"Error fetching {source_url}: {exc}")
        return jobs

    soup = BeautifulSoup(response.text, "html.parser")

    # Common patterns for job links on careers pages
    job_links = []
    for a in soup.find_all("a", href=True):
        href = a["href"]
        text = a.get_text(strip=True)
        if not text or len(text) < 5:
            continue
        # Heuristic: link text looks like a job title and href contains job/career
        if any(kw in href.lower() for kw in ["job", "career", "position", "opening"]):
            job_links.append((text, urljoin(source_url, href)))

    # Deduplicate by URL
    seen_urls = set()
    for title, url in job_links:
        if url in seen_urls or len(jobs) >= limit:
            continue
        seen_urls.add(url)

        company = _extract_company(soup, source_url)

        jobs.append({
            "title": title,
            "company": company,
            "location": "Remote",
            "description": "",
            "application_url": url,
            "source": company,
            "source_url": source_url,
        })

    return jobs


def _extract_company(soup: BeautifulSoup, source_url: str) -> str:
    """Try to extract the company name from the page."""
    # Try og:site_name
    og_site = soup.find("meta", property="og:site_name")
    if og_site and og_site.get("content"):
        return og_site["content"].strip()

    # Try <title>
    title = soup.find("title")
    if title:
        return title.get_text(strip=True).split("|")[0].strip()

    # Fallback: domain name
    from urllib.parse import urlparse
    return urlparse(source_url).netloc.replace("www.", "")


if __name__ == "__main__":
    import json
    import sys

    url = sys.argv[1] if len(sys.argv) > 1 else ""
    jobs = fetch_jobs(url)
    print(json.dumps({"jobs_found": len(jobs), "jobs": jobs}))
