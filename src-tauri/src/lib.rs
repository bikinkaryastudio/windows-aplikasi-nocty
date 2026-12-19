use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_log::Builder::default().build())
    .setup(|app| {
      // Apply native Windows vibrancy (Mica / Acrylic) on the main window.
      // Safe fallback: if running on non-Windows, an older Windows version, or
      // the `window-vibrancy` crate is unavailable, the window simply keeps its
      // CSS backdrop-filter glass (see src/styles/liquid-glass.css).
      #[cfg(target_os = "windows")]
      {
        let handle = app.handle();
        if let Some(window) = handle.get_window("main") {
          let _ = window_vibrancy::apply_mica(&window, window_vibrancy::MicaTheme::Default)
            .or_else(|_| window_vibrancy::apply_acrylic(&window, window_vibrancy::AcrylicTheme::Dark))
            .map_err(|err| {
              log::warn!("Native window vibrancy unavailable, falling back to CSS glass: {}", err);
            });
        }
      }

      Ok(())
    })
    .invoke_handler(tauri::generate_handler![
      set_notch_visible,
      set_notch_click_through
    ])
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}

/// Show or hide the dynamic-island style `notch` window.
#[tauri::command]
fn set_notch_visible(app: tauri::AppHandle, visible: bool) -> tauri::Result<()> {
  if let Some(window) = app.get_window("notch") {
    window.set_visible(visible)?;
  }
  Ok(())
}

/// Enable/disable click-through on the `notch` window (ignores cursor events
/// so clicks pass to the main window beneath it).
#[tauri::command]
fn set_notch_click_through(app: tauri::AppHandle, ignore: bool) -> tauri::Result<()> {
  if let Some(window) = app.get_window("notch") {
    window.set_ignore_cursor_events(ignore)?;
  }
  Ok(())
}
