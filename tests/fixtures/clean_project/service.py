"""Clean project Python service sample."""
import logging

logger = logging.getLogger(__name__)

def process_data(data: dict) -> bool:
    try:
        if not data:
            raise ValueError("Empty data payload")
        return True
    except ValueError as e:
        logger.error("Processing error: %s", e)
        return False
