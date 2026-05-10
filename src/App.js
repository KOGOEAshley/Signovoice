import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import SplashScreen  from './components/SplashScreen';
import Home          from './pages/Home';
import Login         from './pages/Login';
import Register      from './pages/Register';
import Profile       from './pages/Profile';
import Moore         from './pages/Moore';
import History       from './pages/History';
import SignLanguage  from './pages/SignLanguage';
import Terrain       from './pages/Terrain';
import Learn         from './pages/Learn';
import Quiz          from './pages/Quiz';
import Help          from './pages/Help';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#0D0B1E' }}>
      <div style={{ color:'#A855F7', fontWeight:600 }}>Chargement...</div>
    </div>
  );
  return user ? children : <Navigate to="/login"/>;
}

function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <ThemeProvider>
      <>
        {showSplash && <SplashScreen onFinish={() => setShowSplash(false)}/>}
        {!showSplash && (
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/home"         element={<Home/>}/>
                <Route path="/login"        element={<Login/>}/>
                <Route path="/register"     element={<Register/>}/>
                <Route path="/" element={<PrivateRoute><Home/></PrivateRoute>}/>
                <Route path="/profile"      element={<PrivateRoute><Profile/></PrivateRoute>}/>
                <Route path="/moore"        element={<PrivateRoute><Moore/></PrivateRoute>}/>
                <Route path="/history"      element={<PrivateRoute><History/></PrivateRoute>}/>
                <Route path="/sign-language"element={<PrivateRoute><SignLanguage/></PrivateRoute>}/>
                <Route path="/terrain"      element={<PrivateRoute><Terrain/></PrivateRoute>}/>
                <Route path="/learn"        element={<PrivateRoute><Learn/></PrivateRoute>}/>
                <Route path="/quiz"         element={<PrivateRoute><Quiz/></PrivateRoute>}/>
                <Route path="/help"         element={<PrivateRoute><Help/></PrivateRoute>}/>
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        )}
      </>
    </ThemeProvider>
  );
}

export default App;