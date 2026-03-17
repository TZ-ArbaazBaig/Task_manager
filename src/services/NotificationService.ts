import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const NotificationService = {
  initialize: async () => {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }
  },

  requestPermissions: async () => {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  },

  showImmediateNotification: async (taskId: string, title: string) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Task Created',
        body: `Task "${title}" has been added!`,
      },
      trigger: null,
    });
  },

  scheduleNotification: async (taskId: string, title: string, dueDate: Date) => {
    const trigger = dueDate.getTime() - Date.now();
    if (trigger > 0) {
      await Notifications.scheduleNotificationAsync({
        identifier: taskId,
        content: {
          title: 'Task Reminder',
          body: `Reminder for: ${title}`,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: Math.floor(trigger / 1000),
        },
      });
    }
  },

  cancelNotification: async (taskId: string) => {
    await Notifications.cancelScheduledNotificationAsync(taskId);
  }
};
