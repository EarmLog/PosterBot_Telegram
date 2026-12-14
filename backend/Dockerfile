FROM python:3.13-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONPATH=/app/src

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

# Un solo worker para que el scheduler no se duplique. Hilos para concurrencia.
CMD ["gunicorn", "--chdir", "src", "-w", "1", "--threads", "8", "-b", "0.0.0.0:5000", "--timeout", "120", "app:app"]
