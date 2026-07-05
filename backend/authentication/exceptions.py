from rest_framework.views import exception_handler as drf_exception_handler


def custom_exception_handler(exc, context):
    response = drf_exception_handler(exc, context)
    if response is None:
        return response

    detail = response.data
    if isinstance(detail, dict) and "detail" in detail:
        message = detail["detail"]
        errors = None
    else:
        message = "Request failed."
        errors = detail

    payload = {"message": message}
    if errors is not None:
        payload["errors"] = errors

    response.data = payload
    return response
