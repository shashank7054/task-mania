# Task Mania

A customizable full-stack starter project built with React + Vite (frontend) and Node.js + Express (backend).

## Features
- Dashboard overview with sample social metrics
- Social profile cards for Instagram, Facebook and LinkedIn
- Content planner with filters, create and delete actions
- Post composer with platform, caption, date and time
- Analytics page with sample chart and platform breakdown
- Audience page with sample account statistics
- Workspace settings screen
- To-do list with persistent task updates
- Express REST API; posts and tasks are saved in `server/data.json`

## Requirements
- Node.js 18 or newer
- VS Code (recommended)

## Run locally
1. Extract the ZIP and open the project root folder in VS Code.
2. Open Terminal > New Terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:5173` in your browser.

The frontend runs on port 5173 and API runs on port 4000. Keep the terminal running while using the site.

## Build frontend
Run `npm run build`. The production frontend is created in `dist/`.

## Important: demo vs real social publishing
This is a working starter website, but it does **not** publish directly to Instagram, Facebook or LinkedIn. The displayed follower/reach/engagement numbers are sample demo data. Posts you create are saved in this app's own JSON database.

To enable real publishing and live analytics, you must register developer applications with the relevant platforms, implement OAuth login/token storage, and use their official APIs with the permissions your app is approved for. API access and publishing permissions vary by platform and account type. Never put secret API keys in frontend code; store them in backend environment variables.

## Real sign-in verification
Sign-in OTP delivery is available through Gmail/SMTP and Twilio. Configure these environment variables before starting the API:

```powershell
$env:SMTP_HOST="smtp.gmail.com"
$env:SMTP_PORT="587"
$env:SMTP_SECURE="false"
$env:SMTP_USER="your-email@gmail.com"
$env:SMTP_PASS="your-gmail-app-password"
$env:SMTP_FROM="Task Mania <your-email@gmail.com>"

$env:TWILIO_ACCOUNT_SID="your-account-sid"
$env:TWILIO_AUTH_TOKEN="your-auth-token"
$env:TWILIO_FROM_NUMBER="+1234567890"
```

Email and SMS providers can be enabled independently. Restart `npm run dev` after setting credentials. Use a Gmail app password rather than the account password.

For local development without provider credentials, Task Mania runs in demo OTP mode and displays the generated code in the on-screen notice. In production, missing email or SMS configuration returns a configuration error instead of allowing demo sign-in.

## Customise
- UI and pages: `src/App.jsx`
- Styling: `src/styles.css`
- API routes and persistence: `server/index.js`
- App title: `index.html`
- Dependencies and scripts: `package.json`

## Notes
- The app uses a simple JSON file database for easy local learning and editing. For production/multiple users, replace it with PostgreSQL or another managed database and add authentication, validation, rate limiting and secure deployment configuration.
