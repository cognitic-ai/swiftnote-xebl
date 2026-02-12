import { Note, formatDate } from "@/utils/notes-storage";
import * as AC from "@bacons/apple-colors";
import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";

export default function NoteCard({ note }: { note: Note }) {
  const preview = note.body.trim().split("\n")[0]?.slice(0, 100) || "No additional text";

  return (
    <Link href={`/note/${note.id}`} asChild>
      <Link.Trigger withAppleZoom>
        <Pressable
          style={({ pressed }) => ({
            paddingVertical: 12,
            paddingHorizontal: 16,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <View style={{ gap: 4 }}>
            <Text
              selectable
              numberOfLines={1}
              style={{
                fontSize: 17,
                fontWeight: "600",
                color: AC.label,
              }}
            >
              {note.title || "New Note"}
            </Text>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              <Text
                style={{
                  fontSize: 15,
                  color: AC.secondaryLabel,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {formatDate(note.updatedAt)}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 15,
                  color: AC.tertiaryLabel,
                  flex: 1,
                }}
              >
                {preview}
              </Text>
            </View>
          </View>
        </Pressable>
      </Link.Trigger>
      <Link.Preview />
      <Link.Menu>
        <Link.MenuAction
          title="Open"
          icon="doc.text"
        />
      </Link.Menu>
    </Link>
  );
}
