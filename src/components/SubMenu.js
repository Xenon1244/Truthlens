import React, { useState, useEffect } from 'react';
import './SubMenu.css';

const SubMenu = () => {
  const [isHidden, setIsHidden] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsHidden(true);
      } else if (currentScrollY < lastScrollY) {
        setIsHidden(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [lastScrollY]);

  const menuItems = [
    { id: 'my-feed', label: 'My Feed', href: '/my-feed', active: true },
    { id: 'discover', label: 'Discover', href: '/discover', active: false },
    { id: 'custom-feeds', label: 'Custom Feeds', href: '/custom-feeds', active: false },
    { id: 'saved-stories', label: 'Saved Stories', href: '/saved-stories', active: false },
    { id: 'citations', label: 'Citations', href: '/citations', active: false },
    { id: 'manage', label: 'Manage Sources & Topics', href: '/manage', active: false },
  ];

  return (
    <div className={`sub-menu ${isHidden ? 'hidden' : ''}`}>
      <div className="sub-menu-container">
        <nav className="sub-menu-nav">
          {menuItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={`sub-menu-item ${item.active ? 'active' : ''}`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default SubMenu;