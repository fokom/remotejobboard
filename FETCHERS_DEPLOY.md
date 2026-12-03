# Python Fetchers Deployment

The Python fetchers run job scraping and aggregation, per Constitution Principle III (Multi-Runtime Architecture).

## Prerequisites

- Python 3.11+
- Access to the shared SQLite database (same file as backend)
- Network access to target job boards

## Install

```bash
cd fetchers
python3 -m pip install -r requirements.txt
```

## Run On-Demand Fetch

```bash
python3 src/scrapers/run_fetch.py "We Work Remotely" "https://weworkremotely.com"
```

## Scheduled Fetch (Cron)

Set up a cron job to run fetchers periodically (e.g., every 6 hours):

```bash
# Crontab entry (every 6 hours)
0 */6 * * * cd /path/to/fetchers && python3 src/scrapers/run_fetch.py "We Work Remotely" "https://weworkremotely.com" >> fetch.log 2>&1
```

Or use the APScheduler:
```python
from fetchers.src.schedulers.scheduler import FetchScheduler
from fetchers.src.scrapers.run_fetch import main

scheduler = FetchScheduler(fetch_callback=main, interval_hours=6)
scheduler.start()
```

## Database Access

Fetchers write jobs to the same SQLite database as the backend. Ensure both runtimes can access the database file concurrently (WAL mode is enabled).

## Compliance

- Only fetches from sources where `scraping_permitted = true`
- Respects `robots.txt` and terms of service
- Sends a custom `User-Agent` header
- Rate-limited to avoid overwhelming source servers
