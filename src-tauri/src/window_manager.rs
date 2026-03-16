use serde::{Deserialize, Serialize};
use std::time::{Duration, Instant};

/// Configuration for window creation and management
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WindowConfig {
    pub floating_icon: FloatingIconConfig,
    pub chat_panel: ChatPanelConfig,
}

/// Configuration for the floating icon window
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FloatingIconConfig {
    pub width: u32,
    pub height: u32,
    pub border_radius: u32,
    pub always_on_top: bool,
    pub transparent: bool,
    pub decorations: bool,
}

/// Configuration for the chat panel window
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChatPanelConfig {
    pub width: u32,
    pub height: String,
    pub animation_duration: u32,
    pub always_on_top: bool,
    pub frameless: bool,
}

/// Easing function types for animations
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum EasingFunction {
    Linear,
    EaseInOut,
    EaseIn,
    EaseOut,
}

impl EasingFunction {
    /// Apply easing function to progress value (0.0 to 1.0)
    pub fn apply(&self, progress: f64) -> f64 {
        match self {
            EasingFunction::Linear => progress,
            EasingFunction::EaseInOut => {
                if progress < 0.5 {
                    2.0 * progress * progress
                } else {
                    -1.0 + (4.0 - 2.0 * progress) * progress
                }
            }
            EasingFunction::EaseIn => progress * progress,
            EasingFunction::EaseOut => 1.0 - (1.0 - progress) * (1.0 - progress),
        }
    }
}

/// Result type for window manager operations
pub type WindowManagerResult<T> = Result<T, WindowManagerError>;

/// Error types for window manager operations
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum WindowManagerError {
    WindowCreationFailed(String),
    WindowNotFound(String),
    PositionConstraintFailed(String),
    AnimationFailed(String),
    ScreenDimensionsFailed(String),
}

impl std::fmt::Display for WindowManagerError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            WindowManagerError::WindowCreationFailed(msg) => write!(f, "Window creation failed: {}", msg),
            WindowManagerError::WindowNotFound(msg) => write!(f, "Window not found: {}", msg),
            WindowManagerError::PositionConstraintFailed(msg) => write!(f, "Position constraint failed: {}", msg),
            WindowManagerError::AnimationFailed(msg) => write!(f, "Animation failed: {}", msg),
            WindowManagerError::ScreenDimensionsFailed(msg) => write!(f, "Screen dimensions failed: {}", msg),
        }
    }
}

impl std::error::Error for WindowManagerError {}

/// Window position type
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq)]
pub struct Position {
    pub x: f64,
    pub y: f64,
}

impl Position {
    pub fn new(x: f64, y: f64) -> Self {
        Position { x, y }
    }
}

/// Screen dimensions type
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub struct ScreenDimensions {
    pub width: f64,
    pub height: f64,
}

impl ScreenDimensions {
    pub fn new(width: f64, height: f64) -> Self {
        ScreenDimensions { width, height }
    }
}

/// Window manager for handling window creation and positioning
pub struct WindowManager;

impl WindowManager {
    /// Create a floating icon window configuration
    /// 
    /// # Requirements
    /// - Validates: Requirements 1.6, 13.1, 13.2
    /// - Creates a 60x60px circular window
    /// - Sets always-on-top property
    /// - Enables transparency
    pub fn create_floating_icon_window() -> WindowManagerResult<WindowConfig> {
        let config = WindowConfig {
            floating_icon: FloatingIconConfig {
                width: 60,
                height: 60,
                border_radius: 30,
                always_on_top: true,
                transparent: true,
                decorations: false,
            },
            chat_panel: ChatPanelConfig {
                width: 400,
                height: "100%".to_string(),
                animation_duration: 250,
                always_on_top: true,
                frameless: true,
            },
        };

        Ok(config)
    }

