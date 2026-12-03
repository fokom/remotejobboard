"""RSS feed fetcher for job boards that provide RSS feeds.

RSS is a standard, permitted way to consume syndicated content.
This is a legal alternative to web scraping for job boards that
offer RSS feeds for their listings.
"""

import xml.etree.ElementTree as ET
from typing import Optional


def fetch_jobs_from_rss(rss_url: str, source_name: str, source_url: str,
                        limit: int = 50) -> list[dict]:
    """Fetch job listings from an RSS feed.

    Args:
        rss_url: The RSS feed URL.
        source_name: Display name of the source.
        source_url: Base URL of the source website.
        limit: Maximum number of jobs to return.

    Returns:
        A list of job dicts with keys: title, company, location, description,
        application_url, source, source_url.
    """
    jobs = []

    try:
        import urllib.request
        req = urllib.request.Request(rss_url, headers={"User-Agent": "RemoteJobBoardFetcher/1.0"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            xml_bytes = resp.read()
    except Exception as exc:  # noqa: BLE001
        print(f"Error fetching RSS feed {rss_url}: {exc}")
        return jobs

    try:
        root = ET.fromstring(xml_bytes)
    except ET.ParseError as exc:
        print(f"Error parsing RSS XML {rss_url}: {exc}")
        return jobs

    # Handle We Work Remotely format specifically
    if source_name == "We Work Remotely" or "weworkremotely" in rss_url.lower():
        return _parse_wwr_rss(root, source_name, source_url, limit)

    # Generic RSS parsing for other sources
    for item in root.iter("item"):
        if len(jobs) >= limit:
            break
        try:
            # RSS fields vary by provider; use sensible fallbacks
            title = item.findtext("title") or "Untitled Position"
            company = item.findtext("author") or item.findtext("publisher") or source_name
            location = item.findtext("location") or item.findtext("region") or "Remote"
            description = item.findtext("summary") or item.findtext("description") or ""
            application_url = item.findtext("link") or source_url

            jobs.append({
                "title": title.strip(),
                "company": company.strip(),
                "location": location.strip(),
                "description": description[:5000] if description else "",
                "application_url": application_url.strip(),
                "source": source_name,
                "source_url": source_url,
            })
        except Exception as exc:  # noqa: BLE001
            print(f"Error parsing RSS entry: {exc}")
            continue

    return jobs


def _parse_wwr_rss(root: ET.Element, source_name: str, source_url: str, limit: int) -> list[dict]:
    """Parse We Work Remotely's specific RSS format.

    WWR RSS format has:
    - title: "Company: Job Title"
    - link: job URL
    - region: location
    - pubDate: publication date
    - description: job description
    - category: job category
    - type: job type (full-time, contract, etc.)
    """
    jobs = []

    for item in root.iter("item"):
        if len(jobs) >= limit:
            break
        try:
            raw_title = (item.findtext("title") or "").strip()
            company, title = "", raw_title
            if ": " in raw_title:
                company, title = raw_title.split(": ", 1)

            link = (item.findtext("link") or "").strip()
            if not link:
                continue

            # Parse location from region
            location = item.findtext("region") or "Worldwide"

            description = item.findtext("description") or ""

            jobs.append({
                "title": title.strip(),
                "company": company.strip() if company else "Unknown",
                "location": location.strip(),
                "description": description[:5000] if description else "",
                "application_url": link,
                "source": source_name,
                "source_url": source_url,
            })
        except Exception as exc:  # noqa: BLE001
            print(f"Error parsing WWR RSS entry: {exc}")
            continue

    return jobs


if __name__ == "__main__":
    import json
    import sys

    url = sys.argv[1] if len(sys.argv) > 1 else ""
    name = sys.argv[2] if len(sys.argv) > 2 else "RSS Source"
    base = sys.argv[3] if len(sys.argv) > 3 else url
    jobs = fetch_jobs_from_rss(url, name, base)
    print(json.dumps({"jobs_found": len(jobs), "jobs": jobs}))