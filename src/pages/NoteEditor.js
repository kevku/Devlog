import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { useDebouncedCallback } from "use-debounce";
import { supabase } from "../supabase-config";
import styles from "../styles/DashboardPage/NoteEditor.module.css";

const NoteEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mode, setMode] = useState("edit"); // 'edit' | 'split' | 'preview'
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const fetchNote = async () => {
      const { data, error } = await supabase
        .from("logs")
        .select("*")
        .eq("id", id)
        .single();

      if (cancelled) return;

      if (error || !data) {
        // Covers both a bad ID and RLS silently hiding someone else's note.
        navigate("/dashboard");
        return;
      }

      setTitle(data.title || "");
      setContent(data.content || "");
      setLoading(false);
    };

    fetchNote();

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  const debouncedSave = useDebouncedCallback(async (nextTitle, nextContent) => {
    setSaving(true);
    const { error } = await supabase
      .from("logs")
      .update({ title: nextTitle, content: nextContent })
      .eq("id", id);
    setSaving(false);

    if (error) {
      console.error("Error saving log:", error);
    }
  }, 800);

  // Flush any pending save if the editor unmounts before the debounce fires
  // (e.g. user clicks Back, or navigates away, mid-keystroke).
  useEffect(() => {
    return () => {
      debouncedSave.flush();
    };
  }, [debouncedSave]);

  const handleTitleChange = (e) => {
    const nextTitle = e.target.value;
    setTitle(nextTitle);
    debouncedSave(nextTitle, content);
  };

  const handleContentChange = (e) => {
    const nextContent = e.target.value;
    setContent(nextContent);
    debouncedSave(title, nextContent);
  };

  const handleBack = () => {
    debouncedSave.flush();
    navigate("/dashboard");
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className={styles.editor}>
      <div className={styles.toolbar}>
        <button className={styles.backButton} onClick={handleBack}>
          &larr; Back
        </button>

        {mode !== "preview" && (
          <button
            className={styles.modeToggle}
            onClick={() => setMode((m) => (m === "edit" ? "split" : "edit"))}
          >
            {mode === "edit" ? "Preview" : "Hide Preview"}
          </button>
        )}

        {mode === "split" && (
          <button
            className={styles.fullscreenButton}
            onClick={() => setMode("preview")}
          >
            Fullscreen Preview
          </button>
        )}

        {mode === "preview" && (
          <button
            className={styles.modeToggle}
            onClick={() => setMode("split")}
          >
            Exit Fullscreen
          </button>
        )}

        {saving && <span className={styles.savingIndicator}>Saving...</span>}
      </div>

      {mode !== "preview" && (
        <input
          className={styles.titleInput}
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="Untitled Prompt"
        />
      )}

      <div className={mode === "split" ? styles.splitView : styles.singleView}>
        {mode !== "preview" && (
          <textarea
            className={styles.contentTextarea}
            value={content}
            onChange={handleContentChange}
            placeholder="Write your note in markdown..."
            rows={10}
          />
        )}

        {(mode === "split" || mode === "preview") && (
          <div className={styles.preview}>
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};

export default NoteEditor;
