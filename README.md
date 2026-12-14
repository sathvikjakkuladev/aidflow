# AidFlow

GitHub repo: _add the link here_

AidFlow is a website for the people who coordinate volunteers after a disaster,
like a flood. People call in asking for help, and a coordinator has to decide
who is helped first and which volunteer team goes. AidFlow keeps every request
in one list, suggests how urgent each one is, and remembers every decision.

It has a React frontend, a Flask backend, and stores its data in MongoDB.

## The four screens

| Screen | URL | What you do there | API calls it makes |
| --- | --- | --- | --- |
| Sorting Queue | `/queue` | See every open request, most urgent first. Filter, search, or log a new request. | `GET /api/requests`, `POST /api/requests` |
| Request Review | `/review/<id>` | Set the severity, assign a team, upload a photo, mark it resolved, read its history. | `GET /api/requests/<id>`, `PATCH /api/requests/<id>`, `POST /api/requests/<id>/photo`, `GET /api/teams` |
| Assign Teams | `/teams` | Add, edit and remove volunteer teams, and see how many calls each one has. | `GET`, `POST`, `PUT`, `DELETE /api/teams` |
| Operations | `/operations` | See counts by stage, severity and need, who has waited longest, and the decision log. | `GET /api/stats` |

## How we met the project requirements

| Requirement | Where it is |
| --- | --- |
| Frontend in React | `frontend/` (React 18 with Vite) |
| Chakra UI v2 | `@chakra-ui/react` version 2 in `frontend/package.json`. Our theme changes are in `frontend/src/theme.js`. |
| Backend in Python with Flask | `backend/app.py` and the files in `backend/routes/` |
| API requests with `useEffect` + `useState` + async | `frontend/src/hooks/useApi.js` loads data for every page. `frontend/src/api.js` has every `fetch` call. |
| Working together without conflicts | `CONTRIBUTING.md`: one branch per feature, and each of us owns different files. |
| MongoDB | `backend/db.py` connects with PyMongo. See "Using MongoDB Atlas" below. |
| Site-wide settings with `useContext` + localStorage | `frontend/src/context/SettingsContext.jsx` (dark mode, language, your name) |
| Splitting into components, Don't Repeat Yourself | `frontend/src/components/`. See "How the frontend is organized" below. |

## How to run it

You need Python 3.9 or newer and Node 20 or newer. Use two terminals.

**Terminal 1, the backend:**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # on Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

It runs on http://localhost:5001. (Not 5000, because macOS uses that port for AirPlay.)

**Terminal 2, the frontend:**

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173.

You don't need a MongoDB account to try it. With no connection string the
backend uses an in-memory database and fills it with 14 sample requests and 5
teams. That data resets every time the backend restarts.

### Using MongoDB Atlas

1. Make a free account at https://www.mongodb.com/atlas and create a free cluster.
2. Click **Connect > Drivers** and copy the connection string.
3. In `backend/`, copy `.env.example` to `.env` and paste the string after `MONGO_URI=`.
4. Run `python seed.py` once to add the sample data, then `python app.py`.

`.env` is in `.gitignore`, so the password never goes on GitHub.

## How it fits together

```
Browser (React)                Flask                      MongoDB
---------------                -----                      -------
pages/Queue.jsx
  useApi(getRequests)
    api.js  fetch('/api/requests')  -->  routes/requests.py
                                           db.requests.find()  -->  requests
                               <--  JSON  <--
  setData(...)  ->  the table shows up
```

The frontend only ever asks for `/api/...`. While developing, Vite passes those
requests to Flask (see `frontend/vite.config.js`), so the browser thinks it's
all one website and we don't need CORS.

## How the backend is organized

```
backend/
  app.py            starts Flask and registers the three route files
  config.py         settings read from .env
  db.py             the MongoDB connection, find_by_id() and count_by()
  helpers.py        things every route file uses: error(), add_log(), ..._to_json()
  triage.py         suggests a severity from the words in a request
  damage_model.py   loads the CNN and labels the damage in a photo
  seed.py           the sample data
  routes/
    requests.py     the queue, one request, changes to it, photos
    teams.py        list, add, edit and remove teams
    stats.py        the numbers for the Operations screen
  tests/            python -m pytest
```

MongoDB has three collections: `requests`, `teams`, and `log` (one document for
every line of history).

### The API

