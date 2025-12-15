import { defineStore } from 'pinia';

let notificationId = 1;

export const useUiStore = defineStore('ui', {
  state: () => ({
    notifications: [],
  }),
  actions: {
    pushNotification({ type = 'info', message }) {
      const id = notificationId++;
      this.notifications.push({ id, type, message });
      setTimeout(() => {
        this.removeNotification(id);
      }, 4500);
      return id;
    },
    removeNotification(id) {
      this.notifications = this.notifications.filter((toast) => toast.id !== id);
    },
  },
});
