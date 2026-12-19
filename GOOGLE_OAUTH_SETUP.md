# Google Sign-In & Sign-Up Setup Guide for Code2Learn

Follow these steps to enable **Continue with Google** locally and in production:

1. **Create / Select a Google Cloud Project**
   - Open [Google Cloud Console](https://console.cloud.google.com/).
   - Click the project dropdown at the top and create a new project (e.g., `Code2Learn`) or select an existing one.

2. **Configure the OAuth Consent Screen**
   - Go to **APIs & Services → OAuth consent screen**.
   - Choose **External** (for any Google account) and click **Create**.
   - Fill in App name (`Code2Learn`), User support email, and Developer contact email.
   - Add scopes: `openid`, `email`, `profile`.
   - Save and continue (add test users if the app is in Testing mode).

3. **Create an OAuth 2.0 Client ID**
   - Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
   - Application type: **Web application**.
   - Name: `Code2Learn Web Client`.
   - **Authorized JavaScript origins**:
     - Local development: `http://localhost:5173` and `http://localhost:4000`
     - Production: your live HTTPS domain (e.g., `https://code2learn.yourdomain.com`)
   - Click **Create** and copy the generated **Client ID** (looks like `1234567890-abcxyz.apps.googleusercontent.com`).
   - Note: No Client Secret is needed on the frontend; only the public Client ID is used for Google Identity Services ID token verification (`google-auth-library`).

4. **Set Environment Variables**
   - In your server environment (or `.env`), set:
     ```env
     GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
     ```
   - Optionally in `client/.env`, set:
     ```env
     VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
     ```
   - (If `VITE_GOOGLE_CLIENT_ID` is omitted, the frontend automatically fetches the public Client ID from `GET /api/auth/google-config`.)

5. **Test Locally**
   - Start the app (`npm run dev`), open `http://localhost:5173/auth`, and click **Continue with Google**.
   - Existing email/password accounts with a matching verified Google email are safely linked without overwriting XP, coins, badges, or progress.
