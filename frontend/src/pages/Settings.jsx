
import { useState } from "react";
import {
  Shield,
  Bell,
  User,
  Lock,
  Save,
  LogOut,
  Eye,
  EyeOff,
  Mail,
  Smartphone,
  ShieldCheck,
  Settings as SettingsIcon,
  X,
  CheckCircle
} from "lucide-react";

const DEFAULT_PREFERENCES = {
  emailAlerts: true,
  scanNotifications: true,
  securityAlerts: true,
  showPreviews: true,
  analytics: false
};

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
};

const getPreferences = () => {
  try {
    return {
      ...DEFAULT_PREFERENCES,
      ...JSON.parse(localStorage.getItem("scamshield_settings") || "{}")
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
};

export default function Settings({ onLogout }) {
  const [user, setUser] = useState(getStoredUser);
  const [preferences, setPreferences] = useState(getPreferences);
  const [editing, setEditing] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [message, setMessage] = useState("");

  const [profile, setProfile] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || ""
  });

  const [showPasswordInfo, setShowPasswordInfo] = useState(false);

  // Save profile locally
  const saveProfile = (e) => {
    e.preventDefault();

    const updatedUser = {
      ...user,
      ...profile
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));

    setUser(updatedUser);
    setEditing(false);
    setMessage("Profile updated on this device.");

    setTimeout(() => setMessage(""), 3000);
  };

  // Save notification and privacy preferences
  const updatePreference = (key) => {
    const updated = {
      ...preferences,
      [key]: !preferences[key]
    };

    setPreferences(updated);

    localStorage.setItem(
      "scamshield_settings",
      JSON.stringify(updated)
    );
  };

  // Logout
  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    if (onLogout) {
      onLogout();
    } else {
      window.location.href = "/";
    }
  };

  const Preference = ({ title, description, checked, onChange }) => (
    <div className="preference-row">
      <div>
        <h4>{title}</h4>
        <p>{description}</p>
      </div>

      <button
        type="button"
        className={`toggle-switch ${checked ? "active" : ""}`}
        onClick={onChange}
        role="switch"
        aria-checked={checked}
        aria-label={title}
      >
        <span />
      </button>
    </div>
  );

  return (
    <div className="settings-page">

      <div className="page-title">
        <div>
          <h1>Settings</h1>
          <p>Manage your Document Scam Detector account and preferences.</p>
        </div>

        <div className="settings-icon">
          <SettingsIcon size={25} />
        </div>
      </div>

      {message && (
        <div className="settings-success">
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      <div className="settings-welcome card">
        <div className="profile-avatar">
          <User size={30} />
        </div>

        <div className="welcome-details">
          <h2>{user.name || "User"}</h2>
          <p>{user.email || "No email available"}</p>
          <span className="account-badge">
            <ShieldCheck size={14} /> Account Active
          </span>
        </div>

        <button
          className="ghost-btn"
          onClick={() => setEditing(true)}
        >
          Edit Profile
        </button>
      </div>

      <div className="settings-grid">

        {/* PROFILE */}
        <section className="card setting-card">
          <div className="setting-heading">
            <div className="setting-icon green">
              <User size={21} />
            </div>
            <div>
              <h3>Profile</h3>
              <p>Manage your personal information.</p>
            </div>
          </div>

          <div className="setting-info">
            <div>
              <span>Full Name</span>
              <strong>{user.name || "Not available"}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{user.email || "Not available"}</strong>
            </div>

            <div>
              <span>Phone Number</span>
              <strong>{user.phone || "Not added"}</strong>
            </div>
          </div>

          <button
            className="ghost-btn"
            onClick={() => setEditing(true)}
          >
            Edit Profile
          </button>
        </section>

        {/* SECURITY */}
        <section className="card setting-card">
          <div className="setting-heading">
            <div className="setting-icon blue">
              <Lock size={21} />
            </div>
            <div>
              <h3>Security</h3>
              <p>Manage your account security.</p>
            </div>
          </div>

          <div className="security-status">
            <ShieldCheck size={20} />
            <div>
              <strong>Login Session Active</strong>
              <p>Your account is currently signed in.</p>
            </div>
          </div>

          <button
            className="ghost-btn"
            onClick={() => setShowPasswordInfo(true)}
          >
            Password Information
          </button>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Logout
          </button>
        </section>

        {/* NOTIFICATIONS */}
        <section className="card setting-card">
          <div className="setting-heading">
            <div className="setting-icon orange">
              <Bell size={21} />
            </div>
            <div>
              <h3>Notifications</h3>
              <p>Manage your notification preferences.</p>
            </div>
          </div>

          <Preference
            title="Email Alerts"
            description="Receive email notification preferences."
            checked={preferences.emailAlerts}
            onChange={() => updatePreference("emailAlerts")}
          />

          <Preference
            title="Scan Notifications"
            description="Show preferences for scan result alerts."
            checked={preferences.scanNotifications}
            onChange={() => updatePreference("scanNotifications")}
          />

          <Preference
            title="Security Alerts"
            description="Enable security alert preferences."
            checked={preferences.securityAlerts}
            onChange={() => updatePreference("securityAlerts")}
          />
        </section>

        {/* PRIVACY */}
        <section className="card setting-card">
          <div className="setting-heading">
            <div className="setting-icon purple">
              <Shield size={21} />
            </div>
            <div>
              <h3>Privacy</h3>
              <p>Manage local display and analytics preferences.</p>
            </div>
          </div>

          <Preference
            title="Show Scan Previews"
            description="Save your preference for displaying scan previews."
            checked={preferences.showPreviews}
            onChange={() => updatePreference("showPreviews")}
          />

          <Preference
            title="Usage Analytics"
            description="Save your analytics preference on this device."
            checked={preferences.analytics}
            onChange={() => updatePreference("analytics")}
          />

          <div className="privacy-note">
            <Lock size={16} />
            These preferences are stored locally in your browser.
          </div>
        </section>

        {/* ACCOUNT */}
        <section className="card setting-card account-card">
          <div className="setting-heading">
            <div className="setting-icon green">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h3>Account Information</h3>
              <p>Your Document Scam Detector account.</p>
            </div>
          </div>

          <div className="account-detail">
            <span>Account Status</span>
            <strong className="active-status">Active</strong>
          </div>

          <div className="account-detail">
            <span>Authentication</span>
            <strong>JWT Based Login</strong>
          </div>

          <button
            className="ghost-btn"
            onClick={() => setShowAccount(!showAccount)}
          >
            {showAccount ? "Hide Details" : "View Account Details"}
          </button>

          {showAccount && (
            <div className="account-extra">
              <p><b>Name:</b> {user.name || "N/A"}</p>
              <p><b>Email:</b> {user.email || "N/A"}</p>
              <p><b>Phone:</b> {user.phone || "N/A"}</p>
              <p><b>Account ID:</b> {user.id || "N/A"}</p>
            </div>
          )}
        </section>

      </div>

      {/* EDIT PROFILE MODAL */}
      {editing && (
        <div className="settings-modal-overlay">
          <div className="settings-modal">
            <div className="modal-header">
              <div>
                <h2>Edit Profile</h2>
                <p>Update your account information.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setEditing(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveProfile}>
              <label>Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) =>
                  setProfile({ ...profile, email: e.target.value })
                }
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
              />

              <p className="local-save-note">
                Profile edits are saved in this browser only. They do not
                update your MongoDB account.
              </p>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="save-btn">
                  <Save size={17} />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PASSWORD INFORMATION */}
      {showPasswordInfo && (
        <div className="settings-modal-overlay">
          <div className="settings-modal">
            <div className="modal-header">
              <div>
                <h2>Password Security</h2>
                <p>Keep your account protected.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowPasswordInfo(false)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="password-info">
              <Lock size={30} />
              <h3>Password Change</h3>
              <p>
                Your login is protected using JWT authentication.
                A password change feature requires a secure backend API
                and password verification. It has not been connected yet.
              </p>
            </div>

            <button
              className="save-btn full-btn"
              onClick={() => setShowPasswordInfo(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <style>{`
        .settings-page {
          color: #172b24;
          padding-bottom: 30px;
        }

        .settings-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #e7f7ef;
          color: #079866;
        }

        .settings-success {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 16px;
          margin-bottom: 18px;
          border-radius: 10px;
          background: #e8f8ef;
          color: #087c4d;
        }

        .settings-welcome {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 22px;
          margin-bottom: 22px;
        }

        .profile-avatar {
          width: 62px;
          height: 62px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #e6f7ee;
          color: #079866;
        }

        .welcome-details {
          flex: 1;
          min-width: 0;
        }

        .welcome-details h2 {
          margin: 0 0 5px;
          font-size: 19px;
        }

        .welcome-details p {
          margin: 0 0 8px;
          color: #718078;
          overflow-wrap: anywhere;
        }

        .account-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #078d61;
          font-size: 12px;
          font-weight: 700;
        }

        .settings-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .setting-card {
          padding: 22px;
          min-width: 0;
        }

        .setting-heading {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 20px;
        }

        .setting-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          flex-shrink: 0;
        }

        .setting-icon.green {
          background: #e6f7ee;
          color: #079866;
        }

        .setting-icon.blue {
          background: #eaf2ff;
          color: #3975c6;
        }

        .setting-icon.orange {
          background: #fff2e5;
          color: #d98931;
        }

        .setting-icon.purple {
          background: #f2eaff;
          color: #8854c7;
        }

        .setting-heading h3 {
          margin: 0 0 5px;
          font-size: 16px;
        }

        .setting-heading p {
          margin: 0;
          color: #7b8981;
          font-size: 12px;
        }

        .setting-info {
          display: grid;
          gap: 14px;
          margin-bottom: 20px;
        }

        .setting-info div,
        .account-detail {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          font-size: 13px;
        }

        .setting-info span,
        .account-detail span {
          color: #7b8981;
        }

        .setting-info strong {
          text-align: right;
          overflow-wrap: anywhere;
        }

        .ghost-btn,
        .logout-btn,
        .save-btn,
        .cancel-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border-radius: 9px;
          padding: 10px 14px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s;
        }

        .ghost-btn {
          border: 1px solid #dce9e2;
          background: #fff;
          color: #078d61;
        }

        .ghost-btn:hover {
          background: #eaf8f0;
        }

        .security-status {
          display: flex;
          gap: 12px;
          align-items: center;
          padding: 14px;
          background: #eef9f2;
          color: #078d61;
          border-radius: 10px;
          margin-bottom: 16px;
        }

        .security-status p {
          margin: 4px 0 0;
          color: #718078;
          font-size: 12px;
        }

        .logout-btn {
          width: 100%;
          margin-top: 12px;
          background: #fff1f0;
          color: #d94c4c;
          border: 1px solid #ffdddd;
        }

        .logout-btn:hover {
          background: #ffe4e2;
        }

        .preference-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 13px 0;
          border-bottom: 1px solid #edf1ee;
        }

        .preference-row:last-child {
          border-bottom: none;
        }

        .preference-row h4 {
          margin: 0 0 5px;
          font-size: 13px;
        }

        .preference-row p {
          margin: 0;
          color: #829087;
          font-size: 11px;
          line-height: 1.5;
        }

        .toggle-switch {
          width: 43px;
          height: 24px;
          border: none;
          border-radius: 20px;
          padding: 3px;
          background: #cbd5cf;
          cursor: pointer;
          flex-shrink: 0;
          transition: 0.2s;
        }

        .toggle-switch span {
          display: block;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: white;
          transition: 0.2s;
        }

        .toggle-switch.active {
          background: #079866;
        }

        .toggle-switch.active span {
          transform: translateX(19px);
        }

        .privacy-note {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #75847b;
          background: #f5f8f6;
          padding: 11px;
          border-radius: 8px;
          font-size: 11px;
          margin-top: 14px;
        }

        .account-detail {
          padding: 12px 0;
          border-bottom: 1px solid #edf1ee;
        }

        .active-status {
          color: #079866;
        }

        .account-card .ghost-btn {
          margin-top: 17px;
        }

        .account-extra {
          padding: 12px;
          margin-top: 12px;
          background: #f5f8f6;
          border-radius: 9px;
          overflow-wrap: anywhere;
        }

        .account-extra p {
          font-size: 12px;
          margin: 7px 0;
        }

        .settings-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          background: rgba(5, 20, 14, 0.58);
        }

        .settings-modal {
          width: 100%;
          max-width: 460px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 25px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }

        .modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 22px;
        }

        .modal-header h2 {
          margin: 0 0 6px;
          font-size: 20px;
        }

        .modal-header p {
          margin: 0;
          color: #819087;
          font-size: 13px;
        }

        .modal-close {
          border: none;
          background: #f0f4f1;
          border-radius: 8px;
          padding: 7px;
          cursor: pointer;
        }

        .settings-modal form {
          display: grid;
          gap: 10px;
        }

        .settings-modal form label {
          font-size: 13px;
          font-weight: 600;
          margin-top: 7px;
        }

        .settings-modal form input {
          width: 100%;
          box-sizing: border-box;
          padding: 12px;
          border: 1px solid #dce7df;
          border-radius: 9px;
          outline: none;
        }

        .settings-modal form input:focus {
          border-color: #079866;
        }

        .local-save-note {
          color: #77867d;
          font-size: 11px;
          line-height: 1.5;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 12px;
        }

        .cancel-btn {
          background: #f1f4f2;
          border: none;
          color: #526258;
        }

        .save-btn {
          background: #079866;
          border: none;
          color: white;
        }

        .save-btn:hover {
          background: #067b53;
        }

        .password-info {
          text-align: center;
          padding: 15px 5px 25px;
          color: #078d61;
        }

        .password-info h3 {
          color: #172b24;
        }

        .password-info p {
          color: #718078;
          font-size: 13px;
          line-height: 1.7;
        }

        .full-btn {
          width: 100%;
        }

        @media (max-width: 750px) {
          .settings-grid {
            grid-template-columns: 1fr;
          }

          .settings-welcome {
            flex-wrap: wrap;
          }

          .settings-welcome .ghost-btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
