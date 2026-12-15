from locust import HttpUser, task, between

class HealthOnly(HttpUser):
    wait_time = between(0.5, 1)

    @task
    def health(self):
        self.client.get('/api/health', name='GET /api/health')