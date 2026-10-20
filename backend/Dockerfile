# For more information, please refer to https://aka.ms/vscode-docker-python
FROM python:3.12-slim
# FROM python:3.12

EXPOSE 5080

# Keeps Python from generating .pyc files in the container
ENV PYTHONDONTWRITEBYTECODE=1

# Turns off buffering for easier container logging
ENV PYTHONUNBUFFERED=1


# Install pip requirements
COPY requirements.txt .
# RUN python -m pip install -r requirements.txt

RUN --mount=type=cache,target=/root/.cache/pip \
        pip install --prefer-binary -r requirements.txt

WORKDIR /app
# copy files from the directory backend to the /app directory in the container
COPY . /app
# The above line is commented out to avoid copying the entire backend directory again.
# Instead, we will copy the files in the next line.

# COPY . /app

# Copy the init script and ensure it's executable
COPY init.sh /app/
RUN chmod +x init.sh

# COPY wait-for-it.sh /wait-for-it.sh
# RUN chmod +x /wait-for-it.sh

# Set the entrypoint to the initialization script
ENTRYPOINT ["./init.sh"]

# Creates a non-root user with an explicit UID and adds permission to access the /app folder
# For more info, please refer to https://aka.ms/vscode-docker-python-configure-containers
RUN adduser -u 5678 --disabled-password --gecos "" appuser && chown -R appuser /app
USER appuser

ENV FLASK_APP=run.py

# During debugging, this entry point will be overridden. For more information, please refer to https://aka.ms/vscode-docker-python-debug
CMD ["gunicorn", "--bind", "0.0.0.0:5080", "app:create_app()", "--timeout", "120"]
