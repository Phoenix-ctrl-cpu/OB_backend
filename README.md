# cardinal-education

# How to Set Up and Run Project

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment file**
   - Decrypt the `.env.enc` file (see ENV file encryption/decryption section below)
   - Or create a `.env` file with required variables

3. **Run database migrations**
   ```bash
   npm run migration:run
   ```

4. **Run seed data**
   ```bash
   npm run seed
   ```

5. **Start the development server**
   ```bash
   npm run start:dev
   ```

# Features

## Health Check Endpoints
The application provides comprehensive health check endpoints for monitoring:
- **Main Health Check:** `GET /api/cardinal-education-service/v1/health`
- **Liveness Probe:** `GET /api/cardinal-education-service/v1/health/liveness`
- **Readiness Probe:** `GET /api/cardinal-education-service/v1/health/readiness`

See [Health Check Module README](src/modules/health/README.md) for details.

## API Rate Limiting
Global rate limiting is enabled to protect the API:
- **Default:** 100 requests per 60 seconds per IP
- Health check endpoints are exempt from rate limiting
- Returns `429 Too Many Requests` when limit exceeded

See [Rate Limiting Documentation](docs/RATE_LIMITING.md) for configuration details.

# Install Commit Hooks
- Install hooks before committing any file to git. Below are the steps that need to be followed locally for each developer:
  ```bash
    * Checkout the latest code from the develop branch. You will find a hooks folder in the root.

    # Execute the below commands
    `chmod +x hooks/commit-msg`

    `chmod +x hooks/setup-hooks.sh`

    Execute setup-hooks.sh file
    `./setup-hooks.sh`

    After this, we will need to follow the pattern below for commit messages:
    # Example
       Feature : OCE-1234 : Added new functionality.
       Bug : OCE-56789 : Fixed login issue.
       Hotfix : OCE-10001 : Critical patch for API failure.
       Update : OCE-1002 : Added some new fields.
  ``` 

# ENV file encryption/decryption

## Encrypt with a simple password
./seal-env.sh encrypt "password"

## Decrypt with the same password
./seal-env.sh decrypt "password"

---
