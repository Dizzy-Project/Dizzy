const USERNAME_KEY = "username";
export const MAX_USERNAME_LENGTH = 20;

export function getUsername() {
  return localStorage.getItem(USERNAME_KEY) || "";
}

export function setUsername(username) {
  localStorage.setItem(USERNAME_KEY, username.trim());
}
