# AidFlow

GitHub repo: https://github.com/sathvikjakkuladev/aidflow

AidFlow is a website for the people who coordinate volunteers after a disaster,
like a flood. People call in asking for help, and a coordinator has to decide
who is helped first and which volunteer team goes. AidFlow keeps every request
in one list, suggests how urgent each one is, and remembers every decision.

It has a React frontend, a Flask backend, and stores its data in MongoDB.

## The screens

You have to log in first. After that there are four main screens.

| Screen | URL | What you do there | API calls it makes |
| --- | --- | --- | --- |
| Log In / Sign Up | `/login`, `/signup` | Log in, or make a new coordinator account. | `GET /api/me`, `POST /api/login`, `POST /api/signup`, `POST /api/logout` |
| Sorting Queue | `/queue` | See every open request, most urgent first. Filter, search, look at resolved ones, or log a new request. | `GET /api/requests`, `POST /api/requests` |
| Request Review | `/review/<id>` | Set the severity, assign a team, upload a photo, mark it resolved, read its history. | `GET /api/requests/<id>`, `PATCH /api/requests/<id>`, `POST /api/requests/<id>/photo`, `GET /api/teams` |
| Assign Teams | `/teams` | Add, edit and remove volunteer teams, and see how many calls each one has. | `GET`, `POST`, `PUT`, `DELETE /api/teams` |
| Operations | `/operations` | See counts by stage, severity and need, who has waited longest, and the decision log. | `GET /api/stats` |

## How we met the project requirements

| Requirement | Where it is |
| --- | --- |
| Frontend in React | `frontend/` (React 18 with Vite) |
| Chakra UI v2 | `@chakra-ui/react` version 2 in `frontend/package.json`. We use it for the layout, inputs, dropdowns and tables. Our theme changes are in `frontend/src/theme.js`. |
| Backend in Python with Flask | `backend/app.py` and the files in `backend/routes/` |
| API requests with `useEffect` + `useState` + async | `frontend/src/hooks/useApi.js` loads data for every page. `frontend/src/api.js` has every `fetch` call. |
| Working together without conflicts | `CONTRIBUTING.md`: one branch per feature, and each of us owns different files. |
| MongoDB | `backend/db.py` connects with PyMongo. See "Using MongoDB Atlas" below. |
| Site-wide settings with `useContext` + localStorage | `frontend/src/context/SettingsContext.jsx` (dark mode and language) |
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

Then open http://localhost:5173 and log in.

You don't need a MongoDB account to try it. With no connection string the
backend uses an in-memory database and fills it with 14 sample requests, 5
teams and a demo account (username `demo`, password `aidflow-demo`). You can
also click **Sign Up** and make your own. Everything in the in-memory database,
accounts included, resets every time the backend restarts.

### Using MongoDB Atlas

1. Make a free account at https://www.mongodb.com/atlas and create a free cluster.
2. Click **Connect > Drivers** and copy the connection string.
3. In `backend/`, copy `.env.example` to `.env` and paste the string after `MONGO_URI=`.
4. Run `python seed.py` once to add the sample data, then `python app.py`.
5. Use **Sign Up** to make your account. The demo account is not added to a real database.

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
    auth.py         sign up, log in, log out
    requests.py     the queue, one request, changes to it, photos
    teams.py        list, add, edit and remove teams
    stats.py        the numbers for the Operations screen
  tests/            python -m pytest
