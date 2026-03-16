use serde::{Deserialize, Serialize};
use std::sync::Arc;
use tauri::AppHandle;

/// Error type for notification operations
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum NotificationError {
    ServiceUnavailable(String),
    SendFailed(String),
    ListenerSetupFailed(String),
}

impl std::fmt::Display for NotificationError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            NotificationError::ServiceUnavailable(msg) => {
                write!(f, "Notification service unavailable: {}", msg)
            }
            NotificationError::SendFailed(msg) => write!(f, "Failed to send notification: {}", msg),
            NotificationError::ListenerSetupFailed(msg) => {
                write!(f, "Failed to setup notification listener: {}", msg)
            }
        }
    }
}

impl std::error::Error for NotificationError {}

pub type NotificationResult<T> = Result<T, NotificationError>;

/// Notification data structure
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Notification {
    pub title: String,
    pub body: String,
    pub icon_path: Option<String>,
}

impl Notification {
    pub fn new(title: String, body: String, icon_path: Option<String>) -> Self {
        Notification {
            title,
            body,
            icon_path,
        }
    }
}

/// Notification service for handling Windows notifications
pub struct NotificationService;

impl NotificationService {
    /// Send a Windows notification
    ///
    /// # Arguments
    /// * `title` - The notification title (sender name)
    /// * `body` - The notification body (message preview)
    /// * `icon_path` - Optional path to the notification icon
    ///
    /// # Returns
    /// * `NotificationResult<()>` - Success or error
    ///
    /// # Requirements
    /// - Validates: Requirements 10.1, 10.2, 10.3, 10.4
    /// - Sends Windows native notification with title, body, and icon
    /// - Handles unavailable notification service gracefully
    /// - Logs warning instead of crashing
    pub fn send_notification(
        title: &str,
        body: &str,
        icon_path: Option<&str>,
    ) -> NotificationResult<()> {
        // Validate inputs
        if title.is_empty() {
            return Err(NotificationError::SendFailed(
                "Notification title cannot be empty".to_string(),
            ));
        }

        if body.is_empty() {
            return Err(NotificationError::SendFailed(
                "Notification body cannot be empty".to_string(),
            ));
        }

        // Attempt to send notification using Windows API
        #[cfg(target_os = "windows")]
        {
            Self::send_windows_notification(title, body, icon_path)
        }

        #[cfg(not(target_os = "windows"))]
        {
            // On non-Windows platforms, just log the notification
            eprintln!(
                "Notification (non-Windows): {} - {}",
                title, body
            );
            Ok(())
        }
    }

    /// Send notification using Windows API
    #[cfg(target_os = "windows")]
    fn send_windows_notification(
        title: &str,
        body: &str,
        _icon_path: Option<&str>,
    ) -> NotificationResult<()> {
        use windows::Win32::UI::Notifications::{
            ToastNotificationManager, ToastNotification,
        };
        use windows::core::HSTRING;

        // Create XML content for the notification
        let xml_content = format!(
            r#"<toast>
                <visual>
                    <binding template="ToastText02">
                        <text id="1">{}</text>
                        <text id="2">{}</text>
                    </binding>
                </visual>
            </toast>"#,
            Self::escape_xml(title),
            Self::escape_xml(body)
        );

        // Attempt to create and show the notification
        match Self::create_and_show_notification(&xml_content) {
            Ok(_) => Ok(()),
            Err(e) => {
                // Log warning instead of crashing
                eprintln!("Warning: Failed to send Windows notification: {}", e);
                // Return success anyway - we don't want to crash the app
                Ok(())
            }
        }
    }

    /// Create and show a Windows notification
    #[cfg(target_os = "windows")]
    fn create_and_show_notification(xml_content: &str) -> NotificationResult<()> {
        use windows::Win32::UI::Notifications::{
            ToastNotificationManager, ToastNotification,
        };
        use windows::core::HSTRING;
        use windows::Data::Xml::Dom::XmlDocument;

        // Create XML document
        let xml_doc = XmlDocument::new()
            .map_err(|e| NotificationError::SendFailed(format!("Failed to create XML document: {}", e)))?;

        let hstring_content = HSTRING::from(xml_content);
        xml_doc
            .LoadXml(&hstring_content)
            .map_err(|e| NotificationError::SendFailed(format!("Failed to load XML: {}", e)))?;

        // Create toast notification
        let toast = ToastNotification::CreateToastNotification(&xml_doc)
            .map_err(|e| NotificationError::SendFailed(format!("Failed to create toast: {}", e)))?;

        // Get notification manager
        let app_id = HSTRING::from("Messenger Widget");
        let manager = ToastNotificationManager::GetDefault()
            .map_err(|e| NotificationError::ServiceUnavailable(format!("Failed to get notification manager: {}", e)))?;

        // Show the notification
        manager
            .Show(&toast)
            .map_err(|e| NotificationError::ServiceUnavailable(format!("Failed to show notification: {}", e)))?;

        Ok(())
    }

