import { ThemeToggle } from "./components/ThemeToggle";
import { Home } from "./pages/Home";
import { Portfolio } from "./pages/Portfolio";

export function App() {
  const path = location.pathname.replace(/\/$/, "");
  return (
    <>
      <ThemeToggle />
      {path === "/portfolio" ? <Portfolio /> : <Home />}
    </>
  );
}
