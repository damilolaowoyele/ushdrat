
## Development

To work on the project, you need to set up a virtual environment as a development environment.

### Clone and install dependencies

```bash
cd <github-directory>
git clone https://github.com/.git
cd app
```

### Create a virtual environment & activate it

```bash
python3 -m venv .venv
source ./.venv/bin/activate
```

### Install dependencies
```bash
pip install --upgrade pip
pip install -r requirements.txt
```





## Run the application on a docker container 
To run the application on a docker container, navigate to the root folder of the project and run the following command

```bash
docker compose up --build
```

This builds and runs the application, the frontend runs on port 3000 while the backend run on 5080. Once the application is running, you can navigate to the appropriate port

### Explore the frontend
Once your docker is running, you can access the frontend of the application at http://localhost:3000

Initial login details

Username: admin@repository.com
Password: securepassword