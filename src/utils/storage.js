export const setCache = (key, data, ttlMinutes = 15) => {
  const now = new Date();
  const item = {
    data: data,
    expiry: now.getTime() + ttlMinutes * 60 * 1000,
  };
  localStorage.setItem(key, JSON.stringify(item));
};

export const getCache = (key) => {
  const itemStr = localStorage.getItem(key);
  if (!itemStr) {
    return null;
  }
  const item = JSON.parse(itemStr);
  const now = new Date();
  if (now.getTime() > item.expiry) {
    localStorage.removeItem(key);
    return null;
  }
  return item.data;
};

export const setLocalData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const getLocalData = (key, defaultValue = null) => {
  const itemStr = localStorage.getItem(key);
  if (!itemStr) return defaultValue;
  try {
    return JSON.parse(itemStr);
  } catch (e) {
    return defaultValue;
  }
};
