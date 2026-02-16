export const analyzeTaskWithAI = async (title, description) => {
  const text = `${title} ${description}`.toLowerCase();

  let priority = "Low";
  let urgency = "Not Urgent";

  // 🧠 Rule-based AI logic
  if (
    text.includes("urgent") ||
    text.includes("asap") ||
    text.includes("today") ||
    text.includes("tomorrow") ||
    text.includes("deadline")
  ) {
    priority = "High";
    urgency = "Urgent";
  } else if (
    text.includes("soon") ||
    text.includes("next week")
  ) {
    priority = "Medium";
  }

  let suggestion = "You can plan this task later.";

  if (priority === "High") {
    suggestion = "Complete this task immediately to avoid issues.";
  } else if (priority === "Medium") {
    suggestion = "Schedule this task and track progress.";
  }

  return {
    priority,
    urgency,
    suggestion,
    aiType: "Rule-Based Intelligence"
  };
};
