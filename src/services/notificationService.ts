/**
 * Notification Service — Local push notifications for daily reminders
 */

import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import prompts from '@/src/data/prompts.json';

const NOTIFICATION_SETTINGS_KEY = 'notification_settings';

export interface NotificationSettings {
    enabled: boolean;
    hour: number;   // 0-23
    minute: number;  // 0-59
}

const DEFAULT_SETTINGS: NotificationSettings = {
    enabled: false,
    hour: 8,
    minute: 0,
};

// Configure notification handler (call once at app start)
export function configureNotifications() {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
            shouldShowBanner: true,
            shouldShowList: true,
        }),
    });
}

// Request permissions
export async function requestNotificationPermissions(): Promise<boolean> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        return false;
    }

    // Android channel setup
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('daily-reminder', {
            name: 'Daily Reflection Reminder',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#0A6B5C',
        });
    }

    return true;
}

// Get saved settings
export async function getNotificationSettings(): Promise<NotificationSettings> {
    try {
        const stored = await AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY);
        return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
    } catch {
        return DEFAULT_SETTINGS;
    }
}

// Save settings and schedule/cancel notifications accordingly
export async function updateNotificationSettings(settings: NotificationSettings): Promise<void> {
    await AsyncStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings));

    // Cancel all existing scheduled notifications
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (settings.enabled) {
        await scheduleDailyNotification(settings.hour, settings.minute);
    }
}

// Schedule a daily notification at the given time
async function scheduleDailyNotification(hour: number, minute: number): Promise<void> {
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];

    await Notifications.scheduleNotificationAsync({
        content: {
            title: '🕌 Time for Reflection',
            body: randomPrompt.text,
            data: { type: 'daily_reminder' },
            sound: 'default',
        },
        trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour,
            minute,
        },
    });
}

// Toggle notifications on/off (quick toggle)
export async function toggleNotifications(): Promise<boolean> {
    const settings = await getNotificationSettings();
    const newEnabled = !settings.enabled;

    if (newEnabled) {
        const granted = await requestNotificationPermissions();
        if (!granted) return false;
    }

    await updateNotificationSettings({ ...settings, enabled: newEnabled });
    return newEnabled;
}
