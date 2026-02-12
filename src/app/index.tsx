import NoteCard from "@/components/note-card";
import { useNotes } from "@/hooks/use-notes";
import { createId, Note } from "@/utils/notes-storage";
import * as AC from "@bacons/apple-colors";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import useSearch from "@/hooks/use-search";

export default function NotesListRoute() {
  const { notes, loading, saveNote, deleteNote, refresh } = useNotes();
  const router = useRouter();
  const search = useSearch({ placeholder: "Search" });

  const filtered = useMemo(() => {
    if (!search) return notes;
    const q = search.toLowerCase();
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q),
    );
  }, [notes, search]);

  const handleNew = useCallback(async () => {
    if (process.env.EXPO_OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    const now = Date.now();
    const note: Note = {
      id: createId(),
      title: "",
      body: "",
      createdAt: now,
      updatedAt: now,
    };
    await saveNote(note);
    router.push(`/note/${note.id}`);
  }, [saveNote, router]);

  const handleDelete = useCallback(
    (note: Note) => {
      if (process.env.EXPO_OS === "web") {
        deleteNote(note.id);
        return;
      }
      Alert.alert("Delete Note", `Delete "${note.title || "New Note"}"?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteNote(note.id),
        },
      ]);
    },
    [deleteNote],
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
      >
        {filtered.length === 0 ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingTop: 120,
              gap: 12,
            }}
          >
            <Image
              source="sf:note.text"
              style={{ fontSize: 48, color: AC.tertiaryLabel }}
            />
            <Text
              style={{
                fontSize: 20,
                fontWeight: "600",
                color: AC.secondaryLabel,
              }}
            >
              {search ? "No Results" : "No Notes"}
            </Text>
            <Text
              style={{
                fontSize: 15,
                color: AC.tertiaryLabel,
                textAlign: "center",
                paddingHorizontal: 40,
              }}
            >
              {search
                ? "Try a different search term."
                : "Tap the compose button to create your first note."}
            </Text>
          </View>
        ) : (
          <View style={{ paddingVertical: 8 }}>
            <View
              style={{
                marginHorizontal: 16,
                backgroundColor: AC.secondarySystemGroupedBackground,
                borderRadius: 12,
                borderCurve: "continuous",
                overflow: "hidden",
              }}
            >
              {filtered.map((note, i) => (
                <View key={note.id}>
                  {i > 0 && (
                    <View
                      style={{
                        height: 0.5,
                        backgroundColor: AC.separator,
                        marginLeft: 16,
                      }}
                    />
                  )}
                  <NoteCard note={note} />
                </View>
              ))}
            </View>
            <Text
              selectable
              style={{
                fontSize: 13,
                color: AC.tertiaryLabel,
                textAlign: "center",
                paddingTop: 16,
                paddingBottom: 32,
                fontVariant: ["tabular-nums"],
              }}
            >
              {filtered.length} {filtered.length === 1 ? "Note" : "Notes"}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Floating compose button */}
      <View
        style={{
          position: "absolute",
          bottom: 32,
          right: 24,
        }}
      >
        <Pressable
          onPress={handleNew}
          style={({ pressed }) => ({
            width: 56,
            height: 56,
            borderRadius: 28,
            borderCurve: "continuous",
            backgroundColor: AC.systemYellow,
            justifyContent: "center",
            alignItems: "center",
            opacity: pressed ? 0.8 : 1,
            boxShadow: "0px 4px 12px rgba(0,0,0,0.15)",
          })}
        >
          <Image
            source="sf:square.and.pencil"
            style={{ fontSize: 24, color: "black" }}
          />
        </Pressable>
      </View>
    </View>
  );
}
