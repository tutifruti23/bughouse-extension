import { ChromeStorageKeys } from "./storage.interface";

class SettingsService {
  getFeaturesFlags(
    features: ChromeStorageKeys[],
    callback: (result: {
      [key in ChromeStorageKeys]: any;
    }) => void
  ) {
    chrome.storage.sync.get(features, (items) => {
      callback((items ?? {}) as any);
    });
  }

  setFeaturesFlags(features: { [key in ChromeStorageKeys]?: any }) {
    chrome.storage.sync.set(features);
  }
}

export const settingsService = new SettingsService();
