# Jolie Security Specification

## Data Invariants
1. **Users**: Users can only create their own profile and cannot elevate their own role to 'admin' once created.
2. **Stories**: Only 'guides' and 'admins' can create stories. Any user can read 'published' stories. Authors can update their own drafts.
3. **Tours**: Only the owner of a tour can add moments to it. Tours cannot be modified after they are 'completed'.
4. **Media**: Media assets are private to the user who uploaded them, unless shared within a story.
5. **Bookings**: Only the traveler (customer) or the assigned guide can view a booking. Only the guide can update the status (confirmed/declined).

## The Dirty Dozen Payloads (Rejection Targets)
1. **Role Escalation**: Create a user with `role: 'admin'`.
2. **Identity Spoofing**: Update a story's `authorId` to a different user.
3. **Orphaned Moments**: Create a moment for a `tourId` that doesn't exist or belongs to another user.
4. **Terminal State Break**: Update a `completed` tour's `title`.
5. **Shadow Fields**: Update a user profile with an extra `isVerified: true` field without permission.
6. **Query Scraping**: Authenticated user trying to list ALL bookings without a filter.
7. **Cross-User Story Edit**: User B trying to delete User A's published story.
8. **Malicious ID**: Create a document where ID is a 1MB string of junk characters.
9. **PII Leak**: Non-owner trying to 'get' a user's private email data from the profile.
10. **Timestamp Fraud**: Create a story with a `createdAt` in the past (manually set).
11. **Relational Sync Failure**: Creating a moment without updating the parent `tours.fragmentsCount`.
12. **Ghost Update**: Updating a booking's `date` without the guide's approval (guide-side field).

## Security Verification (firestore.rules)
Wait for Phase 4 to construct the final ruleset.
