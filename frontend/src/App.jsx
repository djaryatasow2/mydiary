import { Navigate, Route, Routes } from 'react-router-dom';
import { Gift, Mail } from 'lucide-react';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import { Spinner } from './components/ui.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Home from './pages/Home.jsx';
import JournalList from './pages/JournalList.jsx';
import JournalEditor from './pages/JournalEditor.jsx';
import Notes from './pages/Notes.jsx';
import QuranList from './pages/QuranList.jsx';
import QuranReader from './pages/QuranReader.jsx';
import Tasbih from './pages/Tasbih.jsx';
import IslamGuide from './pages/IslamGuide.jsx';
import Tools from './pages/Tools.jsx';
import Profile from './pages/Profile.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import Assistant from './pages/Assistant.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route index element={<Home />} />
        <Route path="journal" element={<JournalList />} />
        <Route path="journal/new" element={<JournalEditor />} />
        <Route path="journal/:id" element={<JournalEditor />} />
        <Route path="notes" element={<Notes />} />
        <Route path="quran" element={<QuranList />} />
        <Route path="quran/:number" element={<QuranReader />} />
        <Route path="tasbih" element={<Tasbih />} />
        <Route path="islam" element={<IslamGuide />} />
        <Route path="tools" element={<Tools />} />
        <Route path="profile" element={<Profile />} />
        <Route path="dates" element={<ComingSoon title="Dates importantes" icon={Gift}
          text="Bientôt : compte à rebours « il reste 12 jours » et rappels J-7, J-1 et jour J." />} />
        <Route path="letters" element={<ComingSoon title="Lettres" icon={Mail}
          text="Bientôt : écris une lettre et envoie-la à une personne qui utilise MyDiary." />} />
        <Route path="ai" element={<Assistant />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
