import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Productos from "./pages/Productos";
import Otros from "./pages/Otros";
import Configuraciones from "./pages/Configuraciones";

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Productos />} />
        <Route path="/otros" element={<Otros modoProducto={false} />} />
        <Route path="/configuraciones" element={<Configuraciones />} />
      </Routes>
    </Router>
  );
}

export default App;
