import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  addDoc, 
  onSnapshot, 
  serverTimestamp,
  updateDoc,
  doc,
  getDoc,
  getDocs,
  writeBatch,
  deleteDoc,
  setDoc,
  FirestoreError
} from 'firebase/firestore';
import { 
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from 'firebase/storage';
import { db, storage, auth } from '../lib/firebase';
import { Story, Booking, MediaAsset, UserProfile, Tour, Moment, Capture, VerificationRequest } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const mediaService = {
  uploadMedia: async (userId: string, file: Blob, type: MediaAsset['type']) => {
    try {
      const fileId = Math.random().toString(36).substring(7);
      const storageRef = ref(storage, `media/${userId}/${fileId}`);
      
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      
      const docRef = await addDoc(collection(db, 'media'), {
        url,
        type,
        userId,
        createdAt: serverTimestamp(),
      });
      
      return { id: docRef.id, url, type };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'media');
      throw error;
    }
  },

  subscribeToUserMedia: (userId: string, callback: (media: MediaAsset[]) => void) => {
    const q = query(
      collection(db, 'media'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const media = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MediaAsset));
      callback(media);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'media');
    });
  }
};

export const storyService = {
  subscribeToStories: (callback: (stories: Story[]) => void) => {
    const q = query(
      collection(db, 'stories'), 
      where('status', '==', 'published'), 
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const stories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Story));
      callback(stories);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'stories');
    });
  },

  subscribeToPublicStories: (authorId: string, callback: (stories: Story[]) => void) => {
    const q = query(
      collection(db, 'stories'), 
      where('authorId', '==', authorId), 
      where('status', '==', 'published'),
      orderBy('updatedAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const stories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Story));
      callback(stories);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'stories');
    });
  },

  subscribeToGuideDrafts: (guideId: string, callback: (stories: Story[]) => void) => {
    const q = query(
      collection(db, 'stories'), 
      where('authorId', '==', guideId), 
      orderBy('updatedAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const stories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Story));
      callback(stories);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'stories');
    });
  },

  getStory: async (id: string) => {
    try {
      const docRef = doc(db, 'stories', id);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Story : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `stories/${id}`);
      return null;
    }
  },

  getStories: async () => {
    try {
      const q = query(collection(db, 'stories'), where('status', '==', 'published'));
      const snap = await getDocs(q);
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Story));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'stories');
      return [];
    }
  },

  createStory: async (story: Partial<Story>) => {
    try {
      return await addDoc(collection(db, 'stories'), {
        ...story,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'stories');
      throw error;
    }
  },

  updateStory: async (id: string, data: Partial<Story>) => {
    try {
      const docRef = doc(db, 'stories', id);
      await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `stories/${id}`);
      throw error;
    }
  }
};

export const bookingService = {
  subscribeToBookings: (guideId: string, callback: (bookings: Booking[]) => void) => {
    const q = query(
      collection(db, 'bookings'), 
      where('guideId', '==', guideId), 
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const bookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      callback(bookings);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    });
  },

  subscribeToCustomerBookings: (customerId: string, callback: (bookings: Booking[]) => void) => {
    const q = query(
      collection(db, 'bookings'), 
      where('travelerId', '==', customerId), 
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const bookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      callback(bookings);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    });
  },

  updateBookingStatus: async (id: string, status: Booking['status']) => {
    try {
      const docRef = doc(db, 'bookings', id);
      await updateDoc(docRef, { status, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
      throw error;
    }
  },

  createBooking: async (booking: Partial<Booking>) => {
    try {
      return await addDoc(collection(db, 'bookings'), {
        ...booking,
        status: booking.status || 'inquiry',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'bookings');
      throw error;
    }
  }
};

export const journalService = {
  saveStory: async (userId: string, storyId: string) => {
    try {
      const q = query(
        collection(db, 'journal'),
        where('userId', '==', userId),
        where('storyId', '==', storyId)
      );
      const existing = await getDocs(q);
      if (!existing.empty) return;

      return await addDoc(collection(db, 'journal'), {
        userId,
        storyId,
        savedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'journal');
      throw error;
    }
  },

  unsaveStory: async (userId: string, storyId: string) => {
    try {
      const q = query(
        collection(db, 'journal'),
        where('userId', '==', userId),
        where('storyId', '==', storyId)
      );
      const existing = await getDocs(q);
      const batch = writeBatch(db);
      existing.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'journal');
      throw error;
    }
  },

  subscribeToJournal: (userId: string, callback: (storyIds: string[]) => void) => {
    const q = query(
      collection(db, 'journal'),
      where('userId', '==', userId),
      orderBy('savedAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const ids = snapshot.docs.map(doc => doc.data().storyId as string);
      callback(ids);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'journal');
    });
  }
};

export const resonanceService = {
  toggleResonance: async (userId: string, storyId: string, currentCount: number) => {
    try {
      const q = query(collection(db, 'resonations'), where('userId', '==', userId), where('storyId', '==', storyId));
      const snap = await getDocs(q);
      const batch = writeBatch(db);
      const storyRef = doc(db, 'stories', storyId);
      
      if (snap.empty) {
        const resRef = doc(collection(db, 'resonations'));
        batch.set(resRef, { userId, storyId, timestamp: serverTimestamp() });
        batch.update(storyRef, { resonanceCount: (currentCount || 0) + 1 });
      } else {
        snap.docs.forEach(d => batch.delete(d.ref));
        batch.update(storyRef, { resonanceCount: Math.max(0, currentCount - 1) });
      }
      
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'resonations');
      throw error;
    }
  },

  subscribeToStoryResonations: (storyId: string, callback: (isResonated: boolean) => void) => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'resonations'),
      where('userId', '==', auth.currentUser.uid),
      where('storyId', '==', storyId)
    );
    return onSnapshot(q, (snapshot) => {
      callback(!snapshot.empty);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'resonations');
    });
  }
};