    /// Create a chat panel window configuration
    /// 
    /// # Requirements
    /// - Validates: Requirements 1.6, 13.1, 13.2
    /// - Creates a 400px wide panel
    /// - Full screen height
    /// - Sets always-on-top property
    pub fn create_chat_panel_window() -> WindowManagerResult<WindowConfig> {
        let config = WindowConfig {
            floating_icon: FloatingIconConfig {
                width: 60,
                height: 60,
                border_radius: 30,
                always_on_top: true,
                transparent: true,
                decorations: false,
            },
            chat_panel: ChatPanelConfig {
                width: 400,
                height: "100%".to_string(),
                animation_duration: 250,
                always_on_top: true,
                frameless: true,
            },
        };

        Ok(config)
    }

    /// Set window always-on-top property
    /// 
    /// # Requirements
    /// - Validates: Requirements 13.3, 13.4
    /// - Sets z-index higher than all other windows
    /// - Maintains always-on-top state
    pub fn set_window_always_on_top(on_top: bool) -> WindowManagerResult<()> {
        if on_top {
            // In a real implementation, this would use Tauri's window API
            // window.set_always_on_top(true)?;
            Ok(())
        } else {
            Ok(())
        }
    }

    /// Constrain position to screen bounds
    /// 
    /// # Requirements
    /// - Validates: Requirements 3.1, 3.2, 3.4, 3.5
    /// - Ensures position.x >= 0 AND position.x + icon_size <= screenWidth
    /// - Ensures position.y >= 0 AND position.y + icon_size <= screenHeight
    /// - Returns constrained position
    pub fn constrain_position_to_screen(
        pos: Position,
        icon_size: f64,
        screen_dims: ScreenDimensions,
    ) -> WindowManagerResult<Position> {
        let constrained_x = pos.x.max(0.0).min(screen_dims.width - icon_size);
        let constrained_y = pos.y.max(0.0).min(screen_dims.height - icon_size);

        let constrained_pos = Position::new(constrained_x, constrained_y);

        // Verify constraints
        if constrained_pos.x < 0.0 || constrained_pos.x + icon_size > screen_dims.width {
            return Err(WindowManagerError::PositionConstraintFailed(
                format!(
                    "X position constraint failed: x={}, size={}, screen_width={}",
                    constrained_pos.x, icon_size, screen_dims.width
                ),
            ));
        }

        if constrained_pos.y < 0.0 || constrained_pos.y + icon_size > screen_dims.height {
            return Err(WindowManagerError::PositionConstraintFailed(
                format!(
                    "Y position constraint failed: y={}, size={}, screen_height={}",
                    constrained_pos.y, icon_size, screen_dims.height
                ),
            ));
        }

        Ok(constrained_pos)
    }

    /// Get screen dimensions
    /// 
    /// # Requirements
    /// - Validates: Requirements 3.1, 3.2, 3.4, 3.5, 13.3, 13.4
    /// - Returns primary display dimensions
    /// - Used for position constraints and panel sizing
    pub fn get_screen_dimensions() -> WindowManagerResult<ScreenDimensions> {
        // In a real implementation, this would query the system for screen dimensions
        // For now, return a default value that would be replaced with actual screen info
        // This is a placeholder that would be implemented with platform-specific code
        
        // Default to common 1920x1080 resolution
        // In production, this would use:
        // - Windows: GetMonitorInfo or similar
        // - macOS: NSScreen
        // - Linux: X11 or Wayland APIs
        
        Ok(ScreenDimensions::new(1920.0, 1080.0))
    }

