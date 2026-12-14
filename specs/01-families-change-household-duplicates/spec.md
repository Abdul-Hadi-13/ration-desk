# Spec: Household duplicate detection

- Feature: 01 Families - change: household duplicate detection
- Status: Draft
- Date: 2026-12-14

> A spec says WHAT and WHY. No code, file names or libraries, except the impact note the client asked for.

## 1. Goal

R7 stops the same CNIC twice and R7a stops the same phone twice, but relatives of one household can each register as a separate head with different CNICs and phones. The desk cannot see that today. This change adds a family-members list, detects a repeat CNIC across those members, and flags the new family for the supervisor instead of blocking it.

## 2. User stories

- As a desk volunteer, I want to list the family members when I register a family, so that the desk record matches the real household.
- As a desk volunteer, I want an adult member's CNIC to be checked against other saved families, so that one household cannot register twice by changing the head's CNIC.
- As a desk volunteer, I want a possible duplicate to be saved and flagged, so that the family is not lost and the supervisor decides.
- As a desk volunteer, I want the flag message to show no CNIC, name or other family's details, so that private data stays hidden.
- As a supervisor, I want to see the matching family with masked CNICs, so that I can check the case.
- As a supervisor, I want to mark a flag as cleared or confirmed duplicate, so that the family is handled correctly on ration day.

## 3. Rules

- R27: The registration form adds a list of family members. The number of entries in the list must equal the family-members number already required by R5, and the head is one of those entries. The head's name, CNIC, phone, area and income stay as R1 to R6 require; the head entry adds the head's age. The head's age is required and must be a whole number from 18 to 120; a head under 18 is refused. For each other member aged 18 or over, the list must have a name, an age and a CNIC (all required); a phone is optional. For each member under 18, only the age is collected: no CNIC, no phone and no B-Form. Member ages are whole numbers from 0 to 120. A member's name follows R1; a member's CNIC follows R2; a member's phone, when given, follows R3.
- R28: A member's CNIC cannot equal the head's CNIC or another member's CNIC in the same family. This is an error: nothing is saved and all errors are shown at once (R10). A CNIC shared with a different saved family is not this error; it is handled by R29 and R30.
- R29: Detection matches on CNIC only, never on names, ages or phones. A match exists when any adult member's CNIC in the new family equals the CNIC of the head or an adult member of any other saved family, in any area. A match also exists when the new head's CNIC equals an adult member's CNIC of a saved family. A new head CNIC equal to another head's CNIC is still refused by R7, not flagged.
- R30: On a match, do not block. Save the new family and mark it "possible duplicate, needs supervisor review". The R8 decision is kept exactly as it is; the flag is separate from the decision. Only the new family is flagged; the saved family that matched is not changed.
- R31: A flagged family gets no ration until a supervisor resolves the flag, the same behaviour as R16 for review families. When the supervisor marks the flag cleared, the family can get ration under R16 with its R8 decision unchanged. When the supervisor marks it confirmed duplicate, the family stays blocked from ration until the supervisor changes it to cleared. A confirmed duplicate is not final.
- R32: The supervisor resolves a flag as "cleared" or "confirmed duplicate" on a separate supervisor screen, with no login in this version. The supervisor can change a resolved flag later, including changing a confirmed duplicate to cleared. Resolving or changing a flag changes only the flag status: no family detail, member, CNIC, phone or R8 decision is edited.
- R33: When a flagged family is saved, the volunteer sees this message: "This family may already be registered. Send it to the supervisor." The message shows no CNIC (neither full nor masked), no name and no other family's details.
- R34: Only the supervisor's view shows the matching saved family or families, with every CNIC masked under R9. If more than one saved family matches, the supervisor's view shows every matching family and the new family still has one flag. The volunteer view never shows the matching family or its details.
- R35: R9 masking and R10 "save nothing on any error" apply to every new field. A flag is not an error, so saving a flagged family does not break R10.
- R36: The volunteer's family list shows a label taken from the flag status. For "possible duplicate, needs supervisor review" the label is "needs supervisor review"; for "confirmed duplicate" the label is "confirmed duplicate"; for "none" or "cleared" no label is shown. The volunteer list never shows the matching saved family or any CNIC of the matching family. The family's own CNIC stays masked under R9.
- R37: The R26 CSV download of the R25 list includes a "flagged" column with "yes" or "no". "Yes" means the family's flag is "possible duplicate, needs supervisor review" or "confirmed duplicate"; "no" means "none" or "cleared".

