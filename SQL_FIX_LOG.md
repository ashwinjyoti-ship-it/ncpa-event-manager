# SQL Reserved Keyword Fix

## Issue
The application was returning a SQL error when viewing event details:
```
Error: D1_ERROR: near "to": syntax error at offset 12: SQLITE_ERROR
```

## Root Cause
In the backend SQL query (line 137 of `src/index.tsx`), the table alias `to` was being used for the `technical_officers` table:

```sql
SELECT to.* FROM technical_officers to
JOIN event_technical_officers eto ON to.id = eto.officer_id
WHERE eto.event_id = ?
```

**Problem:** `TO` is a reserved keyword in SQL (used in `EXTRACT(field FROM timestamp)` syntax), so SQLite was interpreting it as a keyword rather than an alias.

## Solution
Changed the table alias from `to` to `toff`:

```sql
SELECT toff.* FROM technical_officers toff
JOIN event_technical_officers eto ON toff.id = eto.officer_id
WHERE eto.event_id = ?
```

## Files Modified
- `src/index.tsx` (line 137-139)

## Testing
- ✅ Application starts without errors
- ✅ Login works correctly
- ✅ Event detail page loads without SQL errors
- ✅ Technical officer assignment functional

## Prevention
**Best Practice:** Avoid using reserved SQL keywords as table or column aliases. Common reserved keywords to avoid:
- TO, FROM, SELECT, WHERE, JOIN, ON, AS, AND, OR, NOT
- DATE, TIME, TIMESTAMP, INTERVAL
- ALL, ANY, SOME, BETWEEN, IN, EXISTS

**Recommended aliases:**
- Users table: `u`, `usr`, `user_tbl`
- Events table: `e`, `evt`, `event_tbl`
- Sound crew: `sc`, `crew`
- Technical officers: `toff`, `tech_off`, `officer`

## Status
✅ **FIXED** - Application running normally at https://3000-is9eofmbepy2ibnjvxwfr-5185f4aa.sandbox.novita.ai

**Commit:** `a72362d` - "Fix SQL error: Change 'to' table alias to 'toff' (TO is reserved keyword)"
