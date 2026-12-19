from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """Return consistent JSON error payloads across all DRF endpoints."""
    response = exception_handler(exc, context)
    if response is None:
        return response

    detail = response.data
    if isinstance(detail, dict) and "detail" in detail:
        message = str(detail["detail"])
    elif isinstance(detail, list) and detail:
        message = str(detail[0])
    else:
        message = "Validation failed. Please check the submitted fields."

    response.data = {
        "error": True,
        "status_code": response.status_code,
        "message": message,
        "errors": detail,
    }
    return response
