import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthProvider";
import { supabase } from "../supabase-config";
import PromptControls from "../components/DashboardComponents/PromptControls";
import Prompt from "../components/DashboardComponents/Prompt";
import styles from "../styles/DashboardPage/DashboardPage.module.css";

const DashboardPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      const { data, error } = await supabase
        .from("logs")
        .select("*")
        .eq("created_by", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching logs:", error);
      } else {
        setLogs(data);
      }
      setLoading(false);
    };

    fetchLogs();
  }, [user]);

  const handleCreatePrompt = async () => {
    const { data, error } = await supabase
      .from("logs")
      .insert({ created_by: user.id, title: "Untitled Prompt", content: "" })
      .select()
      .single();

    if (error) {
      console.error("Error creating log:", error);
      return;
    }

    navigate(`/notes/${data.id}`);
  };

  const handlePromptClick = (id) => {
    navigate(`/notes/${id}`);
  };

  const handleDeletePrompt = async (id) => {
    const { error } = await supabase.from("logs").delete().eq("id", id);

    if (error) {
      console.error("Error deleting log:", error);
      return;
    }

    setLogs((prevLogs) => prevLogs.filter((log) => log.id !== id));
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className={styles.page}>
      <button onClick={handleCreatePrompt}>New Prompt</button>
      <div className={logs.length === 0 ? styles.noPrompt : styles.promptGrid}>
        {logs.length === 0 ? (
          <h2>Create Some Logs!</h2>
        ) : (
          logs.map((log) => (
            <Prompt
              key={log.id}
              prompt={log}
              onClick={handlePromptClick}
              onDelete={handleDeletePrompt}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
