# Frontend Rebuild Strategy

Due to the size and complexity (1450 lines), I need to rebuild the frontend systematically.

## Approach
1. Keep the existing file as backup
2. Create new app.js with all fixes applied
3. Test thoroughly before deploying

## Key Changes to Implement
1. Date format helpers: Convert to/from dd-mm-yyyy
2. Auto-calculate duration on time change
3. Add Program Officer field
4. Fix progress indicator styling
5. Calendar inputs for multi-date
6. "TO" separator display
7. Fix catering section
8. Implement R2 file upload
9. Role-based crew visibility
10. Admin special powers

## Time Estimate
- Full rewrite: 30-45 minutes
- Testing: 15 minutes
- Total: ~1 hour

Would you like me to:
A) Proceed with complete rebuild now (1 hour)
B) Apply critical fixes only first (15 mins)
C) Focus on specific high-priority issues

Current recommendation: Start with critical fixes (B), then complete rebuild.
