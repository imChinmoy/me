import uvicorn


def main() -> None:
    uvicorn.run("askmybot.api:app", host="127.0.0.1", port=8000, reload=True)


__all__ = ["main"]