| Method | URL | What it does |
| --- | --- | --- |
| GET | `/api/requests` | Open requests, sorted. Optional `?view=unrated` or `unassigned`, `&need=`, `&town=`, `&q=` |
| POST | `/api/requests` | Log a new request |
| GET | `/api/requests/<id>` | One request with its history |
| PATCH | `/api/requests/<id>` | Change `severity` (+ `reason`), `team_id` and/or `stage` |
| POST | `/api/requests/<id>/photo` | Upload a JPEG or PNG |
| GET | `/api/photos/<filename>` | The uploaded photo |
| GET | `/api/teams` | Every team with its number of open calls |
| POST | `/api/teams` | Add a team |
| PUT | `/api/teams/<id>` | Edit a team |
| DELETE | `/api/teams/<id>` | Remove a team |
| GET | `/api/stats` | Counts, longest waiting, decision log |
| GET | `/api/info` | Event name, and whether sample data and the CNN are in use |

When something is wrong the API answers with a 400 or 404 and
`{"error": "a message a person can read"}`. The frontend shows that message.

### The rules

- Severity goes from **S1 Critical** to **S4 Low**. The app only *suggests* one. A coordinator always decides.
- If the coordinator picks something different from the suggestion, they have to give a reason.
- A request has to be rated before a team can be assigned, and the team has to be on duty.
- Stages go New -> Assigned -> Help on the way -> Resolved. A resolved request can't be changed.
- A team with open calls can't be removed or taken off duty.

### How the suggestion works

`triage.py` looks at what the person wrote:

1. Each type of need has a starting level (medical and water rescue start at S2, shelter and food at S3, debris at S4).
2. Words that mean someone could die soon ("trapped", "chest pain", "water is rising") make it S1.
3. Words about vulnerable people ("elderly", "baby", "wheelchair"), or 5 or more people, move it up one step, but never past S2.
4. If there is a photo that the CNN scored, the more urgent of the two wins.

## How the frontend is organized

```
frontend/src/
  main.jsx          wraps the app in ChakraProvider, SettingsProvider and the router
  App.jsx           the nav bar and which page goes with which URL
  api.js            every call to the backend
  theme.js          our Chakra theme (Arial, dark teal buttons)
  constants.js      lists shared by several components
  context/
    SettingsContext.jsx   dark mode, language and name (useContext + localStorage)
  hooks/
    useApi.js       loads data when a page opens (useEffect + useState)
    useSave.js      sends a change and keeps track of "saving" and errors
    useForm.js      keeps the values of a form in one object
  components/       pieces used by the pages (see below)
  pages/            Queue, Review, Teams, Operations
  translations/     en.js and es.js
  utils/format.js   turns dates and history into text
```

We tried not to write anything twice:

- **`FormBox` + `FormField`** are the centered form layout. `RequestForm`, `TeamForm` and `TriageForm` all use them, so each form is only its own fields.
- **`RequestTable`** is on both the Queue and Operations pages.
- **`LogTable`** is the history on the Review page and the decision log on Operations.
- **`InfoTable`** is the details list on Review and all three count tables on Operations.
- **`useApi`** means no page writes its own loading and error code.

### Settings

Click **Settings** in the nav bar. You can turn on dark mode, switch between
English and Spanish, and type your name (it's saved in the history next to what
you do). `SettingsContext.jsx` keeps the settings in React context so every
component can read them with `useSettings()`, and saves them in localStorage
under the key `aidflow-settings` so they are still there after a reload.

To add text to the app, add it to **both** `translations/en.js` and
`translations/es.js`, then use `t('your.key')`.

## The damage model (CNN)

`ml/AidFlowCNN.ipynb` trains a ResNet-50 on the MEDIC disaster photo dataset to
label a photo as `little_or_none`, `mild` or `severe` damage. It reached about
79% validation accuracy after three epochs.

The trained weights are about 90 MB, which is too big for GitHub, so they are
not in the repo. Without them the app still works. Photos are saved and shown,
they just aren't scored. To turn scoring on:

1. Run the notebook. It saves `resnet50_medic.pth`.
2. Put that file in the `ml/` folder.
3. `pip install torch torchvision pillow` and restart the backend.

## Tests and code style

```bash
cd backend && python -m pytest        # 12 tests of the API and the suggestions
cd frontend && npm run lint           # ESLint
cd frontend && npm run format         # Prettier
```

## What it doesn't do yet

- There is no login. Anyone who opens the site is a coordinator, and the name in Settings is trusted.
- The pages don't update by themselves. Use the Refresh button.
- The suggestion only knows English words.
- Photo scoring has not been tested on this computer because we don't have the weights file here.
