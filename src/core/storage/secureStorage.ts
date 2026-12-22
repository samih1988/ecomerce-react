import AsyncStorage from '@react-native-async-storage/async-storage';

export interface StoredUser {
  name: string;
  email: string;
  role?: string;
}

const TOKEN_KEY = 'route_ecommerce_auth_token';
const USER_KEY = 'route_ecommerce_auth_user';

export const SecureStorage = {
  async saveSession(token: string, user: StoredUser): Promise<void> {
    await Promise.all([
      AsyncStorage.setItem(TOKEN_KEY, token),
      AsyncStorage.setItem(USER_KEY, JSON.stringify(user)),
    ]);
  },

  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  async getUser(): Promise<StoredUser | null> {
    try {
      const raw = await AsyncStorage.getItem(USER_KEY);
      if (!raw) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === 'object' &&
        'name' in parsed &&
        'email' in parsed &&
        typeof (parsed as StoredUser).name === 'string' &&
        typeof (parsed as StoredUser).email === 'string'
      ) {
        return parsed as StoredUser;
      }
      return null;
    } catch {
      return null;
    }
  },

  async clearSession(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.removeItem(TOKEN_KEY),
        AsyncStorage.removeItem(USER_KEY),
      ]);
    } catch {
      return;
    }
  },
} as const;
