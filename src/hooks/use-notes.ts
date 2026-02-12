import { useCallback, useEffect, useState } from "react";
import {
  Note,
  loadNotes,
  upsertNote,
  deleteNote as removeNote,
} from "@/utils/notes-storage";

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await loadNotes();
    setNotes(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveNote = useCallback(
    async (note: Note) => {
      await upsertNote(note);
      await refresh();
    },
    [refresh],
  );

  const deleteNote = useCallback(
    async (id: string) => {
      await removeNote(id);
      await refresh();
    },
    [refresh],
  );

  return { notes, loading, refresh, saveNote, deleteNote };
}
