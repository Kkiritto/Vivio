import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  getCurrentUser,
  login as loginRequest,
  register as registerRequest,
} from '../api/auth.js';

import {
  clearAuthToken,
  getAuthToken,
  saveAuthToken,
} from '../api/http.js';

const AuthContext = createContext(null);

const LOCAL_ACCOUNT_KEY = 'vivio-local-account-v1';

function randomHex(byteCount = 24) {
  const bytes = new Uint8Array(byteCount);

  if (
    typeof window !== 'undefined' &&
    window.crypto &&
    typeof window.crypto.getRandomValues === 'function'
  ) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  );
}

function createLocalAccount() {
  return {
    email: `vivio-local-${randomHex(12)}@example.com`,
    password: `Vivio-${randomHex(24)}!`,
  };
}

function getOrCreateLocalAccount() {
  try {
    const saved = window.localStorage.getItem(LOCAL_ACCOUNT_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (
        typeof parsed?.email === 'string' &&
        typeof parsed?.password === 'string'
      ) {
        return parsed;
      }
    }

    const account = createLocalAccount();

    window.localStorage.setItem(
      LOCAL_ACCOUNT_KEY,
      JSON.stringify(account),
    );

    return account;
  } catch {
    return createLocalAccount();
  }
}

function getUserFromResponse(response) {
  const user = response?.user ?? response?.profile ?? response;

  if (!user || typeof user !== 'object') {
    return null;
  }

  return {
    id: user.id ?? null,
    email: user.email ?? user.login ?? '',
    ...user,
  };
}

function getTokenFromResponse(response) {
  return response?.token ?? response?.accessToken ?? null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getAuthToken());
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [attempt, setAttempt] = useState(0);

  const finishLogin = useCallback((response) => {
    const nextToken = getTokenFromResponse(response);

    if (!nextToken) {
      throw new Error('Сервер не вернул токен авторизации.');
    }

    saveAuthToken(nextToken);
    setToken(nextToken);
    setUser(getUserFromResponse(response));
    setAuthError('');

    return response;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function startLocalSession() {
      setIsLoading(true);
      setAuthError('');

      try {
        const existingToken = getAuthToken();

        if (existingToken) {
          try {
            const currentUser = await getCurrentUser();

            if (cancelled) {
              return;
            }

            setToken(existingToken);
            setUser(getUserFromResponse(currentUser));
            return;
          } catch (error) {
            if (error?.status !== 401 && error?.status !== 403) {
              throw error;
            }

            clearAuthToken();

            if (cancelled) {
              return;
            }

            setToken(null);
            setUser(null);
          }
        }

        const localAccount = getOrCreateLocalAccount();
        let response;

        try {
          response = await registerRequest(localAccount);
        } catch (registrationError) {
          // Если аккаунт уже создан, или регистрация сообщает о дубликате,
          // пробуем войти в этот же локальный аккаунт.
          if (registrationError?.status === 0) {
            throw registrationError;
          }

          response = await loginRequest(localAccount);
        }

        if (cancelled) {
          return;
        }

        finishLogin(response);
      } catch (error) {
        if (!cancelled) {
          setAuthError(
            error?.message ||
              'Не удалось подключиться к серверу. Проверьте, что backend запущен.',
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    startLocalSession();

    return () => {
      cancelled = true;
    };
  }, [attempt, finishLogin]);

  const login = useCallback(
    async (credentials) => {
      const response = await loginRequest(credentials);
      return finishLogin(response);
    },
    [finishLogin],
  );

  const register = useCallback(
    async (credentials) => {
      const response = await registerRequest(credentials);
      return finishLogin(response);
    },
    [finishLogin],
  );

  const retryLocalSession = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  // Видимой кнопки выхода в локальном режиме не будет.
  // Оставляем функцию для совместимости с существующими компонентами.
  const logout = useCallback(() => {}, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      authError,
      login,
      register,
      logout,
      retryLocalSession,
    }),
    [
      user,
      token,
      isLoading,
      authError,
      login,
      register,
      logout,
      retryLocalSession,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }

  return context;
}