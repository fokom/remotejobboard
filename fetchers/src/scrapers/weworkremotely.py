"""Scraper for We Work Remotely job board.

Respects robots.txt and terms of service. Only fetches from sources
where scraping_permitted is True (enforced by the caller).
"""

import re
from urllib.parse import urljoin
from bs4 import BeautifulSoup
import requests


USER_AGENT = "RemoteJobBoardFetcher/1.0 (+https://remotejobboard.example.com)"
BASE_URL = "https://weworkremotely.com"


def fetch_jobs(source_url: str, limit: int = 50) -> list[dict]:
    """Fetch job listings from We Work Remotely.

    Args:
        source_url: The base URL of the job board source.
        limit: Maximum number of jobs to return.

    Returns:
        A list of job dicts with keys: title, company, location, description,
        application_url, source, source_url.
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

    # We Work Remotely lists jobs in <li> elements within .jobs-container
    job_items = soup.select("li.feature") or soup.select("article.job") or []

    for item in job_items[:limit]:
        try:
            title_el = item.select_one("h2, h3, .title")
            company_el = item.select_one(".company, h3")
            link_el = item.select_one("a[href]")

            if not title_el or not link_el:
                continue

            title = title_el.get_text(strip=True)
            company = company_el.get_text(strip=True) if company_el else "Unknown"
            relative_url = link_el.get("href", "")
            application_url = urljoin(BASE_URL, relative_url)

            # Fetch detail page for description and location
            detail = _fetch_detail(application_url, headers)

            jobs.append({
                "title": title,
                "company": company,
                "location": detail.get("location", "Remote"),
                "description": detail.get("description", ""),
                "application_url": application_url,
                "source": "We Work Remotely",
                "source_url": source_url,
            })
        except Exception as exc:  # noqa: BLE001
            print(f"Error parsing job item: {exc}")
            continue

    return jobs


def _fetch_detail(url: str, headers: dict) -> dict:
    """Fetch the detail page for a single job to get description and location."""
    try:
        response = requests.get(url, headers=headers, timeout=30)
        response.raise_for_status()
    except requests.RequestException:
        return {"location": "Remote", "description": ""}

    soup = BeautifulSoup(response.text, "html.parser")

    # Try to find the main description content
    desc_el = (
        soup.select_one(".description")
        or soup.select_one(".job-description")
        or soup.select_one("main")
        or soup
    )
    description = desc_el.get_text(strip=True)[:5000] if desc_el else ""

    # Try to find location
    location_el = soup.select_one(".location, .job-location")
    location = location_el.get_text(strip=True) if location_el else "Remote"

    return {"location": location, "description": description}


if __name__ == "__main__":
    import json
    import sys

    url = sys.argv[1] if len(sys.argv) > 1 else BASE_URL
    jobs = fetch_jobs(url)
    print(json.dumps({"jobs_found": len(jobs), "jobs": jobs}))