## 4. Acceptance criteria

### R27: Member list and fields

- R27-a: Given R5 says 4 members, and the list has the head (age 40, CNIC 42101-1234567-1), one adult member "Sara Bibi" (age 38, CNIC 42201-7654321-9) and two children (ages 10 and 5), when the family is registered, then it is accepted and saved (4 entries, head counted).
- R27-b: Given R5 says 4 members but the list has only 3 entries, when the family is registered, then it is refused with the member-count message and nothing is saved (just below).
- R27-c: Given R5 says 4 members but the list has 5 entries, when the family is registered, then it is refused with the member-count message and nothing is saved (just above).
- R27-d: Given R5 says 1 member and the head age is 18, when the family is registered, then it is accepted (head at the minimum age).
- R27-e: Given R5 says 1 member and the head age is 17, when the family is registered, then it is refused (head just below 18).
- R27-f: Given R5 says 1 member and the head age is 19, when the family is registered, then it is accepted (head just above 18).
- R27-g: Given R5 says 1 member and the head age is 119, when the family is registered, then it is accepted (head just below 120).
- R27-h: Given R5 says 1 member and the head age is 120, when the family is registered, then it is accepted (head at 120).
- R27-i: Given R5 says 1 member and the head age is 121, when the family is registered, then it is refused (head just above 120).
- R27-j: Given R5 says 2 members, and the other member is an adult (age 18) with name "Usman Tariq" and CNIC 42201-7654321-9, when the family is registered, then it is accepted (member adult at 18).
- R27-k: Given R5 says 2 members, and the other member is age 17, when the family is registered, then it is accepted as a child: only age is collected, no CNIC or phone is asked (just below 18).
- R27-l: Given R5 says 2 members, and the other member is an adult aged 19 with the CNIC 42201-7654321-9, when the family is registered, then it is accepted (just above 18).
- R27-m: Given R5 says 2 members, and the other member is an adult aged 119 with the CNIC 42201-7654321-9, when the family is registered, then it is accepted (just below 120).
- R27-n: Given R5 says 2 members, and the other member is an adult aged 120 with the CNIC 42201-7654321-9, when the family is registered, then it is accepted (at 120).
- R27-o: Given R5 says 2 members, and the other member is aged 121, when the family is registered, then it is refused (just above 120).
- R27-p: Given R5 says 2 members, and the other member is aged 0, when the family is registered, then it is accepted as a child (at 0).
- R27-q: Given R5 says 2 members, and the other member is aged -1, when the family is registered, then it is refused (just below 0).
- R27-r: Given R5 says 2 members, and the other member is aged 1, when the family is registered, then it is accepted as a child (just above 0).
- R27-s: Given R5 says 2 members, and the adult member (age 20, CNIC 42201-7654321-9) has no phone entered, when the family is registered, then it is accepted (member phone is optional).
- R27-t: Given R5 says 2 members, and the adult member (age 20, CNIC 42201-7654321-9) has the phone "0300123456" (10 digits), when the family is registered, then it is refused (a member phone follows R3).
- R27-u: Given R5 says 2 members, and the adult member (age 20) has the CNIC "4220-1234567-1" (4-digit area part), when the family is registered, then it is refused (a member CNIC follows R2).
- R27-v: Given R5 says 2 members, and the other member is a child aged 8 with no CNIC and no phone, when the family is registered, then it is accepted (child entries have age only).
- R27-w: Given R5 says 2 members, and the adult member (age 20) has an empty CNIC, when the family is registered, then it is refused (an adult member's CNIC is required).
- R27-x: Given R5 says 1 member and the head age is empty, when the family is registered, then it is refused (the head's age is required).
- R27-y: Given R5 says 2 members, and the adult member (age 20, CNIC 42201-7654321-9) has an empty name, when the family is registered, then it is refused (an adult member's name is required).
- R27-z: Given R5 says 2 members, and the adult member (age 20, CNIC 42201-7654321-9) has the phone "03001234567" (11 digits), when the family is registered, then it is accepted (member phone at 11 digits).
- R27-aa: Given R5 says 2 members, and the adult member (age 20, CNIC 42201-7654321-9) has the phone "030012345678" (12 digits), when the family is registered, then it is refused (just above 11 digits).
- R27-ab: Given R5 says 1 member and the head age is 40.5, when the family is registered, then it is refused (the head's age must be a whole number).
- R27-ac: Given R5 says 2 members, and the other member is aged 10.5, when the family is registered, then it is refused (a member's age must be a whole number).
- R27-ad: Given R5 says 2 members, and the adult member (age 20, CNIC 42201-7654321-9) has the name "A" (1 character), when the family is registered, then it is refused (a member's name follows R1; just below the 2-character minimum).
- R27-ae: Given R5 says 2 members, and the adult member (age 20, CNIC 42201-7654321-9) has the name "Al" (2 characters), when the family is registered, then it is accepted (at the 2-character minimum).
- R27-af: Given R5 says 2 members, and the adult member (name "Usman Tariq", CNIC 42201-7654321-9) has an empty age, when the family is registered, then it is refused (a member's age is required).

### R28: Member CNIC inside the same family

- R28-a: Given R5 says 2 members with the head CNIC 42101-1234567-1, when the adult member uses the same CNIC 42101-1234567-1, then the family is refused with the member-CNIC message and nothing is saved.
- R28-b: Given R5 says 3 members, when two adult members both use the CNIC 42201-7654321-9, then the family is refused and nothing is saved.
- R28-c: Given R5 says 4 members but the list has 3 entries, and an adult member uses the head's CNIC 42101-1234567-1, when the family is registered, then it is refused, nothing is saved, and both messages are shown (member count and member CNIC).

### R29: CNIC matching across families

- R29-a: Given a saved family has the head CNIC 42101-1234567-1, when a new family with the different head CNIC 42201-7654321-9 and an adult member CNIC 42101-1234567-1 is registered, then a match is found and the new family is flagged (member equals another family's head).
- R29-b: Given a saved family has an adult member CNIC 42201-7654321-9, when a new family with the different head CNIC 42301-2345678-2 has an adult member with the CNIC 42201-7654321-9, then a match is found (member equals another family's member).
- R29-c: Given a saved family has the head CNIC 42101-1234567-1 and an adult member CNIC 42301-2345678-2, when a new family's head uses the CNIC 42301-2345678-2, then a match is found and the new family is flagged (new head equals a saved member).
- R29-d: Given a saved family in Orangi has an adult member CNIC 42401-3456789-3, when a new family in Korangi with the head CNIC 42501-4567890-4 has an adult member with the CNIC 42401-3456789-3, then a match is found (the check covers all areas).
- R29-e: Given a saved family has the head "Ali Raza", age 40, with CNIC 42101-1234567-1 and phone 03001234567, when a new family has the head phone 03001234568 and an adult member "Ali Raza", age 40, with the different CNIC 42501-4567890-4 and the same phone 03001234567, then no match is found and the new family is not flagged (matching ignores names, ages and phones; R7a checks only the head's phone).
- R29-f: Given a saved family with the head CNIC 42101-1234567-1 has two children aged 10 and 5, when a new family with the head CNIC 42201-7654321-9 has two children aged 10 and 5, then no match is found and it is not flagged (children have no CNIC, so they never match).
- R29-g: Given a saved family has the head CNIC 42101-1234567-1, when a new family uses the same CNIC 42101-1234567-1 for its head, then it is refused by R7 and not saved or flagged (head duplicate is still a hard block).
- R29-h: Given a saved family with the head CNIC 42101-1234567-1 and the decision review has an adult member CNIC 42601-5678901-5, when a new family's head uses the CNIC 42601-5678901-5, then a match is found (detection checks every saved family, whatever its decision).

### R30: Flag the new family, keep its decision

- R30-a: Given a match on an adult member CNIC, when the new family is otherwise valid, then it is saved (the family count goes up by 1) and marked "possible duplicate, needs supervisor review"; it is not refused.
- R30-b: Given a match and an income of 16,000 rupees with 2 members (8,000 per person, eligible), when the new family is registered, then it is saved, the decision stays eligible, and the flag is set separately.
- R30-c: Given a match and an income of 24,002 rupees with 2 members (12,001 per person, not eligible), when the new family is registered, then it is saved, the decision stays not eligible, and the flag is set separately.
- R30-d: Given no CNIC match, when the family is registered, then it is saved and not flagged.
- R30-e: Given a match, when the new family is saved, then the saved family that matched is not flagged and none of its details change.

### R31: No ration while the flag is open

- R31-a: Given an eligible family that is flagged, when the volunteer tries to give ration, then it is refused with a clear message, no ration is given and the stock does not change (same as R16).
- R31-b: Given the supervisor marks the flag cleared, when ration is requested, then the eligible family can get ration under R16.
- R31-c: Given the supervisor marks the flag confirmed duplicate, when ration is requested, then the family is still refused and gets no ration.
- R31-d: Given an eligible family with no flag, when ration is requested, then it gets ration under R16 (the flag is what blocks, not the decision).
- R31-e: Given an eligible family with income 16,000 rupees and 2 members (8,000 per person), head CNIC 42101-1234567-1 and adult member CNIC 42201-7654321-9, when its confirmed duplicate flag is changed to cleared and ration is requested, then it can get ration under R16 (a confirmed duplicate is not final).

### R32: Supervisor resolution

- R32-a: Given a flagged family, when the supervisor marks it cleared, then the flag status becomes "cleared" and its R8 decision stays the same.
- R32-b: Given a flagged family, when the supervisor marks it confirmed duplicate, then the flag status becomes "confirmed duplicate" and its R8 decision stays the same.
- R32-c: Given a flagged family with head CNIC 42101-1234567-1 and an adult member CNIC 42201-7654321-9, when the supervisor resolves the flag, then only the flag status changes; the head details, member list, CNICs, phones and decision stay as they were.
- R32-d: Given the supervisor screen, when it is opened, then no login or password is asked in this version.
- R32-e: Given a volunteer is looking at a flagged family, when the volunteer tries to resolve the flag, then resolution is not available there; it is only on the supervisor screen.
- R32-f: Given a flagged family with head CNIC 42101-1234567-1, adult member CNIC 42201-7654321-9 and income 16,000 rupees with 2 members (eligible), when the supervisor changes its confirmed duplicate flag to cleared, then the flag status becomes "cleared", the R8 decision stays eligible, and no family detail, member, CNIC or phone changes.
- R32-g: Given a flagged family with head CNIC 42101-1234567-1, adult member CNIC 42201-7654321-9 and income 16,000 rupees with 2 members (eligible), whose flag the supervisor already marked cleared, when the supervisor changes the flag to confirmed duplicate, then the flag status becomes "confirmed duplicate" and the family is refused ration again under R31, with the R8 decision still eligible.

### R33: Volunteer message

- R33-a: Given a match, when the new family is saved, then the volunteer sees this message, with exactly this text: "This family may already be registered. Send it to the supervisor."
- R33-b: Given a match, when the flag message is shown, then it contains no CNIC (full or masked), no name and no other family's details.
- R33-c: Given a match, when the message is shown, then the new family has still been saved (the flag is not a refusal).
- R33-d: Given no match, when the family is saved, then the normal success message is shown and not the flagged message.

### R34: Supervisor view

- R34-a: Given a flagged family whose match is a saved family with the head CNIC 42101-1234567-1, when the supervisor opens the flag, then the matching family is shown and that CNIC appears as 42101-*******-1, never in full.
- R34-b: Given the matching family has an adult member CNIC 42201-7654321-9, when the supervisor view shows it, then it appears as 42201-*******-9, never in full.
- R34-c: Given a flagged family, when the volunteer view is shown, then the matching family and its details are not shown at all.
- R34-d: Given the matching family, when any screen other than the supervisor's view is shown, then that family is not shown; only the supervisor's view shows it (R9 masking still applies there).
- R34-e: Given saved family A has the head "Ali Raza" with CNIC 42101-1234567-1, and saved family B has the head "Sara Bibi" with CNIC 42401-3456789-3 and the adult member "Usman Tariq" with CNIC 42201-7654321-9, when a new family (head "Nadia Khan", CNIC 42301-2345678-2) with adult members "Adeel Khan" (CNIC 42101-1234567-1) and "Bilal Ahmed" (CNIC 42201-7654321-9) is saved and the supervisor opens its flag, then both saved family A and saved family B are shown, with 42101-*******-1 and 42201-*******-9 masked, never in full.
- R34-f: Given the same two matches, when the new family is saved, then it has one flag ("possible duplicate, needs supervisor review") and the two saved families are not changed.

### R35: Existing masking and error rules on new fields

- R35-a: Given the adult member "Sara Bibi" (age 20) has the CNIC "4210112345671" (no dashes) and the head age is 17, when the family is registered, then it is refused, nothing is saved, and both messages are shown (member CNIC and head age).
- R35-b: Given R5 says 4 members, the list has 3 entries, the adult member "Sara Bibi" (age 121, CNIC 42201-7654321-9) has the phone "0300123456", when the family is registered, then it is refused, nothing is saved, and all three messages are shown (member count, age, phone).
- R35-c: Given a saved family has the head CNIC 42101-1234567-1, and a new family has an adult member with the CNIC 42101-1234567-1 but an invalid age of 121, when the new family is registered, then it is refused, nothing is saved and no flag is created (errors win over flagging).
- R35-d: Given a flagged family with an adult member CNIC 42201-7654321-9, when any screen shows that CNIC, then it appears only as 42201-*******-9, never in full.

### R36: Volunteer family-list label

- R36-a: Given a flagged family with head "Ali Raza" (CNIC 42101-1234567-1) and adult member "Sara Bibi" (CNIC 42201-7654321-9), and a matching saved family with head "Usman Tariq" (CNIC 42401-3456789-3), when the volunteer opens the family list, then the flagged family shows the label "needs supervisor review", the matching saved family is not shown, and its CNIC 42401-3456789-3 is not shown in full or masked; the flagged family's own CNIC still appears as 42101-*******-1.
- R36-b: Given a family with no flag, when the volunteer opens the family list, then no flag label is shown for it (its CNIC is still masked under R9).
- R36-c: Given the flagged family from R36-a has been marked "confirmed duplicate" by the supervisor, when the volunteer opens the family list, then it shows the label "confirmed duplicate" and not "needs supervisor review", the matching saved family is not shown, and its CNIC 42401-3456789-3 is not shown in full or masked; the family's own CNIC still appears as 42101-*******-1.
- R36-d: Given a family whose flag is "cleared", when the volunteer opens the family list, then no flag label is shown for it (its CNIC is still masked under R9).

### R37: CSV "flagged" column

- R37-a: Given the R25 list has one eligible flagged family that got no ration (head CNIC 42101-1234567-1) and one eligible unflagged family that got no ration (head CNIC 42201-7654321-9), when the CSV is downloaded, then it has a "flagged" column with "yes" for the flagged family and "no" for the unflagged family.
- R37-b: Given a family in the R25 list whose flag is "cleared", when the CSV is downloaded, then its "flagged" column is "no".
- R37-c: Given a family in the R25 list whose flag is "confirmed duplicate", when the CSV is downloaded, then its "flagged" column is "yes".

## 5. Edge cases

- The head counts as one member; when R5 is 1, the list contains the head only.
- Adults are aged 18 or over; children are 0 to 17. A head must be 18 or over.
- A member can be older than the head; the relationship is not recorded.
- A child entry has only an age; there is no CNIC, phone or B-Form field to fill.
- A member phone is optional; when it is empty, no phone check applies. R7a uses only the head's phone.
- Two adult members in one family with the same CNIC are an error, not a flag.
- Matching is on the exact full CNIC; a shared area code or a shared masked prefix is not a match.
- A match can be with any saved family, in any area, whatever its R8 decision or flag status. More than one saved family can match.
- A new head CNIC equal to a saved head CNIC is still refused by R7; a new head equal to a saved member CNIC is a flag.
- Only the new family is flagged, even when several saved families match; the saved matching families are not changed.
- A flag is not an error, so the family is saved. If the same attempt also has errors, the errors win and nothing is saved or flagged.
- A flagged family can still be eligible by R8; the flag blocks ration separately.
- A cleared family is no longer blocked; a confirmed duplicate stays blocked until the supervisor changes it to cleared. A confirmed duplicate is not final.
- The supervisor resolution changes only the flag status.
- The volunteer family list shows "needs supervisor review" for an open flag and "confirmed duplicate" after the supervisor confirms it; "none" and "cleared" show no label. It never shows the matching family or any CNIC of the matching family; the family's own CNIC stays masked under R9.
- The R26 CSV has a "flagged" column for the R25 list: "yes" for "possible duplicate, needs supervisor review" or "confirmed duplicate", "no" for "none" or "cleared".
- A flagged eligible family that got no ration stays in the Feature 4 R25 list, marked as flagged.
- No family data exists before this change, so there are no old records without member CNICs to handle.
- The supervisor screen has no login in this version.

### Impact on existing rules and new inputs

- R5: the 1-to-20 members rule is unchanged; each registration now also needs a member list of exactly that size, with the head counted as one entry.
- R7: the head-to-head duplicate is unchanged and still refused; member CNICs are new, so a new head CNIC equal to a saved adult member's CNIC is a flag under R29, not an R7 duplicate. In this change R7's duplicate check covers head CNICs.
- R7a: unchanged and applies only to the head's phone; member phones do not take part.
- R8: unchanged; income per person still uses the R5 members number, and a flag never changes the decision.
- R9: unchanged; it now also covers member CNICs and the supervisor view; the volunteer flag message shows no CNIC at all. The volunteer family list still shows the flagged family's own CNIC masked under R9, but never the matching family's CNICs.
- R10: unchanged; every new member field saves nothing on error; a flag is not an error.
- R16: a flagged family is refused ration like a review family until the supervisor resolves it; a flagged eligible family is still blocked by the flag. A confirmed duplicate stays blocked until the supervisor changes it to cleared.
- Feature 4 reports: R25 keeps flagged eligible families that got no ration, marked as flagged; R22 and R23 count only families that actually got ration, so a flagged family that got nothing is not counted there; R24 uses no items for a flagged family that got nothing; R26 adds a "flagged" column to the CSV, "yes" for "possible duplicate, needs supervisor review" or "confirmed duplicate" and "no" for "none" or "cleared".
- New inputs needed in lib/ration-desk.ts (this file is not changed by this spec): the head's age; a member list where every entry has an age and each adult also has a name, CNIC and optional phone; a flag status per family ("none", "possible duplicate, needs supervisor review", "cleared", "confirmed duplicate"); a reference to the matching saved family or families for the supervisor view; a volunteer-list label and a CSV flag value derived from that flag status; and an action to set the flag status. AGENTS.md section 9 must be updated with the lead's agreement before any code.

## 6. Not included

- Editing or deleting families, other than the supervisor's flag-status change.
- SMS or WhatsApp messages.
- Printing.
- Matching on names, ages, phones or addresses.
- Login or user accounts.
- Merging duplicate families or moving members between families.
- The stock and distribution screens themselves; this change only states the ration gate for flagged families.

## 7. Questions and client answers

These are client answers for this change (2026-12-14); the lead approved the change.

| Question | Client's answer |
|---|---|
| R27: What does the registration form collect for members? | A list whose size equals R5, with the head counted as one. Head: the existing R1 to R6 fields plus age (18 to 120). Other adults (18+): name, age, CNIC required; phone optional. Children (0 to 17): age only, no CNIC, no phone, no B-Form. Member name follows R1; member CNIC follows R2; member phone follows R3. |
| R27: What are the age limits? | Whole numbers. Members 0 to 120; head 18 to 120, so a head aged 17 is refused. 18 and 120 are accepted; 121 is refused. |
| R28: Can two members of one family share a CNIC? | No. A member CNIC cannot equal the head's CNIC or another member's CNIC. This includes two members of the same family. It is an error: save nothing and show all errors (R10). |
| R29: How is a household duplicate detected? | By CNIC only, never names, ages or phones. A match is any adult member CNIC in the new family equal to the CNIC of the head or an adult member of any other saved family, in any area; also a new head CNIC equal to a saved adult member CNIC. A head equal to another head is still refused by R7. |
| R30: What happens on a match? | Flag, do not block. Save the family and mark it "possible duplicate, needs supervisor review". Keep the R8 decision as it is; the flag is separate. Flag the new family only. |
| R31: Does a flagged family get ration? | No, until the supervisor resolves the flag; the same behaviour as R16 for review families. A cleared family follows R16; a confirmed duplicate stays blocked until the supervisor changes it to cleared. A confirmed duplicate is not final. |
| R32: How does a supervisor clear a flag? | On a separate supervisor screen, with no login in this version. The supervisor sets the flag to "cleared" or "confirmed duplicate" and can change a resolved flag later, including confirmed duplicate to cleared. This is a status change only; no family details or decision are edited. |
| R33: What does the volunteer see? | This message, with exactly this text: "This family may already be registered. Send it to the supervisor." No CNIC (full or masked), no name and no other family's details. |
| R34: What does the supervisor see? | The matching saved family or every matching saved family, with CNICs masked under R9. Only the supervisor's view shows them. The new family still has one flag. |
| R35: Do R9 and R10 still apply to new fields? | Yes. Masking applies to every new CNIC field, and any error saves nothing and shows all errors at once. A flag is not an error. |
| R27: Does an adult member's name follow R1? | Yes. A 1-character name is refused; a 2-character name is accepted at the minimum. |
| R31/R32: Is "confirmed duplicate" final? | No. The supervisor can change it to cleared later. It is a status change only; editing family details stays out of scope. |
| R34: What if more than one saved family matches? | The supervisor sees every matching saved family, with CNICs masked under R9. The new family still gets one flag. |
| R36: What does the volunteer family list show for a flagged family? | "needs supervisor review" while the flag is "possible duplicate, needs supervisor review"; "confirmed duplicate" once the supervisor confirms it; no label for "none" or "cleared". It never shows the matching family or any CNIC of the matching family; the family's own CNIC stays masked under R9. |
| R26: Does the CSV have a "flagged" column? | Yes, for the R25 list: "yes" for "possible duplicate, needs supervisor review" or "confirmed duplicate"; "no" for "none" or "cleared". |
| R29: What about families saved before this change? | No family data exists before this change, so nothing old needs handling. |
| R7a: Do member phones need to be unique? | No. R7a applies only to the head's phone. |
| R25: Does a flagged eligible family appear in the report? | Yes, a flagged eligible family that got no ration stays in the R25 list, marked as flagged. |
| R5: Does the new member list change the members rule? | No. R5 stays 1 to 20; the list size must equal that number, with the head counted as one. |

## 8. Change log

- v1 (2026-12-14): first version of this change, household duplicate detection for Feature 1 Families, from client answers for this change.
- v2 (2026-12-14): added every matching saved family in the supervisor view with one flag (R34-e, R34-f); made a confirmed duplicate changeable to cleared (R31-e, R32-f); added the volunteer list label (R36); added the CSV "flagged" column (R37); required member names to follow R1 (R27-ad, R27-ae); recorded that no old family data exists.
- v3 (2026-12-14): the volunteer list shows "confirmed duplicate" after the supervisor confirms it (R36, R36-c, R36-d); "needs supervisor review" is only for the open flag.
- v4 (2026-12-14): added R27-af (an empty member age is refused) and R32-g (a cleared flag changed to confirmed duplicate blocks ration again).
