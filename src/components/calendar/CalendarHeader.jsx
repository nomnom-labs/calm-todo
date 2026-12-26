import { format } from "date-fns";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";

import { useCalendarStore } from "../../features/calendar/calendarStore";
import { getWeekDays } from "../../features/calendar/calendarUtils";

function getTitle(date, view) {
  if (view !== "week") return format(date, "MMMM yyyy");

  const days = getWeekDays(date);
  return `${format(days[0], "MMM d")} – ${format(days[6], "MMM d, yyyy")}`;
}

export default function CalendarHeader() {
  const { currentDate, next, prev, today, view, setView } =
    useCalendarStore();

  return (
    <div className="calendar-header">
      <h2>{getTitle(currentDate, view)}</h2>

      <div className="calendar-controls">
        <div className="calendar-nav">
          <button className="calendar-nav__btn" onClick={today}>
            Today
          </button>

          <button
            className="calendar-nav__btn"
            onClick={prev}
            title={`Previous ${view}`}
            aria-label={`Previous ${view}`}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>

          <button
            className="calendar-nav__btn"
            onClick={next}
            title={`Next ${view}`}
            aria-label={`Next ${view}`}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>

        <div className="view-controls">
          <button
            className={`view-btn ${view === "month" ? "active" : ""}`}
            onClick={() => setView("month")}
          >
            Month
          </button>

          <button
            className={`view-btn ${view === "week" ? "active" : ""}`}
            onClick={() => setView("week")}
          >
            Week
          </button>
        </div>
      </div>
    </div>
  );
}
