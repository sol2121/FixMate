
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

export default function LoginScreen() {
  const [language, setLanguage] = useState<"en" | "am">("en");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");

  const isAmharic = language === "am";

  const handleLogin = () => {
    if (!identifier.trim() || !password.trim()) {
      setError(
        isAmharic
          ? "ኢሜይል/ስልክ እና የይለፍ ቃል ያስገቡ።"
          : "Please enter your email/phone and password."
      );
      return;
    }

    if (password.length < 6) {
      setError(
        isAmharic
          ? "የይለፍ ቃል ቢያንስ 6 ፊደላት መሆን አለበት።"
          : "Password must contain at least 6 characters."
      );
      return;
    }

    setError(
      isAmharic
        ? "የመግቢያ ስርዓቱ Backend ጋር ሲገናኝ ይሰራል።"
        : "Login will work when authentication is connected."
    );
  };

  return (
   <SafeAreaView
  style={{
    flex: 1,
    minHeight: "100vh",
    width: "100%",
    backgroundColor: "#FAF8FF",
  }}
>
      <ScrollView
        style={{
          flex: 1,
          width: "100%",
        }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 40,
          width: "100%",
          maxWidth: 560,
          alignSelf: "center",
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => router.back()} className="py-2">
            <Text className="font-semibold text-[#173B57]">
              ← {isAmharic ? "ተመለስ" : "Back"}
            </Text>
          </Pressable>

          <View className="flex-row rounded-full border border-slate-200 bg-white p-1">
            <Pressable
              onPress={() => setLanguage("en")}
              className={`rounded-full px-3 py-1.5 ${
                language === "en" ? "bg-[#173B57]" : ""
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  language === "en" ? "text-white" : "text-[#173B57]"
                }`}
              >
                EN
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setLanguage("am")}
              className={`rounded-full px-3 py-1.5 ${
                language === "am" ? "bg-[#173B57]" : ""
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  language === "am" ? "text-white" : "text-[#173B57]"
                }`}
              >
                አማ
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Brand */}
        <View className="mt-5 flex-row items-center">
          <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#173B57]">
            <Text className="text-2xl">🛠️</Text>
          </View>

          <View className="ml-3">
            <Text className="text-xl font-extrabold text-[#173B57]">
              Fix-Mate
            </Text>
            <Text className="text-xs text-slate-500">
              Dilla, Ethiopia
            </Text>
          </View>
        </View>

        {/* Heading */}
        <View className="mb-5 mt-6">
          <Text className="text-xs font-semibold text-[#007B67]">
            {isAmharic
              ? "የነዋሪዎች እና ቴክኒሻኖች መግቢያ"
              : "RESIDENT & TECHNICIAN PORTAL"}
          </Text>

          <Text className="mt-2 text-2xl font-extrabold text-[#173B57]">
            {isAmharic ? "እንኳን ደህና መጡ" : "Welcome Back"}
          </Text>

          <Text className="mt-1 text-sm leading-5 text-slate-600">
            {isAmharic
              ? "የቤት ጥገና አገልግሎቶችን ለመጠቀም ይግቡ።"
              : "Sign in to continue with your home repair services."}
          </Text>
        </View>

        {/* Login Form */}
        <View className="rounded-2xl border border-slate-100 bg-white p-5">
          <Text className="mb-2 text-sm font-semibold text-slate-800">
            {isAmharic ? "ኢሜይል ወይም ስልክ ቁጥር" : "Email or Phone Number"}
          </Text>

          <TextInput
            value={identifier}
            onChangeText={(value) => {
              setIdentifier(value);
              setError("");
            }}
            placeholder="Email or 09XXXXXXXX"
            keyboardType="email-address"
            autoCapitalize="none"
            className="mb-4 rounded-xl bg-[#F1F5F9] px-4 py-3.5 text-sm text-slate-900"
            placeholderTextColor="#94A3B8"
          />

          <View className="mb-2 flex-row items-center justify-between">
            <Text className="text-sm font-semibold text-slate-800">
              {isAmharic ? "የይለፍ ቃል" : "Password"}
            </Text>
            <Text className="text-xs text-slate-400">
              Min. 6 characters
            </Text>
          </View>

          <View className="mb-4 flex-row items-center rounded-xl bg-[#F1F5F9] px-4">
            <TextInput
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setError("");
              }}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              className="flex-1 py-3.5 text-sm text-slate-900"
              placeholderTextColor="#94A3B8"
            />

            <Pressable
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text className="text-xs font-bold text-[#173B57]">
                {showPassword ? "Hide" : "Show"}
              </Text>
            </Pressable>
          </View>

          {/* Remember and Forgot Password */}
          <View className="mb-4 flex-row flex-wrap items-center justify-between gap-2">
            <Pressable
              onPress={() => setRemember(!remember)}
              className="flex-row items-center"
            >
              <View
                className={`h-5 w-5 items-center justify-center rounded border ${
                  remember
                    ? "border-[#173B57] bg-[#173B57]"
                    : "border-slate-400 bg-white"
                }`}
              >
                {remember && (
                  <Text className="text-xs font-bold text-white">
                    ✓
                  </Text>
                )}
              </View>

              <Text className="ml-2 text-xs text-slate-600">
                {isAmharic ? "አስታውሰኝ" : "Remember me"}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/forgot-password")}
            >
              <Text className="text-xs font-semibold text-[#007B67]">
                {isAmharic ? "የይለፍ ቃል ረሱ?" : "Forgot Password?"}
              </Text>
            </Pressable>
          </View>

          {/* Error Message */}
          {error !== "" && (
            <View className="mb-3 rounded-lg bg-red-50 p-3">
              <Text className="text-xs text-red-600">
                {error}
              </Text>
            </View>
          )}

          {/* Login Button */}
          <Pressable
            onPress={handleLogin}
            className="items-center rounded-xl bg-[#173B57] py-3.5"
          >
            <Text className="font-bold text-white">
              {isAmharic ? "ግባ →" : "Login →"}
            </Text>
          </Pressable>
        </View>

        {/* Create Account */}
        <View className="mt-4 flex-row items-center justify-between rounded-xl bg-[#E8EAFE] p-4">
          <View className="flex-1 pr-2">
            <Text className="text-sm font-bold text-[#173B57]">
              {isAmharic ? "አዲስ ወደ Fix-Mate?" : "New to Fix-Mate?"}
            </Text>

            <Text className="mt-1 text-xs text-slate-600">
              {isAmharic
                ? "አዲስ መለያ ይፍጠሩ።"
                : "Create your account today."}
            </Text>
          </View>

          <Pressable
            onPress={() => router.push("/register")}
            className="rounded-lg bg-[#007B67] px-3 py-2.5"
          >
            <Text className="text-xs font-bold text-white">
              {isAmharic ? "መለያ ፍጠር" : "Register"}
            </Text>
          </Pressable>
        </View>

        {/* Guest Access */}
        <Pressable
          onPress={() => router.push("/explore")}
          className="mt-3 flex-row items-center justify-center py-3"
        >
          <Text className="text-sm font-semibold text-[#007B67]">
            {isAmharic
              ? "የጥገና መመሪያዎችን እንደ እንግዳ ይመልከቱ"
              : "Explore repair guides as guest →"}
          </Text>
        </Pressable>

        {/* Footer */}
        <Text className="mt-3 pb-2 text-center text-xs text-slate-400">
          Fix-Mate • Serving Dilla Community
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
