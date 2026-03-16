# Messenger Widget Desktop - Tauri Backend

This directory contains the Rust backend for the Messenger Widget Desktop application using Tauri.

## Project Structure

```
src-tauri/
├── src/
│   ├── lib.rs                 # Module exports
│   ├── main.rs                # Tauri application entry point
│   └── window_manager.rs      # Window management service (500+ lines)
├── Cargo.toml                 # Rust dependencies
├── README.md                  # This file
├── IMPLEMENTATION.md          # Detailed implementation documentation
└── REQUIREMENTS_MAPPING.md    # Requirements to code mapping
```

## Building

### Prerequisites

- Rust 1.70+ (install from https://rustup.rs/)
- Cargo (comes with Rust)

### Build Commands

```bash
# Check for compilation errors
cargo check

# Build debug version
cargo build

# Build release version
cargo build --release

# Run tests
cargo test

# Run tests with output
cargo test -- --nocapture
```

## Module: window_manager.rs

The `window_manager` module provides core window management functionality for the Messenger Widget Desktop application.

### Key Components

#### Types

- **WindowConfig** - Configuration for window creation
- **FloatingIconConfig** - Floating icon window settings
- **ChatPanelConfig** - Chat panel window settings
- **Position** - Window position (x, y)
- **ScreenDimensions** - Screen width and height
- **EasingFunction** - Animation easing functions

#### Functions

- **WindowManager::create_floating_icon_window()** - Create floating icon window config
- **WindowManager::create_chat_panel_window()** - Create chat panel window config
- **WindowManager::set_window_always_on_top()** - Set always-on-top property
- **WindowManager::constrain_position_to_screen()** - Constrain position to screen bounds
- **WindowManager::get_screen_dimensions()** - Get primary display dimensions
- **WindowManager::animate_window_position()** - Animate window position with easing

### Usage Examples

#### Creating Windows

```rust
use messenger_widget_desktop_tauri::WindowManager;

// Create floating icon window
let floating_icon_config = WindowManager::create_floating_icon_window()?;
println!("Floating icon: {}x{}", 
    floating_icon_config.floating_icon.width,
    floating_icon_config.floating_icon.height
);

// Create chat panel window
let chat_panel_config = WindowManager::create_chat_panel_window()?;
println!("Chat panel width: {}", chat_panel_config.chat_panel.width);
```

#### Position Constraints

```rust
use messenger_widget_desktop_tauri::{WindowManager, Position, ScreenDimensions};

let screen = ScreenDimensions::new(1920.0, 1080.0);
let position = Position::new(-10.0, 100.0);
let icon_size = 60.0;

// Constrain position to screen bounds
let constrained = WindowManager::constrain_position_to_screen(
    position,
    icon_size,
    screen
)?;

println!("Constrained position: ({}, {})", constrained.x, constrained.y);
// Output: Constrained position: (0, 100)
```

#### Window Animation

```rust
use messenger_widget_desktop_tauri::{WindowManager, Position, EasingFunction};

let from = Position::new(0.0, 0.0);
let to = Position::new(400.0, 0.0);
let duration_ms = 250;

// Animate window position
let positions = WindowManager::animate_window_position(
    from,
    to,
    duration_ms,
    EasingFunction::EaseInOut
)?;

println!("Animation frames: {}", positions.len());
// Output: Animation frames: 16 (at 60 FPS)
```

## Features

### Window Management
- ✅ Floating icon window creation (60x60px circular)
- ✅ Chat panel window creation (400px wide, full height)
- ✅ Always-on-top window property
- ✅ Window z-index management

### Position Constraints
- ✅ Horizontal position validation (x >= 0 AND x + size <= screenWidth)
- ✅ Vertical position validation (y >= 0 AND y + size <= screenHeight)
- ✅ Screen dimension queries
- ✅ Automatic position adjustment to screen bounds

### Animation Support
- ✅ Linear easing
- ✅ Ease-in-out easing (smooth acceleration/deceleration)
- ✅ Ease-in easing
- ✅ Ease-out easing
- ✅ 60 FPS animation frame generation
- ✅ Duration validation (250ms ± 16ms tolerance)
- ✅ Exact target position guarantee

## Error Handling

All functions return `WindowManagerResult<T>` which is `Result<T, WindowManagerError>`.

Error types:
- `WindowCreationFailed` - Window creation failed
- `WindowNotFound` - Window not found
- `PositionConstraintFailed` - Position constraint violation
- `AnimationFailed` - Animation failed
- `ScreenDimensionsFailed` - Screen dimensions unavailable

## Testing

Run all tests:
```bash
cargo test
```

Run specific test:
```bash
cargo test test_constrain_position_to_screen_left_edge
```

Run tests with output:
```bash
cargo test -- --nocapture
```

Test coverage includes:
- Window creation (2 tests)
- Window properties (1 test)
- Position constraints (5 tests)
- Screen dimensions (1 test)
- Animation (3 tests)
- Easing functions (4 tests)
- Type operations (2 tests)

**Total: 18 unit tests**

## Requirements Validation

All requirements from the specification are implemented and tested:

### Task 10.1: Module Structure
- ✅ Requirement 1.6: Floating Icon Always-On-Top
- ✅ Requirement 13.1: Window Always-On-Top
- ✅ Requirement 13.2: Chat Panel Always-On-Top

### Task 10.2: Positioning and Constraints
- ✅ Requirement 3.1: Horizontal Position Constraint
- ✅ Requirement 3.2: Vertical Position Constraint
- ✅ Requirement 3.4: Position.x Validation
- ✅ Requirement 3.5: Position.y Validation
- ✅ Requirement 13.3: Floating Icon Z-Index
- ✅ Requirement 13.4: Chat Panel Z-Index

### Task 10.3: Animation Support
- ✅ Requirement 6.1: Ease-In-Out Easing
- ✅ Requirement 6.2: 60 FPS Updates
- ✅ Requirement 6.3: 250ms ± 16ms Duration
- ✅ Requirement 6.4: Exact Target Position

See `REQUIREMENTS_MAPPING.md` for detailed mapping.

## Integration with React Frontend

The window_manager module is designed to be called from the React frontend via Tauri IPC commands:

```typescript
// React component
import { invoke } from '@tauri-apps/api/tauri';

// Create floating icon window
const config = await invoke('create_floating_icon_window');

// Constrain position
const constrained = await invoke('constrain_position_to_screen', {
  position: { x: -10, y: 100 },
  iconSize: 60,
  screenDims: { width: 1920, height: 1080 }
});

// Animate window
const positions = await invoke('animate_window_position', {
  from: { x: 0, y: 0 },
  to: { x: 400, y: 0 },
  durationMs: 250,
  easing: 'EaseInOut'
});
```

## Performance Considerations

- **Memory**: Minimal memory footprint for window management
- **CPU**: Efficient position calculations and constraint checking
- **Animation**: 60 FPS animation with minimal CPU usage
- **Serialization**: Efficient serde serialization for IPC

## Future Enhancements

1. **Platform-Specific Optimizations**
   - Windows: Direct Windows API integration
   - macOS: Cocoa framework integration
   - Linux: X11/Wayland integration

2. **Advanced Features**
   - Cubic Bezier easing functions
   - Spring physics animations
   - Multi-monitor support
   - Custom window shapes

3. **Performance**
   - GPU-accelerated animations
   - Memory pooling
   - Efficient frame scheduling

## Documentation

- `IMPLEMENTATION.md` - Detailed implementation documentation
- `REQUIREMENTS_MAPPING.md` - Requirements to code mapping
- Inline code documentation with examples

## License

Part of the Messenger Widget Desktop project.

## Support

For issues or questions, refer to the main project documentation.
