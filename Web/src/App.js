import Search from './page/Search';
import './App.css';
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Navbar from './components/Navbar';
import Home from './page/home'; 



import Subnavbar from './components/Subnavbar';
function App() {
  return (
    <div className="App">
      <Router>
        <Navbar />
        <Subnavbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
