import { getNote, upsertNote, deleteNote, Note } from "@/utils/notes-storage";
import * as AC from "@bacons/apple-colors";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  TextInput,
  View,
  Text,
} from "react-native";
import { Image } from "expo-image";

export default function NoteDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigation = useNavigation();

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const titleRef = useRef<TextInput>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    getNote(id).then((n) => {
      setNote(n ?? null);
      setLoading(false);
      // Focus title if new note
      if (n && !n.title && !n.body) {
        setTimeout(() => titleRef.current?.focus(), 300);
      }
    });
  }, [id]);

  const save = useCallback(
    (updated: Note) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        upsertNote(updated);
      }, 500);
    },
    [],
  );

  const handleTitleChange = useCallback(
    (text: string) => {
      setNote((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, title: text, updatedAt: Date.now() };
        save(updated);
        return updated;
      });
    },
    [save],
  );

  const handleBodyChange = useCallback(
    (text: string) => {
      setNote((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, body: text, updatedAt: Date.now() };
        save(updated);
        return updated;
      });
    },
    [save],
  );

  const handleDelete = useCallback(() => {
    if (!note) return;
    if (process.env.EXPO_OS === "web") {
      deleteNote(note.id).then(() => router.back());
      return;
    }
    Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          if (process.env.EXPO_OS === "ios") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
          await deleteNote(note.id);
          router.back();
        },
      },
    ]);
  }, [note, router]);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={handleDelete} hitSlop={8}>
          <Image
            source="sf:trash"
            style={{ fontSize: 18, color: AC.systemRed }}
          />
        </Pressable>
      ),
    });
  }, [navigation, handleDelete]);

  // Flush save on unmount
  useEffect(() => {
    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
      }
    };
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!note) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Text style={{ fontSize: 17, color: AC.secondaryLabel }}>
          Note not found
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="interactive"
      style={{ flex: 1 }}
    >
      <View style={{ padding: 16, gap: 8 }}>
        <TextInput
          ref={titleRef}
          value={note.title}
          onChangeText={handleTitleChange}
          placeholder="Title"
          placeholderTextColor={AC.placeholderText}
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: AC.label,
            padding: 0,
          }}
          returnKeyType="next"
        />
        <Text
          selectable
          style={{
            fontSize: 13,
            color: AC.tertiaryLabel,
            fontVariant: ["tabular-nums"],
          }}
        >
          {new Date(note.updatedAt).toLocaleDateString(undefined, {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </Text>
        <View
          style={{
            height: 0.5,
            backgroundColor: AC.separator,
            marginVertical: 8,
          }}
        />
        <TextInput
          value={note.body}
          onChangeText={handleBodyChange}
          placeholder="Start writing..."
          placeholderTextColor={AC.placeholderText}
          multiline
          textAlignVertical="top"
          style={{
            fontSize: 17,
            lineHeight: 24,
            color: AC.label,
            minHeight: 300,
            padding: 0,
          }}
        />
      </View>
    </ScrollView>
  );
}
