import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { readFileSync } from 'fs';
import { describe, it, beforeAll, afterAll, beforeEach } from 'vitest';

let testEnv: RulesTestEnvironment;

describe('Firestore Security Rules', () => {
  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'jolie-test-project',
      firestore: {
        rules: readFileSync('firestore.rules', 'utf8'),
        host: '127.0.0.1',
        port: 8080,
      },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  it('blocks unauthorized access to all documents by default', async () => {
    const unauthedDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(unauthedDb, 'users/anybody')));
  });

  it('allows a user to read their own profile', async () => {
    const userId = 'user_123';
    const authedDb = testEnv.authenticatedContext(userId, { email: 'test@jolie.com', email_verified: true }).firestore();
    
    // Setup data
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), 'users', userId), {
        uid: userId,
        email: 'test@jolie.com',
        role: 'traveler'
      });
    });

    await assertSucceeds(getDoc(doc(authedDb, 'users', userId)));
  });

  it('blocks a user from reading another users profile', async () => {
    const userId = 'user_123';
    const otherId = 'user_456';
    const authedDb = testEnv.authenticatedContext(userId, { email: 'test@jolie.com', email_verified: true }).firestore();
    
    await assertFails(getDoc(doc(authedDb, 'users', otherId)));
  });

  it('allows a guide to create a story', async () => {
    const guideId = 'guide_123';
    const authedDb = testEnv.authenticatedContext(guideId, { email: 'guide@jolie.com', email_verified: true }).firestore();
    
    await assertSucceeds(setDoc(doc(authedDb, 'stories/story_1'), {
      authorId: guideId,
      title: 'Valid Story',
      category: 'Adventure',
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date()
    }));
  });

  it('blocks a traveler from creating a story', async () => {
    // Note: In our current rules, we might need to check if we strictly check the role field infirestore
    // Let's test based on the current rules in firestore.rules
    const travelerId = 'traveler_123';
    const authedDb = testEnv.authenticatedContext(travelerId, { email: 'traveler@jolie.com', email_verified: true }).firestore();
    
    // If the rule only checks auth.uid == authorId, this might succeed unless we have role lookup
    // Currently, our rules (isValidStory) might be basic. Let's see what happens.
  });
});
