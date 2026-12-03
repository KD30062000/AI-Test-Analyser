# AI Test Analyser

AI-assisted diagnosis for frontend test failures. Playwright tests a small React blog in Docker. When a test fails, Gemini receives the assertion, the failure screenshot when available, and the source code from the same checkout. Its diagnosis appears directly on the failed test's Allure page.

[View live Allure report](https://kd30062000.github.io/AI-Test-Analyser/)

## Controlled regression demo

The demo disables the **Read more** click handler. Playwright reports that the post stayed collapsed, and Gemini identifies the disabled handler in `src/main.jsx`.

![Failed Playwright test with Gemini's diagnosis and source location in Allure](docs/evidence/failed-test-gemini-diagnosis.png)

The same suite passes both tests in normal mode. Passing runs make zero Gemini calls.

![Allure overview showing two passing Playwright tests](docs/evidence/Passed-Test.png)

## How it works

```mermaid
flowchart LR
    Trigger["Manual run or scheduler"] --> Tests["Playwright tests the React app in Docker"]
    Tests -->|All tests pass| Allure["Generate Allure report"]
    Tests -->|Test fails| Evidence["Collect assertion, screenshot, and source"]
    Evidence --> Gemini["Gemini diagnosis"]
    Gemini -->|Diagnosis available| Allure
    Gemini -->|Unavailable| Allure
    Allure --> Nginx["Nginx serves the latest complete report"]
```

The normal suite checks that all three posts render and that a post expands and collapses. On the failed path, the runner attaches the diagnosis alongside Playwright's original evidence. A Gemini HTTP 503 was observed during testing, and the runner still generated the Allure report.

## Run locally

Start Docker Desktop. To enable AI diagnosis, copy the example environment file and set `GEMINI_API_KEY` in your local `.env`. The optional `GEMINI_MODEL` overrides `gemini-3.5-flash-lite`.

```sh
cp -n .env.example .env
docker compose run --build --rm -e VITE_DEMO_REGRESSION=0 triage
docker compose up -d allure
```

Open [the local Allure report](http://localhost:8081/). Run the controlled regression with:

```sh
docker compose run --rm -e VITE_DEMO_REGRESSION=1 triage
```

The demo returns a failing exit status and still publishes the report. In Allure, open **Suites → blog.spec.js → expands and collapses a post → AI Diagnosis**.

## Schedule and publish

- **Local Docker.** Run `docker compose up -d scheduler allure` to test every 15 minutes while Docker is running. A shared lock prevents overlapping runs. Nginx serves the current report while the next one builds. After publication, the runner removes the previous report and temporary test files.
- **GitHub Actions.** The included workflow runs daily or manually and can deploy Allure to GitHub Pages. Set **Settings → Pages → Source** to **GitHub Actions**. Add `GEMINI_API_KEY` as a repository secret if you want cloud diagnoses, then run **Daily blog E2E**. The screenshots above are from verified local runs.
