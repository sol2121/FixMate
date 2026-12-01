
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

export default function RegisterScreen() {
  const router = useRouter();

  const [language, setLanguage] = useState<"en" | "am">("en");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isAmharic = language === "am";

  const t = {
    back: isAmharic ? "ተመለስ" : "Back",
    title: isAmharic ? "መለያ ይፍጠሩ" : "Create Your Account",
    subtitle: isAmharic
      ? "ከአካባቢዎ ባለሙያዎች ጋር ይገናኙ።"
      : "Join Fix-Mate for repair guidance and local professionals.",
    fullName: isAmharic ? "ሙሉ ስም" : "Full Name",
    phone: isAmharic ? "ስልክ ቁጥር" : "Mobile Phone",
    email: isAmharic ? "ኢሜይል (አማራጭ)" : "Email Address (Optional)",
    password: isAmharic ? "የይለፍ ቃል" : "Password",
    confirm: isAmharic ? "የይለፍ ቃል ያረጋግጡ" : "Confirm Password",
    create: isAmharic ? "መለያ ፍጠር" : "Create Account",
    terms: isAmharic
      ? "የአገልግሎት ውሉን እና የግላዊነት ፖሊሲውን ተቀብያለሁ።"
      : "I agree to the Terms of Service and Privacy Policy.",
    already: isAmharic
      ? "አስቀድመው መለያ አለዎት?"
      : "Already have an account?",
    login: isAmharic ? "ግባ" : "Sign In",
    technician: isAmharic
      ? "የጥገና ባለሙያ ነዎት?"
      : "Are you a technician?",
  };

  const passwordStrength = () => {
    if (!password) return 0;

    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;

    return score;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (fullName.trim().length < 3) {
      newErrors.fullName = isAmharic
        ? "ሙሉ ስምዎን ያስገቡ።"
        : "Please enter your full name.";
    }

    const cleanPhone = phone.replace(/\s/g, "");

    if (!/^9\d{8}$/.test(cleanPhone)) {
      newErrors.phone = isAmharic
        ? "ትክክለኛ 9 አሃዝ ስልክ ያስገቡ።"
        : "Enter a valid 9-digit Ethiopian mobile number.";
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (password.length < 8) {
      newErrors.password = isAmharic
        ? "የይለፍ ቃሉ ቢያንስ 8 ፊደላት ይሁን።"
        : "Password must contain at least 8 characters.";
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = isAmharic
        ? "የይለፍ ቃሎች አይመሳሰሉም።"
        : "Passwords do not match.";
    }

    if (!acceptedTerms) {
      newErrors.terms = isAmharic
        ? "የአገልግሎት ውሉን ይቀበሉ።"
        : "You must accept the terms to continue.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = () => {
    if (!validateForm()) return;

    Alert.alert(
      isAmharic ? "ምዝገባ" : "Registration",
      isAmharic
        ? "ቅጹ ተሟልቷል። እውነተኛ ምዝገባ Backend ሲገናኝ ይሰራል።"
        : "Your form is valid. Actual account creation will work after backend authentication is connected."
    );
  };

  const inputClass =
    "h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900";

  const labelClass = "mb-1.5 text-sm font-semibold text-slate-800";

  const errorText = (message?: string) => {
    if (!message) return null;
    return <Text className="mt-1 text-xs text-red-600">{message}</Text>;
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8FF]">
      <StatusBar barStyle="dark-content" backgroundColor="#FAF8FF" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1 bg-[#F8FAFC]"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 10,
            paddingBottom: 24,
            width: "100%",
            maxWidth: 560,
            alignSelf: "center",
            backgroundColor: "#FAF8FF",
          }}
        >
          {/* Header */}
          <View className="mb-4 flex-row items-center justify-between">
            <Pressable onPress={() => router.replace("/")} className="py-2">
              <Text className="font-semibold text-[#173B57]">
                ← {t.back}
              </Text>
            </Pressable>

            <View className="flex-row rounded-full bg-[#EAEFFF] p-1">
              <Pressable
                onPress={() => setLanguage("en")}
                className={`rounded-full px-3 py-1.5 ${
                  language === "en" ? "bg-white" : ""
                }`}
              >
                <Text className="text-xs font-bold text-[#173B57]">EN</Text>
              </Pressable>

              <Pressable
                onPress={() => setLanguage("am")}
                className={`rounded-full px-3 py-1.5 ${
                  language === "am" ? "bg-white" : ""
                }`}
              >
                <Text className="text-xs font-bold text-[#173B57]">አማ</Text>
              </Pressable>
            </View>
          </View>

          {/* Compact Brand */}
          <View className="mb-5 flex-row items-center">
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-[#173B57]">
              <Text className="text-2xl text-white">⌂</Text>
            </View>

            <View className="ml-3">
              <Text className="text-xl font-extrabold text-[#173B57]">
                Fix-Mate
              </Text>
              <Text className="text-xs text-slate-500">
                Dilla, Ethiopia
              </Text>
            </View>

            <View className="ml-auto rounded-full bg-[#D8F5EB] px-3 py-1.5">
              <Text className="text-xs font-semibold text-[#006B58]">
                Customer
              </Text>
            </View>
          </View>

          {/* Introduction */}
          <View className="mb-5">
            <Text className="text-2xl font-extrabold text-[#173B57]">
              {t.title}
            </Text>
            <Text className="mt-1 text-sm leading-5 text-slate-600">
              {t.subtitle}
            </Text>
          </View>

          {/* Registration Form */}
          <View className="rounded-2xl border border-slate-100 bg-white p-4">

            {/* Full Name */}
            <View className="mb-3">
              <Text className={labelClass}>{t.fullName} *</Text>
              <TextInput
                className={inputClass}
                placeholder="e.g. Abebe Bikila"
                placeholderTextColor="#94A3B8"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
              {errorText(errors.fullName)}
            </View>

            {/* Phone */}
            <View className="mb-3">
              <Text className={labelClass}>{t.phone} *</Text>

              <View className="flex-row">
                <View className="h-11 justify-center rounded-l-xl border border-slate-200 bg-[#EAEFFF] px-3">
                  <Text className="text-xs font-bold text-[#173B57]">
                    +251
                  </Text>
                </View>

                <TextInput
                  className="h-11 flex-1 rounded-r-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
                  placeholder="912 345 678"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  maxLength={11}
                />
              </View>

              <Text className="mt-1 text-xs text-slate-400">
                SMS verification will be connected later.
              </Text>
              {errorText(errors.phone)}
            </View>

            {/* Email */}
            <View className="mb-3">
              <Text className={labelClass}>{t.email}</Text>
              <TextInput
                className={inputClass}
                placeholder="name@example.com"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              {errorText(errors.email)}
            </View>

            {/* Password */}
            <View className="mb-3">
              <View className="mb-1.5 flex-row justify-between">
                <Text className="text-sm font-semibold text-slate-800">
                  {t.password} *
                </Text>
                <Text className="text-xs text-slate-400">
                  Min. 8 characters
                </Text>
              </View>

              <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3">
                <TextInput
                  className="h-11 flex-1 text-sm text-slate-900"
                  placeholder="Enter secure password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                />
                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  <Text className="text-xs font-bold text-[#006B58]">
                    {showPassword ? "Hide" : "Show"}
                  </Text>
                </Pressable>
              </View>

              {/* Compact Password Strength */}
              <View className="mt-2 flex-row items-center gap-2">
                <View className="flex-1 flex-row gap-1">
                  {[1, 2, 3].map((item) => (
                    <View
                      key={item}
                      className={`h-1.5 flex-1 rounded-full ${
                        passwordStrength() >= item
                          ? "bg-[#006B58]"
                          : "bg-slate-200"
                      }`}
                    />
                  ))}
                </View>
                <Text className="text-xs text-slate-500">
                  {!password
                    ? "Strength"
                    : passwordStrength() === 1
                    ? "Fair"
                    : passwordStrength() === 2
                    ? "Good"
                    : "Strong"}
                </Text>
              </View>

              {errorText(errors.password)}
            </View>

            {/* Confirm Password */}
            <View className="mb-3">
              <Text className={labelClass}>{t.confirm} *</Text>

              <View className="flex-row items-center rounded-xl border border-slate-200 bg-white px-3">
                <TextInput
                  className="h-11 flex-1 text-sm text-slate-900"
                  placeholder="Re-enter password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  autoCapitalize="none"
                />
                <Pressable
                  onPress={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  <Text className="text-xs font-bold text-[#006B58]">
                    {showConfirmPassword ? "Hide" : "Show"}
                  </Text>
                </Pressable>
              </View>

              {errorText(errors.confirmPassword)}
              {confirmPassword.length > 0 &&
                password === confirmPassword && (
                  <Text className="mt-1 text-xs font-semibold text-[#006B58]">
                    ✓ Passwords match
                  </Text>
                )}
            </View>

            {/* Terms */}
            <View className="mb-4">
              <Pressable
                onPress={() => setAcceptedTerms(!acceptedTerms)}
                className="flex-row items-start"
              >
                <View
                  className={`mr-2 h-5 w-5 items-center justify-center rounded border ${
                    acceptedTerms
                      ? "border-[#173B57] bg-[#173B57]"
                      : "border-slate-400 bg-white"
                  }`}
                >
                  {acceptedTerms && (
                    <Text className="text-xs font-bold text-white">✓</Text>
                  )}
                </View>

                <Text className="flex-1 text-xs leading-5 text-slate-600">
                  {t.terms}
                </Text>
              </Pressable>
              {errorText(errors.terms)}
            </View>

            {/* Create Account */}
            <Pressable
              onPress={handleRegister}
              className="items-center rounded-xl bg-[#173B57] py-3.5"
            >
              <Text className="font-bold text-white">
                {t.create} →
              </Text>
            </Pressable>
          </View>

          {/* Technician Registration */}
          <View className="mt-4 rounded-xl bg-[#EAEFFF] p-3">
            <Text className="text-sm font-bold text-[#173B57]">
              {t.technician}
            </Text>

            <Pressable
              onPress={() =>
                Alert.alert(
                  "Technician Registration",
                  "The separate technician registration screen will be developed next."
                )
              }
              className="mt-1"
            >
              <Text className="text-xs font-semibold text-[#006B58]">
                Register as a technician →
              </Text>
            </Pressable>
          </View>

          {/* Login */}
          <View className="mt-5 flex-row justify-center">
            <Text className="text-sm text-slate-600">
              {t.already}{" "}
            </Text>
            <Pressable onPress={() => router.push("/login")}>
              <Text className="text-sm font-bold text-[#173B57]">
                {t.login}
              </Text>
            </Pressable>
          </View>

          {/* Footer */}
          <Text className="mt-4 text-center text-xs text-slate-400">
            Fix-Mate • Dilla, Ethiopia
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
