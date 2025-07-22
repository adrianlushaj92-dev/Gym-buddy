// Simple user session management using localStorage
// Each user gets a unique ID that persists in their browser

const USER_ID_KEY = 'gym_buddy_user_id';

export function getUserId(): string {
  // Check if user ID exists in localStorage
  let userId = localStorage.getItem(USER_ID_KEY);
  
  if (!userId) {
    // Generate a new unique user ID
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem(USER_ID_KEY, userId);
  }
  
  return userId;
}

export function clearUserSession(): void {
  localStorage.removeItem(USER_ID_KEY);
}

export function isNewUser(): boolean {
  return !localStorage.getItem(USER_ID_KEY);
}