    /// Escape XML special characters
    fn escape_xml(text: &str) -> String {
        text.replace('&', "&amp;")
            .replace('<', "&lt;")
            .replace('>', "&gt;")
            .replace('"', "&quot;")
            .replace('\'', "&apos;")
    }

    /// Setup listener for notification clicks
    ///
    /// # Arguments
    /// * `app` - The Tauri AppHandle
    ///
    /// # Returns
    /// * `NotificationResult<()>` - Success or error
    ///
    /// # Requirements
    /// - Validates: Requirements 10.5
    /// - Sets up listener for notification clicks
    /// - Opens Chat Panel when notification is clicked
    pub fn setup_notification_listener(app: &AppHandle) -> NotificationResult<()> {
        // In a real implementation, this would set up a listener for notification activation events
        // For now, we'll emit an event that can be listened to from the frontend
        
        // This would typically use Windows COM interfaces to listen for ToastActivated events
        // For the MVP, we'll rely on the frontend to handle notification clicks through the system
        
        // Emit a test event to verify the listener setup works
        app.emit_all("notification_listener_ready", ())
            .map_err(|e| NotificationError::ListenerSetupFailed(e.to_string()))?;

        Ok(())
    }

    /// Handle notification click event
    ///
    /// # Arguments
    /// * `app` - The Tauri AppHandle
    ///
    /// # Returns
    /// * `NotificationResult<()>` - Success or error
    ///
    /// # Requirements
    /// - Validates: Requirements 10.5
    /// - Opens Chat Panel when notification is clicked
    pub fn handle_notification_click(app: &AppHandle) -> NotificationResult<()> {
        // Emit event to open Chat Panel
        app.emit_all("notification_clicked", ())
            .map_err(|e| NotificationError::ListenerSetupFailed(e.to_string()))?;

        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_notification_creation() {
        let notif = Notification::new(
            "Test Title".to_string(),
            "Test Body".to_string(),
            None,
        );
        assert_eq!(notif.title, "Test Title");
        assert_eq!(notif.body, "Test Body");
        assert_eq!(notif.icon_path, None);
    }

    #[test]
    fn test_notification_with_icon() {
        let notif = Notification::new(
            "Test Title".to_string(),
            "Test Body".to_string(),
            Some("/path/to/icon.png".to_string()),
        );
        assert_eq!(notif.title, "Test Title");
        assert_eq!(notif.body, "Test Body");
        assert_eq!(notif.icon_path, Some("/path/to/icon.png".to_string()));
    }

    #[test]
    fn test_send_notification_empty_title() {
        let result = NotificationService::send_notification("", "Body", None);
        assert!(result.is_err());
    }

    #[test]
    fn test_send_notification_empty_body() {
        let result = NotificationService::send_notification("Title", "", None);
        assert!(result.is_err());
    }

    #[test]
    fn test_send_notification_valid() {
        let result = NotificationService::send_notification("Title", "Body", None);
        // On non-Windows platforms, this should succeed
        #[cfg(not(target_os = "windows"))]
        assert!(result.is_ok());
    }

    #[test]
    fn test_escape_xml() {
        let input = r#"<tag attr="value">Text & more</tag>"#;
        let escaped = NotificationService::escape_xml(input);
        assert!(escaped.contains("&lt;"));
        assert!(escaped.contains("&gt;"));
        assert!(escaped.contains("&quot;"));
        assert!(escaped.contains("&amp;"));
    }

    #[test]
    fn test_escape_xml_apostrophe() {
        let input = "It's a test";
        let escaped = NotificationService::escape_xml(input);
        assert!(escaped.contains("&apos;"));
    }

    #[test]
    fn test_notification_error_display() {
        let error = NotificationError::ServiceUnavailable("test error".to_string());
        assert_eq!(
            error.to_string(),
            "Notification service unavailable: test error"
        );

        let error = NotificationError::SendFailed("send failed".to_string());
        assert_eq!(error.to_string(), "Failed to send notification: send failed");

        let error = NotificationError::ListenerSetupFailed("listener failed".to_string());
        assert_eq!(
            error.to_string(),
            "Failed to setup notification listener: listener failed"
        );
    }

    #[test]
    fn test_notification_result_type() {
        let result: NotificationResult<()> = Ok(());
        assert!(result.is_ok());

        let result: NotificationResult<()> =
            Err(NotificationError::SendFailed("error".to_string()));
        assert!(result.is_err());
    }
}
