"""Scheduler for periodic job fetching.

Uses APScheduler to trigger fetch runs at configured intervals.
"""

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
import logging

logger = logging.getLogger(__name__)


class FetchScheduler:
    """Background scheduler that triggers job fetches from approved sources."""

    def __init__(self, fetch_callback, interval_hours: int = 24):
        """Initialize the scheduler.

        Args:
            fetch_callback: Async or sync function to call for fetching.
            interval_hours: How often to run fetches in hours.
        """
        self.scheduler = BackgroundScheduler()
        self.fetch_callback = fetch_callback
        self.interval_hours = interval_hours

    def start(self) -> None:
        """Start the background scheduler."""
        self.scheduler.add_job(
            self.fetch_callback,
            trigger=IntervalTrigger(hours=self.interval_hours),
            id="job_fetch",
            name="Fetch jobs from approved sources",
            replace_existing=True,
        )
        self.scheduler.start()
        logger.info(
            "Fetch scheduler started with %d hour interval", self.interval_hours
        )

    def stop(self) -> None:
        """Stop the background scheduler."""
        self.scheduler.shutdown()
        logger.info("Fetch scheduler stopped")

    def run_once(self):
        """Run a single fetch immediately (for on-demand triggers)."""
        logger.info("Running on-demand fetch")
        return self.fetch_callback()