export const captureService = {
  addCapture: async (capture: Omit<Capture, 'id' | 'createdAt'>) => {
    try {
      const docRef = doc(collection(db, 'captures'));
      await setDoc(docRef, {
        ...capture,
        createdAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'captures');
      throw error;
    }
  },

  getStoryCaptures: async (storyId: string) => {
    try {
      const q = query(
        collection(db, 'captures'),
        where('storyId', '==', storyId),
        orderBy('createdAt', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Capture));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'captures');
      throw error;
    }
  },

  subscribeToStoryCaptures: (storyId: string, callback: (captures: Capture[]) => void) => {
    const q = query(
      collection(db, 'captures'),
      where('storyId', '==', storyId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Capture)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'captures');
    });
  },

  subscribeToGlobalCaptures: (limitCount: number, callback: (captures: Capture[]) => void) => {
    const q = query(
      collection(db, 'captures'),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Capture)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'captures');
    });
  }
};

export const adminService = {
  getSystemStats: async () => {
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const storiesSnap = await getDocs(collection(db, 'stories'));
      const bookingsSnap = await getDocs(collection(db, 'bookings'));

      return {
        totalUsers: usersSnap.size,
        totalStories: storiesSnap.size,
        totalBookings: bookingsSnap.size,
        guidesCount: usersSnap.docs.filter(d => d.data().role === 'guide').length
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin/stats');
      return { totalUsers: 0, totalStories: 0, totalBookings: 0, guidesCount: 0 };
    }
  },

  subscribeToRecentActivity: (callback: (stories: Story[]) => void) => {
    const q = query(collection(db, 'stories'), orderBy('updatedAt', 'desc'), limit(10));
    return onSnapshot(q, (snapshot) => {
      const stories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Story));
      callback(stories);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'stories');
    });
  },

  subscribeToPendingGuides: (callback: (users: UserProfile[]) => void) => {
    const q = query(collection(db, 'users'), where('role', '==', 'guide'), where('isVerified', '==', false));
    return onSnapshot(q, (snapshot) => {
      const users = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
      callback(users);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });
  },

  verifyGuide: async (uid: string) => {
    try {
      const docRef = doc(db, 'users', uid);
      await updateDoc(docRef, { isVerified: true, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      throw error;
    }
  },

  subscribeToReportedStories: (callback: (stories: Story[]) => void) => {
    const q = query(collection(db, 'stories'), where('reported', '==', true));
    return onSnapshot(q, (snapshot) => {
      const stories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Story));
      callback(stories);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'stories');
    });
  },

  dismissReport: async (id: string) => {
    try {
      const docRef = doc(db, 'stories', id);
      await updateDoc(docRef, { reported: false, reportedBy: null });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `stories/${id}`);
      throw error;
    }
  },

  takeDownStory: async (id: string) => {
    try {
      const docRef = doc(db, 'stories', id);
      await updateDoc(docRef, { status: 'archived', reported: false });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `stories/${id}`);
      throw error;
    }
  }
};