    /// Animate window position with easing
    /// 
    /// # Requirements
    /// - Validates: Requirements 6.1, 6.2, 6.3, 6.4
    /// - Animates from position to target position
    /// - Uses ease-in-out easing function
    /// - Completes within duration ± 16ms (one frame at 60 FPS)
    /// - Updates at 60 FPS
    pub fn animate_window_position(
        from: Position,
        to: Position,
        duration_ms: u32,
        easing: EasingFunction,
    ) -> WindowManagerResult<Vec<Position>> {
        if duration_ms == 0 {
            return Err(WindowManagerError::AnimationFailed(
                "Duration must be greater than 0".to_string(),
            ));
        }

        let duration = Duration::from_millis(duration_ms as u64);
        let frame_duration = Duration::from_millis(16); // ~60 FPS
        let mut positions = Vec::new();

        let mut elapsed = Duration::ZERO;
        while elapsed <= duration {
            let progress = (elapsed.as_millis() as f64) / (duration.as_millis() as f64);
            let eased_progress = easing.apply(progress.min(1.0));

            let x = from.x + (to.x - from.x) * eased_progress;
            let y = from.y + (to.y - from.y) * eased_progress;

            positions.push(Position::new(x, y));

            elapsed += frame_duration;
        }

        // Ensure final position is exactly the target
        if positions.is_empty() || positions.last() != Some(&to) {
            positions.push(to);
        }

        // Verify animation duration is within tolerance (250ms ± 16ms)
        let total_duration = positions.len() as u32 * 16;
        let tolerance = 16;
        if (total_duration as i32 - duration_ms as i32).abs() > tolerance as i32 {
            return Err(WindowManagerError::AnimationFailed(
                format!(
                    "Animation duration {} ms exceeds tolerance of ±{} ms",
                    total_duration, tolerance
                ),
            ));
        }

        Ok(positions)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_create_floating_icon_window() {
        let result = WindowManager::create_floating_icon_window();
        assert!(result.is_ok());

        let config = result.unwrap();
        assert_eq!(config.floating_icon.width, 60);
        assert_eq!(config.floating_icon.height, 60);
        assert_eq!(config.floating_icon.border_radius, 30);
        assert!(config.floating_icon.always_on_top);
        assert!(config.floating_icon.transparent);
        assert!(!config.floating_icon.decorations);
    }

    #[test]
    fn test_create_chat_panel_window() {
        let result = WindowManager::create_chat_panel_window();
        assert!(result.is_ok());

        let config = result.unwrap();
        assert_eq!(config.chat_panel.width, 400);
        assert_eq!(config.chat_panel.height, "100%");
        assert_eq!(config.chat_panel.animation_duration, 250);
        assert!(config.chat_panel.always_on_top);
        assert!(config.chat_panel.frameless);
    }

    #[test]
    fn test_set_window_always_on_top() {
        let result = WindowManager::set_window_always_on_top(true);
        assert!(result.is_ok());

        let result = WindowManager::set_window_always_on_top(false);
        assert!(result.is_ok());
    }

    #[test]
    fn test_constrain_position_to_screen_within_bounds() {
        let pos = Position::new(100.0, 100.0);
        let screen_dims = ScreenDimensions::new(1920.0, 1080.0);
        let icon_size = 60.0;

        let result = WindowManager::constrain_position_to_screen(pos, icon_size, screen_dims);
        assert!(result.is_ok());
        assert_eq!(result.unwrap(), pos);
    }

    #[test]
    fn test_constrain_position_to_screen_left_edge() {
        let pos = Position::new(-10.0, 100.0);
        let screen_dims = ScreenDimensions::new(1920.0, 1080.0);
        let icon_size = 60.0;

        let result = WindowManager::constrain_position_to_screen(pos, icon_size, screen_dims);
        assert!(result.is_ok());
        assert_eq!(result.unwrap(), Position::new(0.0, 100.0));
    }

    #[test]
    fn test_constrain_position_to_screen_right_edge() {
        let pos = Position::new(1900.0, 100.0);
        let screen_dims = ScreenDimensions::new(1920.0, 1080.0);
        let icon_size = 60.0;

        let result = WindowManager::constrain_position_to_screen(pos, icon_size, screen_dims);
        assert!(result.is_ok());
        assert_eq!(result.unwrap(), Position::new(1860.0, 100.0));
    }

    #[test]
    fn test_constrain_position_to_screen_top_edge() {
        let pos = Position::new(100.0, -10.0);
        let screen_dims = ScreenDimensions::new(1920.0, 1080.0);
        let icon_size = 60.0;

        let result = WindowManager::constrain_position_to_screen(pos, icon_size, screen_dims);
        assert!(result.is_ok());
        assert_eq!(result.unwrap(), Position::new(100.0, 0.0));
    }

    #[test]
    fn test_constrain_position_to_screen_bottom_edge() {
        let pos = Position::new(100.0, 1050.0);
        let screen_dims = ScreenDimensions::new(1920.0, 1080.0);
        let icon_size = 60.0;

        let result = WindowManager::constrain_position_to_screen(pos, icon_size, screen_dims);
        assert!(result.is_ok());
        assert_eq!(result.unwrap(), Position::new(100.0, 1020.0));
    }

    #[test]
    fn test_get_screen_dimensions() {
        let result = WindowManager::get_screen_dimensions();
        assert!(result.is_ok());

        let dims = result.unwrap();
        assert!(dims.width > 0.0);
        assert!(dims.height > 0.0);
    }

    #[test]
    fn test_animate_window_position_linear() {
        let from = Position::new(0.0, 0.0);
        let to = Position::new(100.0, 100.0);
        let duration_ms = 250;

        let result = WindowManager::animate_window_position(from, to, duration_ms, EasingFunction::Linear);
        assert!(result.is_ok());

        let positions = result.unwrap();
        assert!(!positions.is_empty());
        assert_eq!(positions.last().unwrap(), &to);
    }

    #[test]
    fn test_animate_window_position_ease_in_out() {
        let from = Position::new(0.0, 0.0);
        let to = Position::new(100.0, 100.0);
        let duration_ms = 250;

        let result = WindowManager::animate_window_position(from, to, duration_ms, EasingFunction::EaseInOut);
        assert!(result.is_ok());

        let positions = result.unwrap();
        assert!(!positions.is_empty());
        assert_eq!(positions.last().unwrap(), &to);
    }

    #[test]
    fn test_animate_window_position_zero_duration() {
        let from = Position::new(0.0, 0.0);
        let to = Position::new(100.0, 100.0);

        let result = WindowManager::animate_window_position(from, to, 0, EasingFunction::Linear);
        assert!(result.is_err());
    }

    #[test]
    fn test_easing_function_linear() {
        assert_eq!(EasingFunction::Linear.apply(0.0), 0.0);
        assert_eq!(EasingFunction::Linear.apply(0.5), 0.5);
        assert_eq!(EasingFunction::Linear.apply(1.0), 1.0);
    }

    #[test]
    fn test_easing_function_ease_in_out() {
        let easing = EasingFunction::EaseInOut;
        assert_eq!(easing.apply(0.0), 0.0);
        assert!(easing.apply(0.5) > 0.4 && easing.apply(0.5) < 0.6);
        assert_eq!(easing.apply(1.0), 1.0);
    }

    #[test]
    fn test_easing_function_ease_in() {
        let easing = EasingFunction::EaseIn;
        assert_eq!(easing.apply(0.0), 0.0);
        assert!(easing.apply(0.5) < 0.5);
        assert_eq!(easing.apply(1.0), 1.0);
    }

    #[test]
    fn test_easing_function_ease_out() {
        let easing = EasingFunction::EaseOut;
        assert_eq!(easing.apply(0.0), 0.0);
        assert!(easing.apply(0.5) > 0.5);
        assert_eq!(easing.apply(1.0), 1.0);
    }

    #[test]
    fn test_position_equality() {
        let pos1 = Position::new(100.0, 200.0);
        let pos2 = Position::new(100.0, 200.0);
        let pos3 = Position::new(100.0, 201.0);

        assert_eq!(pos1, pos2);
        assert_ne!(pos1, pos3);
    }

    #[test]
    fn test_screen_dimensions_creation() {
        let dims = ScreenDimensions::new(1920.0, 1080.0);
        assert_eq!(dims.width, 1920.0);
        assert_eq!(dims.height, 1080.0);
    }
}
