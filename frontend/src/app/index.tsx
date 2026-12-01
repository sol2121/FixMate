
import React from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoIcon}>🔧</Text>
        </View>
        <Text style={styles.brand}>Fix-Mate</Text>
        <Text style={styles.language}>EN | አማ</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.tag}>HOME REPAIR MADE SIMPLE</Text>

        <Text style={styles.title}>
          Fix Your Home,{"\n"}the Smarter Way.
        </Text>

        <Text style={styles.description}>
          Get practical repair guidance or connect with
          a local technician you can trust.
        </Text>

        <View style={styles.illustration}>
          <Text style={styles.house}>🏠</Text>
          <Text style={styles.tools}>🔨  🔧  🪛</Text>
          <Text style={styles.illustrationText}>
            Your home deserves the right care.
          </Text>
        </View>

        <Pressable
          style={styles.loginButton}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.loginText}>Login</Text>
        </Pressable>

        <Pressable
          style={styles.registerButton}
          onPress={() => router.push("/register")}
        >
          <Text style={styles.registerText}>Register</Text>
        </Pressable>

        <Text style={styles.footer}>
          Your Home. Your Solution. Fix-Mate.
        </Text>
        <Text style={styles.location}>Dilla, Ethiopia</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FAF8FF",
  },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 28,
    width: "100%",
    maxWidth: 650,
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 35,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#173B57",
    justifyContent: "center",
    alignItems: "center",
  },
  logoIcon: {
    fontSize: 22,
  },
  brand: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#173B57",
    marginLeft: 10,
  },
  language: {
    marginLeft: "auto",
    color: "#173B57",
    fontWeight: "600",
  },
  content: {
    backgroundColor: "#173B57",
    borderRadius: 24,
    padding: 25,
    alignItems: "center",
  },
  tag: {
    color: "#75D6BC",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 2,
    marginBottom: 18,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "bold",
    textAlign: "center",
    lineHeight: 43,
  },
  description: {
    color: "#E2E8F0",
    fontSize: 15,
    lineHeight: 24,
    textAlign: "center",
    marginTop: 15,
    marginBottom: 25,
  },
  illustration: {
    width: "100%",
    backgroundColor: "#E2E7FF",
    borderRadius: 18,
    padding: 22,
    alignItems: "center",
    marginBottom: 25,
  },
  house: {
    fontSize: 76,
  },
  tools: {
    fontSize: 28,
    marginTop: 8,
  },
  illustrationText: {
    color: "#173B57",
    fontWeight: "600",
    marginTop: 12,
    textAlign: "center",
  },
  loginButton: {
    backgroundColor: "#FFFFFF",
    width: "100%",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 13,
  },
  loginText: {
    color: "#173B57",
    fontSize: 17,
    fontWeight: "bold",
  },
  registerButton: {
    borderWidth: 2,
    borderColor: "#FFFFFF",
    width: "100%",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  registerText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
  footer: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginTop: 28,
    textAlign: "center",
  },
  location: {
    color: "#CBD5E1",
    fontSize: 12,
    marginTop: 8,
  },
});
