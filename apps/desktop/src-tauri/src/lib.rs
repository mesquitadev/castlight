use tauri::Manager;
use std::process::{Command, Child};
use std::sync::Mutex;

struct SidecarState(Mutex<Option<Child>>);

#[tauri::command]
fn get_sidecar_port() -> u16 {
    3100
}

fn start_sidecar(resource_dir: std::path::PathBuf) -> Option<Child> {
    if cfg!(debug_assertions) {
        println!("[tauri] dev mode — sidecar managed externally");
        return None;
    }

    let sidecar_path = tauri::utils::platform::current_exe()
        .ok()
        .and_then(|path| path.parent().map(|p| p.to_path_buf()))
        .map(|mut path| {
            #[cfg(target_os = "macos")]
            path.push("castlight-sidecar");
            #[cfg(target_os = "windows")]
            path.push("castlight-sidecar.exe");
            #[cfg(target_os = "linux")]
            path.push("castlight-sidecar");
            path
        });

    // Resolve bundled resource paths
    let bibles_dir = resource_dir.join("_up_/_up_/_up_/assets/bibles");
    let public_dir = resource_dir.join("_up_/_up_/_up_/apps/sidecar/public");

    println!("[tauri] resource_dir: {:?}", resource_dir);
    println!("[tauri] bibles_dir: {:?}", bibles_dir);
    println!("[tauri] public_dir: {:?}", public_dir);

    match sidecar_path {
        Some(path) => {
            let child = Command::new(&path)
                .env("CASTLIGHT_BIBLES_DIR", &bibles_dir)
                .env("CASTLIGHT_PUBLIC_DIR", &public_dir)
                .spawn()
                .ok();
            if child.is_some() {
                println!("[tauri] sidecar started at {:?}", path);
            }
            child
        }
        None => {
            eprintln!("[tauri] failed to find sidecar binary path");
            None
        }
    }
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let resource_dir = app.path().resource_dir()
                .expect("failed to resolve resource dir");
            let child = start_sidecar(resource_dir);
            app.manage(SidecarState(Mutex::new(child)));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_sidecar_port])
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::Destroyed = event {
                let state = window.state::<SidecarState>();
                if let Ok(mut child) = state.0.lock() {
                    if let Some(ref mut c) = *child {
                        let _ = c.kill();
                        println!("[tauri] sidecar stopped");
                    }
                }; // Semicolon fixes lifetime issue
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running castlight");
}
