use messenger_widget_desktop_tauri::{
    tray, ipc_commands::{invoke_open_panel, invoke_update_unread_count, invoke_set_window_position},
};

fn main() {
    println!("Messenger Widget Desktop - Tauri Backend");
    
    // Build the Tauri app with IPC command handlers
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            invoke_open_panel,
            invoke_update_unread_count,
            invoke_set_window_position,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
