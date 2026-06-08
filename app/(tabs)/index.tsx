import { useEffect, useRef, useState } from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";

import { useDispatch, useSelector } from "react-redux";
import {
  incrementSuccess,
  incrementFailed,
} from "../../store/notificationSlice";

import { RootState } from "../../store/store";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function sendPushNotification(expoPushToken: string) {
  const message = {
    to: expoPushToken,
    sound: "default",
    title: "Week 13 Notification",
    body: "Push Notification berhasil 🎉",
    data: { test: "IF670" },
  };

  await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Accept-encoding": "gzip, deflate",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(message),
  });
}

async function registerForPushNotificationsAsync() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();

    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    alert("Permission not granted");
    return;
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;

  const token = await Notifications.getExpoPushTokenAsync({
    projectId,
  });

  return token.data;
}

export default function HomeScreen() {
  const dispatch = useDispatch();

  const { success, failed } = useSelector(
    (state: RootState) => state.notification,
  );

  const [expoPushToken, setExpoPushToken] = useState("");
  const [notification, setNotification] = useState<any>();

  const notificationListener = useRef<any>(null);
  const responseListener = useRef<any>(null);

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      if (token) setExpoPushToken(token);
    });

    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        setNotification(notification);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log(response);
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Firebase Notification Counter</Text>

      <Text selectable>Token:</Text>
      <Text selectable>{expoPushToken}</Text>

      <Button
        title="Press to Send Notification"
        onPress={async () => {
          try {
            await sendPushNotification(expoPushToken);

            dispatch(incrementSuccess());

            await Notifications.scheduleNotificationAsync({
              content: {
                title: "Firebase Status",
                body: `Success: ${success + 1}
Failed: ${failed}`,
              },
              trigger: null,
            });
          } catch (error) {
            dispatch(incrementFailed());

            await Notifications.scheduleNotificationAsync({
              content: {
                title: "Firebase Status",
                body: `Success: ${success}
Failed: ${failed + 1}`,
              },
              trigger: null,
            });
          }
        }}
      />

      <View style={{ marginTop: 20 }}>
        <Text>✅ Success: {success}</Text>
        <Text>❌ Failed: {failed}</Text>
      </View>

      {notification && (
        <View style={{ marginTop: 20 }}>
          <Text>Title: {notification.request.content.title}</Text>

          <Text>Body: {notification.request.content.body}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
});
