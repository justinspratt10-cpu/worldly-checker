import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Camera, Send, UploadCloud, AlertCircle, Leaf, Bird } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Contributions() {
  const [user, setUser] = useState<User | null>(null);
  const [contributions, setContributions] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  // Form State
  const [type, setType] = useState('tree_planting');
  const [description, setDescription] = useState('');
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    // Only fetch approved
    const q = query(
      collection(db, 'contributions'),
      where('status', '==', 'approved'),
      // orderBy('createdAt', 'desc') // Need index for multiple fields, skip orderBy for now or rely on client sort if small
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // sort client side
      data.sort((a: any, b: any) => {
        const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return timeB - timeA;
      });
      setContributions(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'contributions');
    });

    return unsubscribe;
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 1024 * 500) { // 500kb limit for the demo to avoid 1MB doc limits
       setErrorMsg('Image size must be under 500KB');
       return;
    }
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setPhotoBase64(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setErrorMsg("You must be authenticated to submit telemetry.");
      return;
    }
    if (!description.trim()) {
      setErrorMsg("Description is required.");
      return;
    }
    
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    
    try {
      await addDoc(collection(db, 'contributions'), {
        userId: user.uid,
        userName: user.displayName || user.email || 'Anonymous Field Agent',
        type,
        description,
        photoBase64,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setSuccessMsg("Telemetry submitted securely to moderation queue.");
      setDescription('');
      setPhotoBase64('');
      setTimeout(() => setFormOpen(false), 3000);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "Failed to establish connection.");
      try {
        handleFirestoreError(error, OperationType.CREATE, 'contributions');
      } catch (e) {
        // Handled logger throw
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#050606] border-y border-white/10 py-20 relative">
      <div className="absolute top-0 right-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#52B788] to-transparent opacity-30" />
      
      <div className="max-w-[1200px] mx-auto px-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 border-b border-white/10 pb-8">
          <div>
             <span className="telemetry-label text-[#52B788] mb-4 block">Ground Network</span>
             <h2 className="text-4xl md:text-5xl font-serif italic text-white tracking-tighter">Field Intelligence</h2>
          </div>
          <button 
             onClick={() => setFormOpen(!formOpen)}
             className="px-6 py-3 mt-6 md:mt-0 bg-[#2D6A4F] text-white font-mono text-[10px] uppercase tracking-widest hover:bg-[#52B788] transition-colors flex items-center gap-2"
          >
             <Camera size={14} />
             {formOpen ? "Close Uplink" : "Upload Telemetry"}
          </button>
        </div>

        <AnimatePresence>
          {formOpen && (
            <motion.div 
               initial={{ opacity: 0, height: 0 }}
               animate={{ opacity: 1, height: 'auto' }}
               exit={{ opacity: 0, height: 0 }}
               className="overflow-hidden mb-16"
            >
               <div className="p-8 bg-[#0A0C0B] border border-white/10 rounded-lg">
                  {!user ? (
                    <div className="text-center py-8">
                       <AlertCircle className="mx-auto text-yellow-500 mb-4" size={32} />
                       <div className="font-mono text-xs text-muted uppercase tracking-widest">Authentication required for ground terminal access.</div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6 text-white">
                       <div className="grid grid-cols-2 gap-4 mb-8">
                         <button 
                           type="button" 
                           onClick={() => setType('tree_planting')}
                           className={`p-4 border ${type === 'tree_planting' ? 'border-[#52B788] bg-[#52B788]/10' : 'border-white/10 opacity-50 hover:opacity-100'} flex flex-col items-center justify-center gap-2 transition-all`}
                         >
                           <Leaf size={24} className={type === 'tree_planting' ? 'text-[#52B788]' : ''} />
                           <span className="text-[10px] uppercase tracking-widest font-mono">Arboreal Upload</span>
                         </button>
                         <button 
                           type="button" 
                           onClick={() => setType('wildlife_sighting')}
                           className={`p-4 border ${type === 'wildlife_sighting' ? 'border-[#FF9F1C] bg-[#FF9F1C]/10' : 'border-white/10 opacity-50 hover:opacity-100'} flex flex-col items-center justify-center gap-2 transition-all`}
                         >
                           <Bird size={24} className={type === 'wildlife_sighting' ? 'text-[#FF9F1C]' : ''} />
                           <span className="text-[10px] uppercase tracking-widest font-mono">Wildlife Sighting</span>
                         </button>
                       </div>

                       <div>
                         <label className="telemetry-label text-muted block mb-2">Observational Data</label>
                         <textarea 
                           className="w-full bg-black/50 border border-white/20 p-4 text-sm font-mono focus:border-[#52B788] focus:outline-none min-h-[120px] resize-none"
                           placeholder="Describe coordinates, species, or environmental conditions..."
                           value={description}
                           onChange={e => setDescription(e.target.value)}
                         />
                       </div>

                       <div>
                         <label className="telemetry-label text-muted block mb-2">Visual Evidence (Optional)</label>
                         <div className="flex items-center gap-4">
                           <label className="cursor-pointer px-4 py-2 border border-white/20 hover:bg-white/5 flex items-center gap-2 text-xs font-mono uppercase tracking-widest">
                             <UploadCloud size={14} />
                             Choose File
                             <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                           </label>
                           {photoBase64 && <div className="text-[10px] font-mono text-[#52B788] flex items-center gap-2">Image Captured <div className="w-2 h-2 rounded-full bg-[#52B788]" /></div>}
                         </div>
                       </div>
                       
                       {errorMsg && <div className="text-red-500 font-mono text-xs uppercase p-3 bg-red-500/10 border border-red-500/20">{errorMsg}</div>}
                       {successMsg && <div className="text-[#52B788] font-mono text-xs uppercase p-3 bg-[#52B788]/10 border border-[#52B788]/20">{successMsg}</div>}

                       <button 
                         type="submit" 
                         disabled={isSubmitting}
                         className="w-full py-4 bg-white text-black font-semibold uppercase tracking-widest text-xs hover:bg-gray-200 disabled:opacity-50 transition-colors flex justify-center items-center gap-2"
                       >
                         {isSubmitting ? 'Transmitting...' : 'Initiate Secure Upload'} <Send size={14} />
                       </button>
                    </form>
                  )}
               </div>
            </motion.div>
          )}
        </AnimatePresence>

        {contributions.length === 0 ? (
           <div className="text-center py-20 bg-black/20 border border-white/5">
             <div className="font-mono text-xs text-muted uppercase tracking-widest">Awaiting ground intel...</div>
           </div>
        ) : (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {contributions.map((contribution) => (
                <div key={contribution.id} className="border border-white/10 bg-[#0f1715] flex flex-col group">
                  {contribution.photoBase64 ? (
                    <div className="h-48 overflow-hidden relative">
                       <img src={contribution.photoBase64} alt="Evidence" className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" />
                       <div className="absolute top-2 right-2 bg-black/60 backdrop-blur px-2 py-1 border border-white/20 text-[8px] font-mono uppercase tracking-widest text-white">Verified</div>
                    </div>
                  ) : (
                    <div className="h-48 bg-[#0A0C0B] flex items-center justify-center border-b border-white/10">
                       <Camera className="text-white/10" size={48} />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col">
                     <div className="flex items-center gap-2 mb-4">
                        <div className={`w-2 h-2 rounded-full ${contribution.type === 'tree_planting' ? 'bg-[#52B788]' : 'bg-[#FF9F1C]'} animate-pulse`} />
                        <span className="telemetry-label text-muted">
                          {contribution.type === 'tree_planting' ? 'Botanical Init' : 'Fauna Ping'}
                        </span>
                     </div>
                     <p className="text-sm font-light text-white/90 leading-relaxed mb-6 flex-1 line-clamp-4">"{contribution.description}"</p>
                     <div className="flex items-center justify-between pt-4 border-t border-white/10 mt-auto">
                        <span className="text-[10px] font-mono text-muted uppercase tracking-widest">Op: {contribution.userName}</span>
                        <span className="text-[8px] font-mono text-muted uppercase">
                          {contribution.createdAt ? new Date(contribution.createdAt.toMillis && contribution.createdAt.toMillis() || Date.now()).toLocaleDateString() : 'SYNCING'}
                        </span>
                     </div>
                  </div>
                </div>
             ))}
           </div>
        )}
      </div>
    </div>
  );
}
