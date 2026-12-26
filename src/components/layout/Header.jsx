import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInbox } from "@fortawesome/free-solid-svg-icons";

import CreateMenu from "./CreateMenu";
import SettingsMenu from "./SettingsMenu";
import "./Header.css";

function Header({ onOpenBacklog }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="logo-group">
          <div className="logo-badge">CALM TODO</div>
        </div>

        <div className="header-actions">
          <CreateMenu />

          <button
            className="btn btn-icon"
            onClick={onOpenBacklog}
            title="Backlog"
            aria-label="Backlog"
          >
            <FontAwesomeIcon icon={faInbox} style={{ width: 18, height: 18 }} />
          </button>

          <SettingsMenu />
        </div>
      </div>
    </header>
  );
}

export default Header;