export const profileService = {
  getProfile: async (uid: string) => {
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? { uid: docSnap.id, ...docSnap.data() } as UserProfile : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      return null;
    }
  },

  updateProfile: async (uid: string, data: Partial<UserProfile>) => {
    try {
      const docRef = doc(db, 'users', uid);
      await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      throw error;
    }
  },

  subscribeToProfile: (uid: string, callback: (profile: UserProfile | null) => void) => {
    const docRef = doc(db, 'users', uid);
    return onSnapshot(docRef, (snapshot) => {
      callback(snapshot.exists() ? { uid: snapshot.id, ...snapshot.data() } as UserProfile : null);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });
  }
};

export const verificationService = {
  submitRequest: async (userId: string, data: Omit<VerificationRequest, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    try {
      const batch = writeBatch(db);
      const requestRef = doc(collection(db, 'verification_requests'));
      const userRef = doc(db, 'users', userId);

      batch.set(requestRef, {
        ...data,
        userId,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.update(userRef, {
        verificationStatus: 'pending',
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      return requestRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'verification_requests');
      throw error;
    }
  },

  getMyRequest: async (userId: string) => {
    try {
      const q = query(
        collection(db, 'verification_requests'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(1)
      );
      const snap = await getDocs(q);
      if (snap.empty) return null;
      return { id: snap.docs[0].id, ...snap.docs[0].data() } as VerificationRequest;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'verification_requests');
      throw error;
    }
  },

  getAllPendingRequests: async () => {
    try {
      const q = query(
        collection(db, 'verification_requests'),
        where('status', '==', 'pending'),
        orderBy('createdAt', 'asc')
      );
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as VerificationRequest));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'verification_requests');
      throw error;
    }
  },

  resolveRequest: async (requestId: string, userId: string, approved: boolean) => {
    try {
      const batch = writeBatch(db);
      const requestRef = doc(db, 'verification_requests', requestId);
      const userRef = doc(db, 'users', userId);

      batch.update(requestRef, {
        status: approved ? 'approved' : 'rejected',
        updatedAt: serverTimestamp(),
      });

      batch.update(userRef, {
        isVerified: approved,
        verificationStatus: approved ? 'verified' : 'rejected',
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'verification_requests');
      throw error;
    }
  }
};

export const seedService = {
  seedInitialData: async (guideId: string, guideName: string) => {
    const batch = writeBatch(db);

    // Initial Stories
    const sampleStories = [
      {
        authorId: guideId,
        authorName: guideName,
        title: "The Forgotten Bakeries of Montmartre",
        description: "A journey through the hidden ovens that shaped Paris.",
        category: "Premium Story",
        status: "published",
        image: "https://images.unsplash.com/photo-1541013719417-099fab251436?auto=format&fit=crop&q=80&w=1000",
        rating: 4.9,
        tags: ["Culinary", "History"],
        location: { lat: 48.8867, lng: 2.3431, address: "Montmartre, Paris" },
        content: [
          {
            id: '1',
            type: 'text',
            label: '01. THE AWAKENING',
            title: 'The hearth of Paris.',
            body: 'While the rest of the city sleeps, the ovens of Montmartre are already glowing. It’s a rhythmic, ancient choreography that begins at 4:00 AM. The scent of sourdough and fermented butter travels through the winding alleys long before the first sunbeam hits the Sacré-Cœur.'
          },
          {
            id: '2',
            type: 'quote',
            body: 'A baguette is not just bread; it is a timestamp of French history.',
            cite: 'Jean-Pierre, 3rd Generation Baker'
          },
          {
            id: '3',
            type: 'image',
            image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=1000',
            label: 'The Golden Crust'
          }
        ],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      },
      {
        authorId: guideId,
        authorName: guideName,
        title: "Kyoto's Hidden Zen Gardens",
        description: "Finding tranquility in the silence of stone and moss.",
        category: "Cultural Heritage",
        status: "published",
        image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=1000",
        rating: 5.0,
        tags: ["Zen", "Garden"],
        location: { lat: 35.0116, lng: 135.7681, address: "Kyoto, Japan" },
        content: [
          {
            id: '1',
            type: 'text',
            label: '01. THE SILENCE',
            title: 'Stone and Shadow.',
            body: 'In the wabi-sabi aesthetics of Kyoto, perfection is found in the imperfect. The raked gravel represents the ocean, while the weathered stones are islands of permanence in a sea of transition. Walking these gardens is a form of meditation, one that requires no words, only presence.'
          },
          {
            id: '2',
            type: 'quote',
            body: 'The garden is a mirror of the mind.',
            cite: 'Zen Proverb'
          }
        ],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      },
      {
        authorId: guideId,
        authorName: guideName,
        title: "The Emerald Labyrinth of Ha Long",
        description: "Navigating the limestone giants of northern Vietnam.",
        category: "Adventure",
        status: "published",
        image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&q=80&w=2070",
        rating: 4.8,
        tags: ["Nature", "Legend"],
        location: { lat: 20.9101, lng: 107.1839, address: "Ha Long Bay, Vietnam" },
        content: [
          {
            id: '1',
            type: 'text',
            label: '01. THE DRAGON',
            title: 'Descent of the Dragon.',
            body: 'Legend says Ha Long Bay was created by a dragon descending from the heavens, spitting jewels that became the limestone islands. Today, these mist-shrouded peaks form a labyrinth that houses hidden caves, floating villages, and a silence that is almost tangible.'
          },
          {
            id: '2',
            type: 'image',
            image: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&q=80&w=2070',
            label: 'Emerald Waters'
          }
        ],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }
    ];

    sampleStories.forEach(story => {
      const newDocRef = doc(collection(db, 'stories'));
      batch.set(newDocRef, story);
    });

    // Sample Bookings
    const sampleBookings = [
      {
        guideId: guideId,
        tourName: "Le Marais Artisan Walk",
        customerName: "Julian Rossi",
        customerAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200",
        date: "2024-10-24",
        guests: 4,
        notes: "We are looking for a deep dive into the hidden artisan workshops.",
        status: "pending",
        createdAt: serverTimestamp()
      }
    ];

    sampleBookings.forEach(booking => {
      const newDocRef = doc(collection(db, 'bookings'));
      batch.set(newDocRef, booking);
    });

    await batch.commit();
  }
};

export const itineraryService = {
  addToItinerary: async (userId: string, storyId: string, scheduledDate?: string) => {
    try {
      const q = query(collection(db, 'itinerary'), where('userId', '==', userId));
      const items = await getDocs(q);
      const order = items.size;

      return await addDoc(collection(db, 'itinerary'), {
        userId,
        storyId,
        scheduledDate: scheduledDate || null,
        order,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'itinerary');
      throw error;
    }
  },

  removeFromItinerary: async (itemId: string) => {
    try {
      await deleteDoc(doc(db, 'itinerary', itemId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `itinerary/${itemId}`);
      throw error;
    }
  },

  subscribeToItinerary: (userId: string, callback: (items: any[]) => void) => {
    const q = query(
      collection(db, 'itinerary'),
      where('userId', '==', userId),
      orderBy('order', 'asc')
    );
    return onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(items);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'itinerary');
    });
  },

  updateItineraryOrder: async (orderedIds: string[]) => {
    try {
      const batch = writeBatch(db);
      orderedIds.forEach((id, index) => {
        const docRef = doc(db, 'itinerary', id);
        batch.update(docRef, { order: index });
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'itinerary');
      throw error;
    }
  }
};

export interface MomentDraft {
  id?: string;
  userId: string;
  tourId: string;
  sectionId?: string;
  type: 'photo' | 'note' | 'voice' | 'video';
  content: string; // URL for media, text for note
  location?: { lat: number; lng: number };
  timestamp: any;
  sequenceIndex?: number;
  tags?: string[];
  isImportant?: boolean;
  isSkipped?: boolean;
  version?: number;
  updatedAt?: any;
}

export const tourService = {
  startTour: async (userId: string, title: string) => {
    try {
      const docRef = await addDoc(collection(db, 'tours'), {
        userId,
        title,
        status: 'active',
        startedAt: serverTimestamp(),
        fragmentsCount: 0
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'tours');
      throw error;
    }
  },

  addMoment: async (moment: Omit<MomentDraft, 'timestamp'>) => {
    try {
      const batch = writeBatch(db);
      const momentRef = doc(collection(db, 'moment_drafts'));
      const tourRef = doc(db, 'tours', moment.tourId);
      
      const tourSnap = await getDoc(tourRef);
      if (!tourSnap.exists()) throw new Error('Tour not found');
      
      const newMoment = {
        ...moment,
        timestamp: serverTimestamp()
      };
      
      batch.set(momentRef, newMoment);
      batch.update(tourRef, {
        fragmentsCount: (tourSnap.data()?.fragmentsCount || 0) + 1,
        updatedAt: serverTimestamp()
      });
      
      await batch.commit();
      return momentRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'moment_drafts');
      throw error;
    }
  },

  getMoments: async (userId: string, tourId: string) => {
    try {
      const q = query(
        collection(db, 'moment_drafts'),
        where('userId', '==', userId),
        where('tourId', '==', tourId),
        orderBy('sequenceIndex', 'asc'),
        orderBy('timestamp', 'asc')
      );
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() })) as MomentDraft[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'moment_drafts');
      return [];
    }
  },

  updateMoment: async (momentId: string, data: Partial<MomentDraft>) => {
    try {
      const docRef = doc(db, 'moment_drafts', momentId);
      await updateDoc(docRef, { ...data, updatedAt: serverTimestamp(), version: (data.version || 0) + 1 });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `moment_drafts/${momentId}`);
      throw error;
    }
  },

  // Sections
  getSections: async (userId: string, tourId: string) => {
    try {
      const q = query(
        collection(db, 'timeline_sections'),
        where('userId', '==', userId),
        where('tourId', '==', tourId),
        orderBy('sequenceIndex', 'asc')
      );
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as any));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'timeline_sections');
      throw error;
    }
  },

  createSection: async (section: any) => {
    try {
      return await addDoc(collection(db, 'timeline_sections'), {
        ...section,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'timeline_sections');
      throw error;
    }
  },

  updateSection: async (sectionId: string, data: any) => {
    try {
      const docRef = doc(db, 'timeline_sections', sectionId);
      await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `timeline_sections/${sectionId}`);
      throw error;
    }
  },

  deleteSection: async (sectionId: string) => {
    try {
      // Note: In production we'd also unsection associated fragments
      await deleteDoc(doc(db, 'timeline_sections', sectionId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `timeline_sections/${sectionId}`);
      throw error;
    }
  },

  reorderSections: async (orderedSections: { id: string, sequenceIndex: number }[]) => {
    try {
      const batch = writeBatch(db);
      orderedSections.forEach(({ id, sequenceIndex }) => {
        const docRef = doc(db, 'timeline_sections', id);
        batch.update(docRef, { sequenceIndex });
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'timeline_sections');
      throw error;
    }
  },

  reorderMoments: async (orderedMoments: { id: string, sequenceIndex: number, sectionId?: string }[]) => {
    try {
      const batch = writeBatch(db);
      orderedMoments.forEach(({ id, sequenceIndex, sectionId }) => {
        const docRef = doc(db, 'moment_drafts', id);
        batch.update(docRef, { sequenceIndex, sectionId: sectionId || null });
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'moment_drafts');
      throw error;
    }
  },

  endTour: async (tourId: string) => {
    try {
      await updateDoc(doc(db, 'tours', tourId), {
        status: 'completed',
        endedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tours/${tourId}`);
      throw error;
    }
  },

  deleteMoment: async (momentId: string, tourId: string, content: string, type: 'photo' | 'note') => {
    try {
      const batch = writeBatch(db);
      const momentRef = doc(db, 'moment_drafts', momentId);
      const tourRef = doc(db, 'tours', tourId);

      batch.delete(momentRef);

      const tourSnap = await getDoc(tourRef);
      if (tourSnap.exists()) {
        batch.update(tourRef, {
          fragmentsCount: Math.max(0, (tourSnap.data()?.fragmentsCount || 1) - 1),
          updatedAt: serverTimestamp()
        });
      }

      await batch.commit();

      if (type === 'photo') {
        try {
          const storageRef = ref(storage, content);
          await deleteObject(storageRef);

          const mediaQ = query(collection(db, 'media'), where('url', '==', content));
          const mediaSnap = await getDocs(mediaQ);
          const mediaBatch = writeBatch(db);
          mediaSnap.docs.forEach(d => mediaBatch.delete(d.ref));
          await mediaBatch.commit();
        } catch (storageErr) {
          console.warn('Storage cleanup failed or file already gone:', storageErr);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `moment_drafts/${momentId}`);
      throw error;
    }
  },

  subscribeToActiveTour: (uid: string, callback: (tourId: string | null) => void) => {
    const q = query(
      collection(db, 'tours'),
      where('userId', '==', uid),
      where('status', '==', 'active'),
      limit(1)
    );
    return onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        callback(null);
      } else {
        callback(snapshot.docs[0].id);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tours');
    });
  }
};

export const aiService = {
  createNarrativeDraft: async (draft: any) => {
    try {
      const docRef = await addDoc(collection(db, 'narrative_drafts'), {
        ...draft,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'narrative_drafts');
      throw error;
    }
  },

  getDraftsByTour: async (tourId: string) => {
    try {
      const q = query(
        collection(db, 'narrative_drafts'),
        where('tourId', '==', tourId),
        orderBy('createdAt', 'desc')
      );
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'narrative_drafts');
      throw error;
    }
  },

  updateDraft: async (draftId: string, data: any) => {
    try {
      const docRef = doc(db, 'narrative_drafts', draftId);
      await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `narrative_drafts/${draftId}`);
      throw error;
    }
  },

  subscribeToUserDrafts: (uid: string, callback: (drafts: any[]) => void) => {
    const q = query(
      collection(db, 'narrative_drafts'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'narrative_drafts');
    });
  }
};

export const marketplaceService = {
  getCuratedCollections: async () => {
    try {
      const q = query(collection(db, 'collections'), where('type', '==', 'curated'), limit(5));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'collections');
      return [];
    }
  },

  getFeaturedGuides: async () => {
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'guide'), where('isVerified', '==', true), limit(10));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ uid: d.id, ...d.data() } as UserProfile));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
      return [];
    }
  },

  getNarrativeDiscovery: async () => {
    try {
      const q = query(collection(db, 'stories'), where('status', '==', 'published'), limit(20));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Story));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'stories');
      return [];
    }
  },

  discoverGuides: async (specialty?: string) => {
    try {
      let q = query(collection(db, 'users'), where('role', '==', 'guide'), where('isVerified', '==', true), limit(10));
      if (specialty) {
        q = query(q, where('specialties', 'array-contains', specialty));
      }
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ uid: d.id, ...d.data() } as UserProfile));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
      return [];
    }
  },

  searchMarketplace: async (term: string) => {
    try {
      // In a real production app, we'd use Algolia or ElasticSearch.
      // For this demo, we'll do a simple text-based search on titles.
      const q = query(collection(db, 'stories'), where('status', '==', 'published'));
      const snap = await getDocs(q);
      const all = snap.docs.map(d => ({ id: d.id, ...d.data() } as Story));
      return all.filter(s => 
        s.title.toLowerCase().includes(term.toLowerCase()) || 
        s.description?.toLowerCase().includes(term.toLowerCase()) ||
        s.tags?.some(t => t.toLowerCase().includes(term.toLowerCase()))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'stories');
      return [];
    }
  }
};

export const socialService = {
  followGuide: async (followerId: string, followingId: string) => {
    try {
      const batch = writeBatch(db);
      const followRef = doc(collection(db, 'follows'));
      const followerRef = doc(db, 'users', followerId);
      const followingRef = doc(db, 'users', followingId);

      batch.set(followRef, { followerId, followingId, createdAt: serverTimestamp() });
      
      const followingSnap = await getDoc(followingRef);
      const followerSnap = await getDoc(followerRef);

      batch.update(followingRef, { followerCount: (followingSnap.data()?.followerCount || 0) + 1 });
      batch.update(followerRef, { followingCount: (followerSnap.data()?.followingCount || 0) + 1 });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'follows');
    }
  },

  isFollowing: async (followerId: string, followingId: string) => {
    const q = query(collection(db, 'follows'), where('followerId', '==', followerId), where('followingId', '==', followingId));
    const snap = await getDocs(q);
    return !snap.empty;
  },

  addReview: async (review: any) => {
    try {
      await addDoc(collection(db, 'reviews'), { ...review, createdAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    }
  }
};

export const analyticsService = {
  logEvent: async (userId: string | undefined, eventType: string, targetId: string, targetType: string) => {
    try {
      await addDoc(collection(db, 'analytics_events'), {
        userId: userId || 'anonymous',
        eventType,
        targetId,
        targetType,
        timestamp: serverTimestamp()
      });
    } catch (error) {
      console.warn('Analytics logging failed:', error);
    }
  }
};
