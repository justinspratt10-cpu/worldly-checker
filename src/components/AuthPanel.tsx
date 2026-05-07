import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signInWithGoogle, logOut } from '../lib/firebase';
import { User as UserIcon, LogOut } from 'lucide-react';

export default function AuthPanel() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  if (user) {
    return (
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          {user.photoURL ? (
             <img src={user.photoURL} alt="Avatar" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
          ) : (
             <UserIcon size={16} className="text-muted" />
          )}
          <span className="text-[10px] uppercase font-mono tracking-widest text-muted hidden sm:inline-block">
            {user.displayName || user.email}
          </span>
        </div>
        <button onClick={logOut} className="p-2 hover:bg-white/5 rounded-full text-muted transition-colors" aria-label="Sign out">
          <LogOut size={14} />
        </button>
      </div>
    );
  }

  return (
    <button 
      onClick={signInWithGoogle}
      className="px-4 py-2 border border-[#ffffff30] text-[10px] uppercase tracking-widest hover:bg-white hover:text-black transition-all flex items-center gap-2"
    >
      <UserIcon size={14} />
      <span>Access Portal</span>
    </button>
  );
}
