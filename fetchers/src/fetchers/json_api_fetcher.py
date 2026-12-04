"""JSON API fetcher for job boards that offer public APIs.

Using official APIs is the preferred, legal method for aggregating
job data. This fetcher calls a JSON API endpoint and normalizes the
response into the standard job dict format.
"""

import requests
from typing import Optional

USER_AGENT = "RemoteJobBoardFetcher/1.0 (+https://remotejobboard.example.com)"


def fetch_jobs_from_json_api(api_url: str, source_name: str, source_url: str,
                             limit: int = 50, headers: Optional[dict] = None,
                             results_key: str = "results",
                             title_field: str = "title",
                             company_field: str = "company",
                             location_field: str = "location",
                             description_field: str = "description",
                             url_field: str = "url",
                             skip_first_item: bool = False) -> list[dict]:
    """Fetch job listings from a JSON API endpoint.

    Args:
        api_url: The API endpoint URL.
        source_name: Display name of the source.
        source_url: Base URL of the source website.
        limit: Maximum number of jobs to return.
        headers: Optional HTTP headers (e.g., API keys).
        results_key: The JSON key containing the list of jobs.
        title_field: Field name for the job title.
        company_field: Field name for the company.
        location_field: Field name for the location.
        description_field: Field name for the description.
        url_field: Field name for the application URL.

    Returns:
        A list of job dicts.
    """
    req_headers = {"User-Agent": USER_AGENT}
    if headers:
        req_headers.update(headers)

    try:
        response = requests.get(api_url, headers=req_headers, timeout=30)
        response.raise_for_status()
        data = response.json()
    except Exception as exc:  # noqa: BLE001
        print(f"Error fetching JSON API {api_url}: {exc}")
        return jobs_or_empty(data)

    jobs = []
    items = data.get(results_key, []) if isinstance(data, dict) else data

    if skip_first_item and items:
        items = items[1:]

    for item in items[:limit]:
        try:
            if not isinstance(item, dict):
                continue
            jobs.append({
                "title": item.get(title_field, "Untitled Position"),
                "company": item.get(company_field, source_name),
                "location": item.get(location_field, "Remote"),
                "description": str(item.get(description_field, ""))[:5000],
                "application_url": item.get(url_field, source_url),
                "source": source_name,
                "source_url": source_url,
            })
        except Exception as exc:  # noqa: BLE001
            print(f"Error parsing API item: {exc}")
            continue

    return jobs


def jobs_or_empty(data):
    """Return empty list if data is not a dict with results."""
    return []


if __name__ == "__main__":
    import json
    import sys

    url = sys.argv[1] if len(sys.argv) > 1 else ""
    name = sys.argv[2] if len(sys.argv) > 2 else "API Source"
    base = sys.argv[3] if len(sys.argv) > 3 else url
    jobs = fetch_jobs_from_json_api(url, name, base)
    print(json.dumps({"jobs_found": len(jobs), "jobs": jobs}))
