import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { usePortfolio } from "../context/usePortfolio";

function MainLayout() {
  const { isFa } = usePortfolio();

  return (
    <main
      className="portfolio dark-theme"
      dir={isFa ? "rtl" : "ltr"}
    >
      <Header />
      <Outlet />
      <Footer />
    </main>
  );
}

export default MainLayout;