import { useMemo, useState } from "react";
import {
  SectionList,
  Pressable,
  TextInput,
  View,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar, BottomNav, Copy, Icon } from "@/components/ui";
import { WebStatus } from "@/components/web-status";
import { colors, fonts } from "@/components/theme";
import { useFeedback } from "@/components/feedback";
import { openConversation, useAppStore } from "@/state/app-store";
import type { Conversation } from "@/state/model";
function preview(thread: Conversation) {
  const message = thread.messages.at(-1);
  return (
    message?.text ||
    (message?.media?.kind === "photo"
      ? "Shared a photo"
      : message?.media
        ? "Voice reflection"
        : "")
  );
}
function group(time: number) {
  const date = new Date(time),
    today = new Date();
  if (date.toDateString() === today.toDateString()) return "Today";
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  const weekStart = new Date(today);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  if (date >= weekStart && date <= today) return "This week";
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}
export default function History() {
  const { data } = useAppStore();
  const [query, setQuery] = useState("");
  const { toast } = useFeedback();
  const inset = useSafeAreaInsets();
  const sections = useMemo(() => {
    const filtered = [...data.conversations]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .filter((thread) =>
        `${thread.title} ${preview(thread)}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      );
    const groups = new Map<string, Conversation[]>();
    for (const thread of filtered) {
      const title = group(thread.updatedAt);
      groups.set(title, [...(groups.get(title) ?? []), thread]);
    }
    return [...groups].map(([title, data]) => ({ title, data }));
  }, [data.conversations, query]);
  return (
    <View style={s.screen}>
      <WebStatus />
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 4,
          paddingBottom: 110 + inset.bottom,
        }}
        ListHeaderComponent={
          <>
            <Copy accessibilityRole="header" style={s.title}>
              History
            </Copy>
            <View
              style={[s.search, { marginBottom: sections.length ? 0 : 18 }]}
            >
              <Icon name="search" size={17} color="#756c64" />
              <TextInput
                accessibilityLabel="Search conversations"
                placeholder="Search conversations"
                value={query}
                onChangeText={setQuery}
                style={s.input}
                placeholderTextColor="#756c64"
                autoCorrect={false}
              />
            </View>
          </>
        }
        ListEmptyComponent={
          <Copy style={s.empty}>
            {query.trim()
              ? "No conversations match your search."
              : "Your conversations will appear here."}
          </Copy>
        }
        renderSectionHeader={({ section }) => (
          <Copy style={s.section}>{section.title.toUpperCase()}</Copy>
        )}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open conversation: ${item.title}`}
            onPress={() => {
              void openConversation(item.id)
                .then(() => router.push("/Screens/chat"))
                .catch((error) => toast(error.message));
            }}
            style={({ pressed }) => [s.row, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Avatar size={44} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Copy
                numberOfLines={1}
                style={{ fontFamily: fonts.bold, fontSize: 13 }}
              >
                {item.title}
              </Copy>
              <Copy
                numberOfLines={1}
                style={{ color: "#82776e", fontSize: 11, marginTop: 3 }}
              >
                {preview(item)}
              </Copy>
            </View>
            <Copy style={{ fontSize: 10, color: "#8d8177" }}>
              {new Date(item.updatedAt).toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit",
              })}{" "}
              ›
            </Copy>
          </Pressable>
        )}
      />
      <BottomNav />
    </View>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.plain },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    marginTop: 4,
    marginBottom: 18,
  },
  search: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    backgroundColor: "#f1ece5",
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  section: {
    marginTop: 18,
    marginBottom: 8,
    color: "#8c796a",
    fontSize: 10,
    fontFamily: fonts.bold,
  },
  row: {
    paddingVertical: 12,
    paddingHorizontal: 2,
    borderBottomWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  empty: {
    paddingVertical: 42,
    paddingHorizontal: 20,
    color: "#86786d",
    textAlign: "center",
  },
});
