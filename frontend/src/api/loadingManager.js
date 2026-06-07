const listeners = new Set();
let pendingCount = 0;

const notify = () => {
  const isLoading = pendingCount > 0;
  listeners.forEach((listener) => listener(isLoading, pendingCount));
};

export const loadingManager = {
  start() {
    pendingCount += 1;
    notify();
  },
  end() {
    pendingCount = Math.max(0, pendingCount - 1);
    notify();
  },
  subscribe(listener) {
    listeners.add(listener);
    listener(pendingCount > 0, pendingCount);
    return () => listeners.delete(listener);
  },
};