```

MongoDB has four collections: `users`, `requests`, `teams`, and `log` (one
document for every line of history).

### How logging in works

1. Sign Up sends the form to `POST /api/signup`. The backend saves the user with a *hash* of the password (`hash_password()` in `helpers.py`), never the password itself.
2. The backend puts the user's id in Flask's `session`. That is a cookie signed with `SECRET_KEY`, so the browser can't change it.
3. The browser sends the cookie with every request. `require_login()` in `app.py` runs before every route and answers 401 "Log in first." if there is no user.
4. When the React app opens, `App.jsx` asks `GET /api/me`. If the answer is `null` it only shows the Log In and Sign Up pages.
5. If the login runs out while you are using the app, `api.js` sees the 401 and sends you back to Log In.
6. The history uses the logged-in username, so nobody can type in someone else's name.

### The API

| Method | URL | What it does |
| --- | --- | --- |
| POST | `/api/signup` | Make an account and log in |
| POST | `/api/login` | Log in with `username` and `password` |
| POST | `/api/logout` | Log out |
| GET | `/api/me` | The logged-in user, or `null` |
| GET | `/api/requests` | Open requests, sorted. Optional `?view=unrated`, `unassigned` or `resolved`, `&need=`, `&town=`, `&q=` |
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

Every route below `/api/me` in the table needs you to be logged in. When
something is wrong the API answers with a 400, 401 or 404 and
`{"error": "a message a person can read"}`. The frontend shows that message.

### The rules

- Severity goes from **S1 Critical** to **S4 Low**. The app only *suggests* one. A coordinator always decides.
- If the coordinator picks something different from the suggestion, they have to give a reason.
- A request has to be rated before a team can be assigned, and the team has to be on duty.
- Stages go New -> Assigned -> Help on the way -> Resolved. A resolved request can't be changed, so the app asks "are you sure?" first.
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
  theme.js          our Chakra theme (Arial, orange accents)
  buttons.css       the styles for our buttons
  constants.js      lists shared by several components
  context/
    SettingsContext.jsx   dark mode and language (useContext + localStorage)
  hooks/
    useApi.js       loads data when a page opens, and again every few seconds if asked (useEffect + useState)
    useSave.js      sends a change and keeps track of "saving" and errors
    useForm.js      keeps the values of a form in one object
  components/       pieces used by the pages (see below)
  pages/            Login, SignUp, Queue, Review, Teams, Operations
  translations/     en.js and es.js
  utils/format.js   turns dates and history into text
```

We tried not to write anything twice:

- **`FormBox` + `FormField`** are the centered form layout. `Login`, `SignUp`, `RequestForm`, `TeamForm` and `TriageForm` all use them, so each form is only its own fields.
- **`PasswordInput`** (the password box with a Show button) and **`SwitchFormButton`** are shared by Log In and Sign Up.
- **`RequestTable`** is on both the Queue and Operations pages.
- **`LogTable`** is the history on the Review page and the decision log on Operations.
- **`InfoTable`** is the details list on Review and all three count tables on Operations.
- **`useApi`** means no page writes its own loading and error code. The Queue and Operations pages also use it to reload every 15 seconds, so two coordinators see each other's changes.

### Buttons

Every button is a plain HTML `<button>` tag, not a Chakra component. They are
styled in `buttons.css` with a few classes:

```jsx
<button type="button" className="btn btn-outline" onClick={reload}>
  Refresh
</button>
```

`btn` is the orange button. Add `btn-outline` or `btn-plain` to change how it
looks, `btn-small` or `btn-tiny` to change the size, and `btn-danger` for
removing things. The colors come from Chakra's CSS variables, so the buttons
match the rest of the app and switch with dark mode.

Give a button `type="button"` unless it is the one that submits a form.
Without it, a button inside a form submits the form when clicked.

### Settings

Click **Settings** in the nav bar. You can turn on dark mode and switch between
English and Spanish. It works on the Log In page too. `SettingsContext.jsx` keeps the settings in React context so every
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
cd backend && python -m pytest        # 16 tests of the API, accounts and suggestions
cd frontend && npm run lint           # ESLint
cd frontend && npm run format         # Prettier
```

## What it doesn't do yet

- Every account is a coordinator. There are no roles, no password reset, and the email isn't checked.
- If the backend restarts while you are using the in-memory database, your account is gone and you have to log in again.
- The suggestion only knows English words.
- Photo scoring has not been tested on this computer because we don't have the weights file here.
# aidflow
# aidflow
