import { Toaster, toast } from "vetra-toast";

export function App() {
  const simulateUpload = () =>
    new Promise<string>((resolve) => {
      setTimeout(() => resolve("design-system.fig"), 1000);
    });

  return (
    <main className="shell">
      <Toaster position="top-right" theme="dark" duration={4000} visibleToasts={4} />
      <h1>Vetra Toast — React + Vite</h1>
      <p>Zero-config glassmorphism notifications with Vite 8 and React 19.</p>
      <div className="actions">
        <button type="button" onClick={() => toast.success("Profile updated!")}>
          Success
        </button>
        <button type="button" onClick={() => toast.error("Something went wrong!")}>
          Error
        </button>
        <button type="button" onClick={() => toast.warning("Session expiring!")}>
          Warning
        </button>
        <button type="button" onClick={() => toast.info("New update available!")}>
          Info
        </button>
        <button
          type="button"
          onClick={() =>
            toast.promise(simulateUpload(), {
              loading: "Uploading...",
              success: (file) => `Uploaded ${file}!`,
              error: "Upload failed!",
            })
          }
        >
          Promise Upload
        </button>
      </div>
    </main>
  );
}
