# Hungora

Hungora is a dine-in booking platform. This repository holds:

| Folder | What it is |
| --- | --- |
| `backend` | The API (Node.js + Express + MongoDB), port 5000 |
| `landing` | The public website (React + Vite), port 5190 |
| `admin` | The admin panel |
| `owner` | The restaurant owner panel |
| `mobile` | The customer mobile app |
| `nginx` | Production server settings |

See `PROJECT_FLOW.md` for how the pieces fit together.

## How to run the website in PyCharm

You need [Node.js](https://nodejs.org) and [MongoDB](https://www.mongodb.com/try/download/community). MongoDB runs by itself in the background on Windows, so there is nothing to start for it.

Use two Terminal tabs in PyCharm: one for the backend, one for the website. Keep both open while you use the site.

### Step 1: open the project

1. In PyCharm choose **File > Open** and pick the folder `C:\Users\deepi\Downloads\hungora 3d`.
2. Open the Terminal: **View > Tool Windows > Terminal**, or press **Alt+F12**. It starts in the project folder.

### Step 2: quit Docker Desktop

If Docker Desktop is open, right-click its icon near the clock and choose **Quit Docker Desktop**. An older copy of Hungora runs in Docker and uses the same port, so the website would talk to that one and show no restaurants.

### Step 3: start the backend (first tab)

The first time only, copy your settings file from the original project and install the packages:

```powershell
cd backend
copy "..\..\hungora-changed-files\backend\.env" .env
npm.cmd install
```

Then start it. Do this every time, from the `backend` folder:

```powershell
npm.cmd run dev
```

Wait until you see **"API running on port 5000"**. Leave this tab open. Yellow warnings above it are normal.

> No `hungora-changed-files` folder on this computer? Use `copy .env.example .env` instead and fill in your own keys.

### Step 4: start the website (second tab)

Click **+** in the Terminal panel to open a second tab. The first time only:

```powershell
cd landing
npm.cmd install
```

Then start it. Do this every time, from the `landing` folder:

```powershell
npm.cmd run dev
```

Open **http://localhost:5190** in your browser.

### Next time

1. First tab: `cd backend`, then `npm.cmd run dev`
2. Second tab: `cd landing`, then `npm.cmd run dev`
3. Open http://localhost:5190

### Stopping

Click in each tab and press **Ctrl+C**. If it asks *Terminate batch job (Y/N)?*, type `Y` and press Enter.

### If something goes wrong

| What you see | What to do |
| --- | --- |
| `npm.ps1 cannot be loaded because running scripts is disabled` | Type `npm.cmd` instead of `npm`, as in the steps above. |
| `EADDRINUSE` with port 5000 | Something else is using the port. Quit Docker Desktop, or close another Terminal that is running the backend. |
| `Port 5190 is in use, trying another one` | The website is already running in another tab. Use that one, or open the `Local` address shown. |
| The site opens but shows no restaurants | Check that the first tab is still running and that Docker Desktop is closed. |
| `connect ECONNREFUSED` with port 27017 | MongoDB is stopped. Press Start, open **Services**, right-click **MongoDB** and choose **Start**. |
| `out of memory`, `The service was stopped`, or a long crash message | The computer is short of memory, often because drive C: is full. Free a few GB on C:, close Docker Desktop and other big programs, then try again. |
| `Cannot find path` after `cd` | You are already inside that folder, or the tab is in another one. Open a new tab and try again. |
| A still picture instead of 3D | Turn on hardware acceleration in your browser settings, or add `?quality=low` to the address. |

### Try the partner form

1. Open **http://localhost:5190/grow-with-hungora** (or click **Grow With HUNGORA** in the menu).
2. Click **Become a partner**.
3. Fill in the form and submit it.
4. You should see **"Application submitted"**.

The old address http://localhost:5190/partner still works and takes you to the new page.

## Website pages

| Address | Page |
| --- | --- |
| `/` | Home |
| `/how-it-works` | How it works |
| `/grow-with-hungora` | Partner with Hungora, with the restaurant partnership form (`/partner` redirects here) |
| `/platform-features` | Platform features (`/features` redirects here) |
| `/contact` | Contact |
| `/business` | Hungora for Business |
| `/restaurants` | Restaurant search, with city, cuisine, price, rating and sorting |
| `/restaurant?r=<id>` | One restaurant: photos, menu, offers, reviews and hours |
| `/book?r=<id>` | Book a table, choosing it in a 3D view of the room |
| `/bookings` | The signed-in guest's bookings |

## The 3D website

Food leads every page. 3D is used where it adds something: the served table that opens each page, the cuisines, the app, and choosing a table. Everything that has to be read sits on bright pages (`landing/src/components/Sheet.tsx`) with large food photos.

- To change a photo, edit `landing/src/content/photos.ts`. The photos are loaded from Unsplash, as on the original site.
- The 3D dishes are made from food photos too: `landing/src/content/dishes.ts` lists each photo and where the plate sits in it.

The 3D restaurant is drawn by code in `landing/src/three`; there are no model files.

| Folder | What it holds |
| --- | --- |
| `core` | Device detection, materials, surface textures and shapes |
| `models` | Furniture, tableware, food and small objects |
| `components` | The canvas, camera, lighting, lens effects and interactive pieces |
| `environments` | The rooftop terrace, the dining hall and what stands in them |
| `scenes` | One small file per page: which objects that page adds |

- Each page lists its camera positions (`shots`) next to its sections; the camera moves between them as the page scrolls.
- The phone in the scene shows the app's own screens, from `landing/public/3d/app`. They are drawn in `landing/scripts/app-screens.html`: change that page, photograph each screen at 390 x 844, and save it over the matching `.webp`.
- Colours and fonts are set once at the top of `landing/src/index.css`. They come from the logo: navy, gold and red.
- Phones and slower computers get a lighter scene. Devices without 3D, or with data saver on, get a still picture from `landing/public/3d/posters` and the whole page still works.
- Add `?quality=high`, `mid`, `low` or `none` to any address to see each version.
- Lights are never added or removed while a page is open. Doing so rebuilds every material and freezes the page; dim them to 0 instead.
- The booking page does not call `/api/bookings/hold`: the backend has nothing that ends an unfinished hold, so an abandoned one would block the table for good.

## Partner applications API

The partnership form saves to the `partnerapplications` collection in MongoDB.

| Method | Path | Who | What it does |
| --- | --- | --- | --- |
| `POST` | `/api/partner-applications` | Public | Submit an application (max 5 per hour per connection) |
| `GET` | `/api/partner-applications` | Admin | List applications (`?status=new&page=1&limit=20`) |
| `PATCH` | `/api/partner-applications/:id` | Admin | Change status: `new`, `contacted`, `onboarded` or `rejected` |
