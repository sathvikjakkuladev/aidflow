// Every call to the Flask server is in this file, so the pages never use
// fetch() directly. Each function returns a promise, so use it with await.

const API_URL = '/api'

// Sends one request and returns the JSON answer. Throws an Error with the
// server's message if the server says something went wrong.
async function request(path, method = 'GET', body) {
  const options = { method }
  if (body instanceof FormData) {
    options.body = body
  } else if (body) {
    options.headers = { 'Content-Type': 'application/json' }
    options.body = JSON.stringify(body)
  }

  const response = await fetch(API_URL + path, options)
  const data = await response.json()
  // 401 means the login ran out, so go back to the Log In page.
  // (Except on the Log In form itself, where 401 means a wrong password.)
  if (response.status === 401 && path !== '/login') {
    window.location.assign('/login')
  }
  if (!response.ok) {
    throw new Error(data.error)
  }
  return data
}

// Accounts. getMe() gives back null when nobody is logged in.
export function getMe() {
  return request('/me')
}

export function signUp(fields) {
  return request('/signup', 'POST', fields)
}

export function logIn(fields) {
  return request('/login', 'POST', fields)
}

export function logOut() {
  return request('/logout', 'POST')
}

// Requests
export function getRequests(filters) {
  return request('/requests?' + new URLSearchParams(filters))
}

export function getRequest(id) {
  return request('/requests/' + id)
}

export function createRequest(fields) {
  return request('/requests', 'POST', fields)
}

// `changes` can have severity, reason, team_id and stage in it.
export function updateRequest(id, changes) {
  return request('/requests/' + id, 'PATCH', changes)
}

export function uploadPhoto(id, file) {
  const form = new FormData()
  form.append('photo', file)
  return request('/requests/' + id + '/photo', 'POST', form)
}

export function photoUrl(filename) {
  return API_URL + '/photos/' + filename
}

// Teams
export function getTeams() {
  return request('/teams')
}

export function createTeam(fields) {
  return request('/teams', 'POST', fields)
}

export function updateTeam(id, fields) {
  return request('/teams/' + id, 'PUT', fields)
}

export function deleteTeam(id) {
  return request('/teams/' + id, 'DELETE')
}

// Operations screen
export function getStats() {
  return request('/stats')
}
