# Velion DKN (Django + React)

This repo uses **Django + DRF for API only** (no server-rendered pages) and a **React (Vite) SPA** for the entire frontend.

## Backend (Django)

### Run
```bash
cd velion_dkn
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 8000
```

### CSRF + Origin (fixes “Origin checking failed”)
This project uses **cookie-based sessions** (DRF SessionAuthentication), so **CSRF must be enabled**.

Configured in `velion_dkn/settings.py`:
- `CSRF_TRUSTED_ORIGINS` includes the React dev origin(s) (default: `http://localhost:5173`).
- `CORS_ALLOWED_ORIGINS` + `CORS_ALLOW_CREDENTIALS=True` allow cross-origin cookies if you call the API directly.

You can override the allowed React origins via env:
```bash
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### API
- `GET /api/csrf/` → sets CSRF cookie (needed for SPA POST/PUT/DELETE)
- `GET /api/me/` → current session user
- `POST /api/auth/login/` → login (username, password)
- `POST /api/auth/register/` → register (username, email?, password1, password2)
- `POST /api/auth/logout/` → logout

Existing CRUD endpoints:
- `.../artifacts/`
- `.../projects/`
- `.../collaborations/`

Uploads are served at `MEDIA_URL=/media/` in `DEBUG` mode.

## Frontend (React)

### Run (development)
```bash
cd velion_dkn/frontend
npm install
npm run dev
```

The Vite dev server proxies `/api`, `/media`, and `/admin` to `http://localhost:8000`, so cookie-based auth works without CORS.

### If you do NOT use the Vite proxy
Set a direct API base URL:
```bash
cd velion_dkn/frontend
echo "VITE_API_BASE=http://localhost:8000" > .env
npm run dev
```
And keep `FRONTEND_ORIGINS` in Django to include the React origin.

### Pages
- `/login`
- `/register`
- `/dashboard` (artifacts list + download + delete)
- `/upload` (artifact upload)
- `/recommendations` (first 3 artifacts)
- `/projects` (list + create)
- `/collaborations` (list + create + delete)
