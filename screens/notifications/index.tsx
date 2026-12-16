
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import SafeAreaView from '@/components/SafeAreaView';

interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  type: 'success' | 'info' | 'warning';
  read: boolean;
}

const initialNotifications: Notification[] = [
  {
    id: '1',
    title: 'Welcome to Ahead Portal',
    message: 'Your account has been successfully set up.',
    date: 'Today',
    type: 'success',
    read: false,
  },
  {
    id: '2',
    title: 'Security Reminder',
    message: 'Keep your login credentials secure and never share your password.',
    date: 'Yesterday',
    type: 'warning',
    read: false,
  },
  {
    id: '3',
    title: 'Reports Available',
    message: 'Your reporting dashboard is available for use.',
    date: '2 days ago',
    type: 'info',
    read: true,
  },
];

const notificationIcons = {
  success: 'checkmark-circle-outline',
  info: 'information-circle-outline',
  warning: 'alert-circle-outline',
} as const;

const NotificationsScreen = () => {
  const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const markAsRead = (id: string) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const handleNotificationPress = (notification: Notification) => {
    markAsRead(notification.id);

    Alert.alert(
      notification.title,
      notification.message
    );
  };

  const renderNotification = ({
    item,
  }: {
    item: Notification;
  }) => (
    <Pressable
      onPress={() => handleNotificationPress(item)}
      className={`mb-3 flex-row items-start rounded-xl p-4 ${
        item.read ? 'bg-muted' : 'bg-primary/10'
      }`}
    >
      <Ionicons
        name={notificationIcons[item.type]}
        size={26}
        color={
          item.type === 'success'
            ? '#16a34a'
            : item.type === 'warning'
              ? '#d97706'
              : '#3b82f6'
        }
      />

      <View className="ml-3 flex-1">
        <View className="flex-row items-center justify-between">
          <Text className="flex-1 font-semibold text-foreground">
            {item.title}
          </Text>

          {!item.read && (
            <View className="ml-2 h-2 w-2 rounded-full bg-primary" />
          )}
        </View>

        <Text className="mt-1 text-sm leading-5 text-muted-foreground">
          {item.message}
        </Text>

        <Text className="mt-2 text-xs text-muted-foreground">
          {item.date}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
          <ScrollView className="flex-1">
            <View className="px-5 mt-7">

        {/* Header */}
        <View className="mb-6 flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-foreground">
              Notifications
            </Text>

            <Text className="mt-1 text-sm text-muted-foreground">
              {unreadCount} unread notifications
            </Text>
          </View>

          {unreadCount > 0 && (
            <Pressable onPress={markAllAsRead}>
              <Text className="text-sm font-semibold text-primary">
                Mark all as read
              </Text>
            </Pressable>
          )}
        </View>

        {/* Notification List */}
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderNotification}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <Ionicons
                name="notifications-off-outline"
                size={55}
                color="#94a3b8"
              />

              <Text className="mt-4 text-lg font-semibold text-foreground">
                No notifications
              </Text>

              <Text className="mt-2 text-center text-sm text-muted-foreground">
                You're all caught up. New notifications will appear here.
              </Text>
            </View>
          }
        />

      </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default NotificationsScreen;
