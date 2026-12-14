# Task Mania

Task Mania is a responsive social media and task management dashboard built with React, Vite, and Express.

## Features

- Responsive dashboard for desktop, tablet, and mobile
- Social account cards for Instagram, Facebook, and LinkedIn
- Content planner with create, delete, filter, and status actions
- Post preview and scheduling form
- Analytics and audience dashboards
- Persistent to-do list
- Workspace settings persisted in local storage
- Search dialog with `Ctrl/Cmd + K`
- Profile sign-in with name, email, or mobile number
- Profile photo upload
- Email and SMS OTP verification support

## Technology

- React 18
- Vite 6
- Express 4
- Lucide React
- Nodemailer
- Twilio

## Requirements

- Node.js 18 or newer
- npm
- A browser

## Run Locally

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`.

The frontend runs on port `5173` and the Express API runs on port `4000`.

## Build

```powershell
npm run build
```

The production frontend is created in `social-media-manager/dist`.

## OTP Sign-In Configuration

Copy `.env.example` to `.env` in the project root and add provider credentials:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
SMTP_FROM=Task Mania <your-email@gmail.com>

TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_FROM_NUMBER=+1234567890
```

Use a Gmail app password rather than your normal account password. For Twilio, verify that the destination number is eligible to receive messages on your Twilio account.

Without provider credentials, the app uses demo OTP mode for local testing. The demo code is shown in the verification dialog.

Never commit `.env` or provider secrets. The repository ignore rules exclude environment files.

## Project Structure

```text
social-media-manager/
  src/
    App.jsx
    main.jsx
    styles.css
  server/
    index.js
  public/
```

## Data Storage

Posts and tasks are stored in `social-media-manager/server/data.json`. Sign-in preferences and profile photos are stored in browser local storage for this demo.

The sample metrics and social account data are demonstration data. This project does not publish to social platforms without official platform OAuth and API integration.

## License

This project is provided as a starter application.
