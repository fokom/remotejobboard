"""Entry point for fetching jobs from a specific source.

Called by the Node.js backend via the /admin/fetch endpoint.
Usage: python run_fetch.py <source_name> <source_url> <fetch_method> <fetch_config_json>
"""

import json
import sys
import os

# Add the fetchers/src directory to the path so fetchers can be imported
fetchers_src = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, fetchers_src)

from fetchers.rss_fetcher import fetch_jobs_from_rss
from fetchers.json_api_fetcher import fetch_jobs_from_json_api
from scrapers.weworkremotely import fetch_jobs as fetch_wwr
from scrapers.careers_page import fetch_jobs as fetch_careers


SCRAPERS = {
    "We Work Remotely": fetch_wwr,
}


def fetch_jobs_from_source(source_name: str, source_url: str, fetch_method: str, fetch_config: dict) -> list[dict]:
    """Fetch jobs using the appropriate method based on fetch_method.

    The fetch_method determines which method to use. No fallback to other methods.
    
    Args:
        source_name: Display name of the source
        source_url: Base URL of the source
        fetch_method: One of 'rss', 'json_api', 'scraper', 'careers_page'
        fetch_config: Configuration dict with rss_url, api_url, etc.

    Returns:
        List of job dicts
    """
    jobs = []

    # RSS feed method
    if fetch_method == 'rss' and fetch_config.get('rss_url'):
        rss_url = fetch_config['rss_url']
        jobs = fetch_jobs_from_rss(rss_url, source_name, source_url)
        return jobs

    # JSON API method
    if fetch_method == 'json_api' and fetch_config.get('api_url'):
        api_url = fetch_config['api_url']
        headers = fetch_config.get('headers')
        results_key = fetch_config.get('results_key', 'results')
        title_field = fetch_config.get('title_field', 'title')
        company_field = fetch_config.get('company_field', 'company')
        location_field = fetch_config.get('location_field', 'location')
        description_field = fetch_config.get('description_field', 'description')
        url_field = fetch_config.get('url_field', 'url')

        skip_first = fetch_config.get('skip_first_item', False)
        jobs = fetch_jobs_from_json_api(
            api_url=api_url,
            source_name=source_name,
            source_url=source_url,
            headers=headers,
            results_key=results_key,
            title_field=title_field,
            company_field=company_field,
            location_field=location_field,
            description_field=description_field,
            url_field=url_field,
            skip_first_item=skip_first,
        )
        return jobs

    # Scraper method for known sources
    if fetch_method == 'scraper':
        scraper = SCRAPERS.get(source_name)
        if scraper:
            jobs = scraper(source_url)
            return jobs

    # Careers page method
    if fetch_method == 'careers_page':
        from scrapers.careers_page import fetch_jobs as fetch_generic
        jobs = fetch_generic(source_url)
        return jobs

    return jobs


def main() -> None:
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Usage: run_fetch.py <source_name> <source_url> [fetch_method] [fetch_config_json]"}))
        sys.exit(1)

    source_name = sys.argv[1]
    source_url = sys.argv[2]
    fetch_method = sys.argv[3] if len(sys.argv) > 3 else 'scraper'
    fetch_config = {}
    if len(sys.argv) > 4:
        try:
            fetch_config = json.loads(sys.argv[4])
        except json.JSONDecodeError:
            pass

    try:
        jobs = fetch_jobs_from_source(source_name, source_url, fetch_method, fetch_config)
        result = {
            "jobs_found": len(jobs),
            "jobs": jobs,
        }
        print(json.dumps(result))
    except Exception as exc:  # noqa: BLE001
        print(json.dumps({"error": str(exc), "jobs_found": 0, "jobs": []}))
        sys.exit(1)


if __name__ == "__main__":
    main()