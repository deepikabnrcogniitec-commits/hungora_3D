# Hungora

Hungora is a dine-in booking platform. This repository holds:

| Folder | What it is |
| --- | --- |
| `backend` | The API (Node.js + Express + MongoDB), port 5000 |
| `landing` | The public website (React + Vite), port 5180 |
| `admin` | The admin panel |
| `owner` | The restaurant owner panel |
| `mobile` | The customer mobile app |
| `nginx` | Production server settings |

See `PROJECT_FLOW.md` for how the pieces fit together.

## How to run the website locally (Windows)

You need [Node.js](https://nodejs.org) and [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed.

Open **Docker Desktop** first, then open **3 PowerShell windows** and run one part in each. Leave all three windows open while you use the site.

> **Using PyCharm or VS Code?** You can use its built-in Terminal instead of separate PowerShell windows. Click the **+** in the Terminal panel to open three terminal tabs, one for each part below.

### Window 1: the database

The first time only:

```powershell
docker run -d --name hungora-mongo -p 27017:27017 mongo:7
```

Every time after that:

```powershell
docker start hungora-mongo
```

> **"Cannot connect to the Docker daemon" or "failed to connect to the docker API"?** Docker Desktop isn't running. Open it, wait until it says *Engine running*, then run the command again.
>
> **"Port 27017 is already in use"?** MongoDB is already installed and running on this computer. Skip this window; the backend will use that one.

### Window 2: the backend

```powershell
PS C:\Users\deepi\Downloads\hungora-changed-files\backend> 
copy .env.example .env
npm install
npm run dev
```

You only need `copy .env.example .env` and `npm install` the first time. After that, just `cd` into the folder and run `npm run dev`.

The backend is ready when you see **"API running on port 5000"**.

### Window 3: the website

```powershell
PS C:\Users\deepi\Downloads\hungora-changed-files\landing> 
npm install
npm run dev
```

You only need `npm install` the first time.

Then open **http://localhost:5180** in your browser.

### Try the partner form

1. Open **http://localhost:5180/grow-with-hungora** (or click **Grow With HUNGORA** in the menu).
2. Click **Become a partner**.
3. Fill in the form and submit it.
4. You should see **"Application submitted"**.

The old address http://localhost:5180/partner still works and takes you to the new page.

### Stopping

Press **Ctrl+C** in windows 2 and 3. The database keeps running in Docker; stop it with `docker stop hungora-mongo` or by quitting Docker Desktop.

## Website pages

| Address | Page |
| --- | --- |
| `/` | Home |
| `/how-it-works` | How it works |
| `/grow-with-hungora` | Partner with Hungora, with the restaurant partnership form (`/partner` redirects here) |
| `/platform-features` | Platform features (`/features` redirects here) |
| `/contact` | Contact |
| `/business` | Hungora for Business |

## Partner applications API

The partnership form saves to the `partnerapplications` collection in MongoDB.

| Method | Path | Who | What it does |
| --- | --- | --- | --- |
| `POST` | `/api/partner-applications` | Public | Submit an application (max 5 per hour per connection) |
| `GET` | `/api/partner-applications` | Admin | List applications (`?status=new&page=1&limit=20`) |
| `PATCH` | `/api/partner-applications/:id` | Admin | Change status: `new`, `contacted`, `onboarded` or `rejected` |
