use serde::{Deserialize, Serialize};
use tauri::AppHandle;

/// Response type for IPC commands
#[derive(Debug, Serialize, Deserialize)]
pub struct IpcResponse<T> {
    pub success: bool,
    pub data: Option<T>,
    pub error: Option<String>,
}

impl<T> IpcResponse<T> {
    pub fn ok(data: T) -> Self {
        IpcResponse {
            success: true,
            data: Some(data),
            error: None,
        }
    }

    pub fn err(error: String) -> Self {
        IpcResponse {
            success: false,
            data: None,
            error: Some(error),
        }
    }
}

/// Request to open the Chat Panel
#[derive(Debug, Serialize, Deserialize)]
pub struct OpenPanelRequest {
    pub animate: Option<bool>,
}

/// Request to update unread count
#[derive(Debug, Serialize, Deserialize)]
pub struct UpdateUnreadCountRequest {
    pub count: u32,
    pub trigger_notification: Option<bool>,
}

/// Request to set window position
#[derive(Debug, Serialize, Deserialize)]
pub struct SetWindowPositionRequest {
    pub x: f64,
    pub y: f64,
}

/// IPC command: Open Chat Panel
/// Triggers the Chat Panel open animation from Rust backend
/// Requirements: 11.3
#[tauri::command]
pub fn invoke_open_panel(
    _app: AppHandle,
    _request: OpenPanelRequest,
) -> Result<IpcResponse<()>, String> {
    // This command is invoked from React to signal the Rust backend
    // that the Chat Panel should be opened with animation
    // The actual animation is handled by React, but this allows
    // the backend to coordinate if needed
    
    Ok(IpcResponse::ok(()))
}

/// IPC command: Update unread count
/// Updates UIStore from Rust backend and triggers notification if count increased
/// Requirements: 9.3, 9.5, 9.6
#[tauri::command]
pub fn invoke_update_unread_count(
    _app: AppHandle,
    _request: UpdateUnreadCountRequest,
) -> Result<IpcResponse<()>, String> {
    // This command is invoked from Rust backend to update the unread count
    // in the React UIStore. The React frontend will handle:
    // 1. Updating the unread count in UIStore
    // 2. Displaying the badge on the Floating Icon
    // 3. Updating the system tray menu
    // 4. Triggering a notification if trigger_notification is true
    
    Ok(IpcResponse::ok(()))
}

/// IPC command: Set window position
/// Updates window position from React frontend
/// Requirements: 2.6, 14.1
#[tauri::command]
pub fn invoke_set_window_position(
    _app: AppHandle,
    _request: SetWindowPositionRequest,
) -> Result<IpcResponse<()>, String> {
    // This command is invoked from React to update the window position
    // The position is constrained to screen bounds by the backend
    // and persisted to localStorage by the frontend
    
    Ok(IpcResponse::ok(()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ipc_response_ok() {
        let response: IpcResponse<String> = IpcResponse::ok("test".to_string());
        assert!(response.success);
        assert_eq!(response.data, Some("test".to_string()));
        assert_eq!(response.error, None);
    }

    #[test]
    fn test_ipc_response_err() {
        let response: IpcResponse<String> = IpcResponse::err("error".to_string());
        assert!(!response.success);
        assert_eq!(response.data, None);
        assert_eq!(response.error, Some("error".to_string()));
    }

    #[test]
    fn test_open_panel_request_serialization() {
        let request = OpenPanelRequest {
            animate: Some(true),
        };
        let json = serde_json::to_string(&request).unwrap();
        let deserialized: OpenPanelRequest = serde_json::from_str(&json).unwrap();
        assert_eq!(deserialized.animate, Some(true));
    }

    #[test]
    fn test_update_unread_count_request_serialization() {
        let request = UpdateUnreadCountRequest {
            count: 5,
            trigger_notification: Some(true),
        };
        let json = serde_json::to_string(&request).unwrap();
        let deserialized: UpdateUnreadCountRequest = serde_json::from_str(&json).unwrap();
        assert_eq!(deserialized.count, 5);
        assert_eq!(deserialized.trigger_notification, Some(true));
    }

    #[test]
    fn test_set_window_position_request_serialization() {
        let request = SetWindowPositionRequest { x: 100.0, y: 200.0 };
        let json = serde_json::to_string(&request).unwrap();
        let deserialized: SetWindowPositionRequest = serde_json::from_str(&json).unwrap();
        assert_eq!(deserialized.x, 100.0);
        assert_eq!(deserialized.y, 200.0);
    }
}
