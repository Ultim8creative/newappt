function TaskList() {
  const tasks = [
    "Read notes",
    "Practice .map()",
    "Push to GitHub",
    "Review pull request",
  ];

  return (
    <div>
      <h2>My Tasks</h2>
      <ol>
        {tasks.map((task) => (
          <li key={task}>{task}</li>
        ))}
      </ol>
    </div>
  );
}

export default TaskList;
