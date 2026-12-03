"""Deduplication logic for job listings.

Merges duplicate jobs based on application URL, following the constitution
principle that duplicate jobs from multiple sources should be merged (Q1:A).
"""

from typing import Optional


def find_duplicate(existing_jobs: list[dict], new_job: dict) -> Optional[dict]:
    """Find if a new job is a duplicate of an existing job.

    A job is considered a duplicate if its application_url matches an
    existing job's application_url.

    Args:
        existing_jobs: List of existing job dicts.
        new_job: The new job dict to check.

    Returns:
        The matching existing job dict, or None if no duplicate found.
    """
    new_url = new_job.get("application_url")
    if not new_url:
        return None

    for job in existing_jobs:
        if job.get("application_url") == new_url:
            return job

    return None


def merge_jobs(surviving: dict, duplicate: dict) -> dict:
    """Merge a duplicate job into a surviving job.

    The surviving job retains its identity. The duplicate's source is
    noted if different. Returns the surviving job with merge metadata.

    Args:
        surviving: The job that will survive (keep its ID).
        duplicate: The duplicate job being merged in.

    Returns:
        The surviving job dict with merge info.
    """
    result = dict(surviving)
    result["merged_from"] = duplicate.get("id")
    result["duplicate_source"] = duplicate.get("source")
    return result
