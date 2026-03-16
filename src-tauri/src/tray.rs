use tauri::{
    AppHandle, CustomMenuItem, SystemTray, SystemTrayEvent, SystemTrayMenu,
    SystemTrayMenuItem,
};

/// Error type for tray operations
#[derive(Debug)]
pub enum TrayError {
    TraySetupFailed(String),
    MenuUpdateFailed(String),
}

impl std::fmt::Display for TrayError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            TrayError::TraySetupFailed(msg) => write!(f, "Tray setup failed: {}", msg),
            TrayError::MenuUpdateFailed(msg) => write!(f, "Menu update failed: {}", msg),
        }
    }
}

impl std::error::Error for TrayError {}

pub type TrayResult<T> = Result<T, TrayError>;

/// Setup the system tray with menu items
///
/// Creates a system tray icon with a context menu containing:
/// - "Open Messenger" - Opens the Chat Panel
/// - "Settings" - Opens the settings interface
/// - Separator
/// - "Quit" - Closes the application
///
/// # Arguments
/// * `app` - The Tauri AppHandle
///
/// # Returns
/// * `TrayResult<()>` - Success or error
pub fn setup_tray(app: &AppHandle) -> TrayResult<()> {
    let open_messenger = CustomMenuItem::new("open_messenger", "Open Messenger");
    let settings = CustomMenuItem::new("settings", "Settings");
    let quit = CustomMenuItem::new("quit", "Quit");

    let tray_menu = SystemTrayMenu::new()
        .add_item(open_messenger)
        .add_item(settings)
        .add_native_item(SystemTrayMenuItem::Separator)
        .add_item(quit);

    let system_tray = SystemTray::new().with_menu(tray_menu);

    system_tray
        .build(app)
        .map_err(|e| TrayError::TraySetupFailed(e.to_string()))?;

    Ok(())
}

/// Handle system tray events
///
/// Processes tray menu item clicks:
/// - "open_messenger" - Emits event to open Chat Panel
/// - "settings" - Emits event to open settings
/// - "quit" - Closes the application
///
/// # Arguments
/// * `event` - The SystemTrayEvent to handle
/// * `app` - The Tauri AppHandle
///
/// # Returns
/// * `TrayResult<()>` - Success or error
pub fn handle_tray_event(event: SystemTrayEvent, app: &AppHandle) -> TrayResult<()> {
    match event {
        SystemTrayEvent::MenuItemClick { id, .. } => {
            match id.as_str() {
                "open_messenger" => {
                    // Emit event to open Chat Panel
                    app.emit_all("tray_open_messenger", ())
                        .map_err(|e| TrayError::MenuUpdateFailed(e.to_string()))?;
                }
                "settings" => {
                    // Emit event to open settings
                    app.emit_all("tray_open_settings", ())
                        .map_err(|e| TrayError::MenuUpdateFailed(e.to_string()))?;
                }
                "quit" => {
                    // Close the application
                    std::process::exit(0);
                }
                _ => {}
            }
        }
        _ => {}
    }

    Ok(())
}

/// Update the tray menu with unread count
///
/// Updates the "Open Messenger" menu item to display the current unread count.
/// If unread_count is 0, displays "Open Messenger".
/// If unread_count > 0, displays "Open Messenger (N)" where N is the count.
///
/// # Arguments
/// * `app` - The Tauri AppHandle
/// * `unread_count` - The current unread message count
///
/// # Returns
/// * `TrayResult<()>` - Success or error
pub fn update_tray_menu(app: &AppHandle, unread_count: u32) -> TrayResult<()> {
    let label = if unread_count > 0 {
        format!("Open Messenger ({})", unread_count)
    } else {
        "Open Messenger".to_string()
    };

    let open_messenger = CustomMenuItem::new("open_messenger", label);
    let settings = CustomMenuItem::new("settings", "Settings");
    let quit = CustomMenuItem::new("quit", "Quit");

    let tray_menu = SystemTrayMenu::new()
        .add_item(open_messenger)
        .add_item(settings)
        .add_native_item(SystemTrayMenuItem::Separator)
        .add_item(quit);

    app.tray_handle()
        .set_menu(tray_menu)
        .map_err(|e| TrayError::MenuUpdateFailed(e.to_string()))?;

    Ok(())
}


#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_tray_error_display() {
        let error = TrayError::TraySetupFailed("test error".to_string());
        assert_eq!(error.to_string(), "Tray setup failed: test error");

        let error = TrayError::MenuUpdateFailed("update failed".to_string());
        assert_eq!(error.to_string(), "Menu update failed: update failed");
    }

    #[test]
    fn test_tray_result_type() {
        let result: TrayResult<()> = Ok(());
        assert!(result.is_ok());

        let result: TrayResult<()> = Err(TrayError::TraySetupFailed("error".to_string()));
        assert!(result.is_err());
    }

    #[test]
    fn test_menu_label_with_zero_unread() {
        let unread_count = 0;
        let label = if unread_count > 0 {
            format!("Open Messenger ({})", unread_count)
        } else {
            "Open Messenger".to_string()
        };
        assert_eq!(label, "Open Messenger");
    }

    #[test]
    fn test_menu_label_with_unread_count() {
        let unread_count = 5;
        let label = if unread_count > 0 {
            format!("Open Messenger ({})", unread_count)
        } else {
            "Open Messenger".to_string()
        };
        assert_eq!(label, "Open Messenger (5)");
    }

    #[test]
    fn test_menu_label_with_large_unread_count() {
        let unread_count = 999;
        let label = if unread_count > 0 {
            format!("Open Messenger ({})", unread_count)
        } else {
            "Open Messenger".to_string()
        };
        assert_eq!(label, "Open Messenger (999)");
    }
}
