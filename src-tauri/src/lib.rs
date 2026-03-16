pub mod window_manager;
pub mod tray;
pub mod notification_service;
pub mod ipc_commands;

pub use window_manager::{
    WindowManager, WindowConfig, FloatingIconConfig, ChatPanelConfig,
    EasingFunction, WindowManagerError, WindowManagerResult,
    Position, ScreenDimensions,
};

pub use tray::{
    setup_tray, handle_tray_event, update_tray_menu,
    TrayError, TrayResult,
};

pub use notification_service::{
    NotificationService, Notification, NotificationError, NotificationResult,
};

pub use ipc_commands::{
    invoke_open_panel, invoke_update_unread_count, invoke_set_window_position,
    IpcResponse, OpenPanelRequest, UpdateUnreadCountRequest, SetWindowPositionRequest,
};
