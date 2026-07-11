import { Stack } from "expo-router";
import * as WebBrowser from 'expo-web-browser';
import "./globals.css"

WebBrowser.maybeCompleteAuthSession();

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
