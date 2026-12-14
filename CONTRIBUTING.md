# How we work together

There are two of us working in the same repo. These are the rules we follow so
we don't overwrite each other's work or get merge conflicts.

## 1. Never work on `main`

`main` always has to run. Every change goes on its own branch:

```bash
git checkout main
git pull
git checkout -b teams-add-form       # name it after the screen and what you're doing
```

When it works, push the branch and open a pull request on GitHub. The other
person reads it, tries it, and merges it. Don't merge your own.

## 2. Each of us owns different files

Most conflicts happen when two people edit the same file. So we split the app
by screen, and each screen has its own files in the frontend and the backend:

| Screen | Owner | Frontend files | Backend files |
| --- | --- | --- | --- |
| Log In / Sign Up | Partner B | `pages/Login.jsx`, `pages/SignUp.jsx`, `PasswordInput`, `SwitchFormButton` | `routes/auth.py` |
| Sorting Queue | Partner A | `pages/Queue.jsx`, `QueueFilters`, `RequestTable`, `RequestForm` | `routes/requests.py` (list and create) |
| Request Review | Partner A | `pages/Review.jsx`, `TriageForm`, `PhotoUpload`, `LogTable` | `routes/requests.py` (update and photo), `triage.py`, `damage_model.py` |
| Assign Teams | Partner B | `pages/Teams.jsx`, `TeamTable`, `TeamForm` | `routes/teams.py` |
| Operations | Partner B | `pages/Operations.jsx`, `InfoTable` | `routes/stats.py` |

This is why the backend has one file per group of routes (Flask blueprints)
instead of one giant `app.py`.

If you need to change a file the other person owns, tell them first.

## 3. Be careful with the shared files

Some files are used by everyone, so both of us edit them:

- `translations/en.js` and `translations/es.js`: add your new lines inside the section for your screen, not at the bottom. Two people adding to the bottom is a guaranteed conflict.
- `api.js`: same idea, add to the section for your screen.
- `theme.js`, `buttons.css`, `App.jsx`, `helpers.py`, `db.py`: keep changes small and make them their own pull request so they get merged fast.
- `package.json` and `requirements.txt`: say in the pull request if you added a library, so the other person knows to install it.

## 4. Keep branches short

Pull `main` into your branch before you start working each day:

```bash
git checkout main
git pull
git checkout your-branch
git merge main
```

A branch that lives for a day or two almost never conflicts. A branch that
lives for two weeks always does.

## 5. Before you open a pull request

```bash
cd backend && python -m pytest
cd frontend && npm run lint && npm run format
```

Prettier formats everyone's code the same way, so a pull request only shows the
lines you really changed.

## 6. Never commit these

They are all in `.gitignore` already:

- `.env` (it has the database password)
- `node_modules/` and `.venv/`
- `backend/uploads/`
- `*.pth` (the model weights are too big for GitHub)
