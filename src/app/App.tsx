import { RouterProvider } from "react-router";
import { router } from "./routes";
import { StudyProvider } from "./context/StudyContext";
import { LanguageProvider } from "./context/LanguageContext";
import { SubscriptionProvider } from "./context/SubscriptionContext";
import { PaywallModal } from "./components/PaywallModal";

export default function App() {
  return (
    <LanguageProvider>
      <SubscriptionProvider>
        <StudyProvider>
          <RouterProvider router={router} />
          <PaywallModal />
        </StudyProvider>
      </SubscriptionProvider>
    </LanguageProvider>
  );
}
