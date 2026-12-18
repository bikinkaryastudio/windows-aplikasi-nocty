use tauri::Manager;
use tauri_plugin_log::LoggerBuilder;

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
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
