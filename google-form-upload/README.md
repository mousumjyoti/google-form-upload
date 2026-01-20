# FormFlow MCQ - JSON to Google Forms

A premium web application that allows you to upload MCQ collections in JSON format and automatically create a Google Form Quiz.

## Features
- 🚀 **One-Click Upload**: Transform JSON data into a fully functional Google Form.
- 🎨 **Premium UI**: Modern glassmorphism design with smooth animations.
- 📝 **Live Review**: Edit, delete, and confirm questions before final creation.
- 🔐 **Secure**: Uses Google OAuth 2.0 for safe access to your Drive and Forms.
- ⚙️ **Quiz Mode**: Automatically enables "Quiz" settings in Google Forms with point values and correct answers.

## Getting Started

1.  **Read the Pre-requisites**: Check `PREREQUISITES.md` for instructions on setting up your Google Cloud Project.
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Run Development Server**:
    ```bash
    npm run dev
    ```
4.  **Enter Credentials**: Provide your `Client ID` on the first screen.
5.  **Upload JSON**: Use `sample_mcqs.json` for testing.

## JSON Format

```json
[
  {
    "question": "Your Question Here",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option A",
    "points": 1
  }
]
```

## Built With
- React 19
- Vite
- Framer Motion (Animations)
- Lucide React (Icons)
- Google Forms API
- Google Identity Services
