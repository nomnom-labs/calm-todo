import { useCallback, useState } from "react";

import Backlog from "../components/backlog/Backlog";
import Calendar from "../components/calendar/Calendar";
import Header from "../components/layout/Header";

function App() {
  const [isBacklogOpen, setIsBacklogOpen] = useState(false);
  const closeBacklog = useCallback(() => setIsBacklogOpen(false), []);

  return (
    <>
      <Header onOpenBacklog={() => setIsBacklogOpen(true)} />

      <main className="main-container">
        <Calendar />
      </main>

      {isBacklogOpen && <Backlog onClose={closeBacklog} />}

      <style>
        @import
        url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap');
      </style>
    </>
  );
}

export default App;
