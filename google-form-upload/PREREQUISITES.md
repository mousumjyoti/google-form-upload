# Pre-requisites for Google Form MCQ Uploader

To use this application, you need to set up a Google Cloud Project and obtain the necessary credentials to interact with the Google Forms API.

## 1. Google Cloud Project Setup

1.  Go to the [Google Cloud Console](https://console.cloud.google.com/).
2.  Create a new project (e.g., "MCQ Form Uploader").
3.  Select your new project.

## 2. Enable APIs

You need to enable the following APIs for your project:
1.  **Google Forms API**: Search for "Google Forms API" in the library and click **Enable**.
2.  **Google Drive API**: Search for "Google Drive API" and click **Enable** (Required for form management).

## 3. Configure OAuth Consent Screen

1.  Navigate to **APIs & Services > OAuth consent screen**.
2.  Choose **External** (unless you have a Google Workspace organization).
3.  Fill in the required app information (App name, User support email, Developer contact info).
4.  In the **Scopes** section, add the following scopes:
    - `https://www.googleapis.com/auth/forms.body` (To create and update forms)
    - `https://www.googleapis.com/auth/forms.responses.readonly` (Optional: if you want to read responses)
    - `https://www.googleapis.com/auth/drive.file` (To create files in Drive)
5.  Add your own email address as a **Test User** (since the app will be in "Testing" mode).

## 4. Create Credentials

### A. API Key
1.  Navigate to **APIs & Services > Credentials**.
2.  Click **Create Credentials > API Key**.
3.  Copy the API Key for later use.

### B. OAuth 2.0 Client ID
1.  Click **Create Credentials > OAuth client ID**.
2.  Select **Web application** as the application type.
3.  Add **Authorized JavaScript origins**:
    - `http://localhost:5173` (Standard Vite dev port)
4.  Add **Authorized redirect URIs**:
    - `http://localhost:5173`
5.  Click **Create** and copy the **Client ID**.

## 5. JSON Format Requirement

The application expects a JSON file in the following format:

```json
[
  {
    "question": "What is the capital of France?",
    "options": ["Paris", "London", "Berlin", "Madrid"],
    "correctAnswer": "Paris",
    "points": 1
  },
  {
    "question": "Which planet is known as the Red Planet?",
    "options": ["Earth", "Mars", "Jupiter", "Saturn"],
    "correctAnswer": "Mars",
    "points": 1
  }
]
```

## 6. Environment Configuration

Once the app is set up, you will need to provide the `CLIENT_ID` and `API_KEY` in the application interface or an `.env` file.
