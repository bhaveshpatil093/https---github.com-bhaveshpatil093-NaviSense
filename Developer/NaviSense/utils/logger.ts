declare const __DEV__: boolean;
export const logger = {
  error: (context: string, error: unknown) => {
    if (__DEV__) {
      console.error(`[${context}]`, error);
    }
  }
};
