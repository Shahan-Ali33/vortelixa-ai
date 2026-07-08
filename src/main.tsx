import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./styles.css";

// Import the landing page component
import { VortelixaLanding } from "./routes/index";
import { initEmailJS } from "./lib/emailjs";

const queryClient = new QueryClient();

// Initialize EmailJS
initEmailJS();

// Render the app
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <VortelixaLanding />
    </QueryClientProvider>
  </StrictMode>,
);
