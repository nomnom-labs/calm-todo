import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLink, faPlus, faX } from "@fortawesome/free-solid-svg-icons";
import { isUrl } from "../../features/sessions/itemUtils";

export default function EventSelectionList({ session, onSelectionClose, onEventInsertion }) {
    return (
        <div className="event-modal">
            <div className="event-modal__row">
                <div className="event-modal__row-left">
                    <h2>Add from backlog</h2>
                </div>
                <div className="event-modal__row-right">
                    <button className="btn btn-icon" onClick={onSelectionClose}><FontAwesomeIcon icon={faX} /></button>
                </div>
            </div>
            <div className="event-modal__list-wrapper">
                {session.length === 0 && <p className="event-modal__subtle-text">No unassigned items.</p>}
                {session.map((session_event) => 
                (
                    <div key={session_event.id} className="event-modal__row event-modal__list">
                        <div className="event-modal__row-left">
                            <span>{session_event.title}</span>
                            {isUrl(session_event.location) && <a href={session_event.location} target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={faLink} /></a>}
                        </div>
                        <div className="event-modal__row-right">
                            <button className="btn-subtle" onClick={() => onEventInsertion(session_event.id)}>
                                <FontAwesomeIcon icon={faPlus} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}