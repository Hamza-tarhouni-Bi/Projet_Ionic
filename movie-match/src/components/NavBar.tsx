import { Link, useLocation } from 'react-router-dom';
import { IonIcon } from '@ionic/react';
import { film, heart, people } from 'ionicons/icons';

const items = [
  { to: '/home', icon: film, label: 'Films' },
  { to: '/playlist', icon: heart, label: 'Ma playlist' },
  { to: '/matching', icon: people, label: 'Matching' },
];

const NavBar: React.FC = () => {
  const { pathname } = useLocation();
  return (
    <div className="nav-bar">
      {items.map((i) => (
        <Link key={i.to} to={i.to} className={`nav-item ${pathname === i.to ? 'active' : ''}`}>
          <IonIcon icon={i.icon} />
          <span>{i.label}</span>
        </Link>
      ))}
    </div>
  );
};

export default NavBar;