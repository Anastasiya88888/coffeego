# locustfile.py
from locust import HttpUser, task, between

class CoffeeGoUser(HttpUser):
    wait_time = between(1, 3)

    @task(3)
    def menu(self):
        self.client.get('/api/menu', name='GET /api/menu')

    @task(1)
    def health(self):
        self.client.get('/api/health', name='GET /api/health')