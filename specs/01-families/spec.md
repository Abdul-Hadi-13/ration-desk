# Spec: Register a family

- Feature: 01 Families
- Status: Draft
- Date: 2026-12-14

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal

The welfare desk writes families in a paper register, so the same family can collect ration twice and wrong details go unnoticed. The desk needs one reliable record per family: the volunteer enters the head's details once, the app checks them, refuses duplicates, and decides whether the family is eligible, needs a supervisor's review, or is not eligible. CNICs must stay private on screen.

## 2. User stories

- As a desk volunteer, I want to register a family with its head's name, CNIC, phone, area, members and income, so that the desk keeps a record of who needs ration.
- As a desk volunteer, I want the app to check every field and show all mistakes at once, so that I do not save wrong details.
- As a desk volunteer, I want a duplicate CNIC to be refused with its own message, so that one family cannot collect ration twice.
- As a desk volunteer, I want the app to decide eligible / review / not eligible from income per person, so that the same rule is applied to every family.
- As a desk volunteer, I want review and not-eligible families to be saved with their decision, so that the supervisor can see difficult cases later.
- As a desk volunteer, I want CNICs hidden on screen, so that private identity numbers are not exposed.

## 3. Rules

- R1: The head of the family must have a name. Clean it first: remove spaces at the start and end, and replace repeated spaces inside with a single space. After cleaning, the name must be 2 to 60 characters long. Allowed characters are letters (English or Urdu), spaces, full stop, hyphen and apostrophe. Digits and all other symbols are refused.
- R2: The CNIC must be exactly 5 digits, a dash, 7 digits, a dash and 1 digit. Only digits and those two dashes are allowed. No spaces, and no missing or extra dashes.
- R3: The phone must be exactly 11 digits and start with 03. No +92, no spaces and no dashes.
- R4: The area must be one of these five: Naya Nazimabad, Orangi, Korangi, Lyari, Malir. Spelling and capital/small letters must match exactly: "Orangi" is accepted, "orangi" is refused.
- R5: The number of family members must be a whole number from 1 to 20.
- R6: The monthly income of the whole family must be a whole number of rupees from 0 to 10,000,000, including both ends. 0 is allowed. Negative numbers and decimals are refused.
- R7: The same CNIC cannot be registered twice. A duplicate CNIC is refused with its own error message, separate from the field errors.
- R7a: The same phone number cannot be used by two registered families, even when their CNICs are different. A review or not-eligible family also holds its phone, because it is saved. If the phone is already used, the new family is refused with a clear message that must contain both parts: (a) the phone number is already registered, and (b) the next step - check the number you typed, and if it is correct, ask the supervisor. The exact wording is not fixed and is decided later in plan.md. The message must not show any CNIC text of any kind, neither full nor masked, including the new family's own CNIC (R9 masking still applies everywhere else a CNIC is shown). A rejected attempt saves nothing, so it does not hold the phone. Other wrong fields are reported at the same time, following R10.
- R8: Eligibility is decided by income per person: the income divided by the number of members, calculated exactly with no rounding. Up to 8,000 per person is eligible; above 8,000 and up to 12,000 is review; above 12,000 is not eligible. Every family that passes R1 to R7a is saved with its decision, including review and not eligible.
- R9: A CNIC is always shown masked as 42101-*******-1: first 5 digits, seven stars, last digit. This applies everywhere a CNIC appears on screen: the family list, the success message and error messages. The full CNIC may be stored internally but must never be shown.
- R10: If anything is wrong, including a duplicate CNIC or a phone used by another family, nothing is saved and all errors are shown at once, with one clear message per wrong field. A failed attempt must never change an existing family.

## 4. Acceptance criteria

### R1: Name

- R1-a: Given a valid registration with the name "Ali Raza", when the volunteer registers the family, then it is accepted and saved.
- R1-b: Given the name "  Ali   Raza  ", when the family is registered, then the saved name is "Ali Raza" (ends trimmed, inner spaces collapsed) and the family is accepted.
- R1-c: Given the name "Al", when the family is registered, then it is accepted (at the 2-character minimum).
- R1-d: Given the name "A", when the family is registered, then it is refused with the name message and nothing is saved (just below the minimum).
- R1-e: Given the name "Ali", when the family is registered, then it is accepted (just above the minimum).
- R1-f: Given the 60-character name "MuhammadAbdulRahmanKhanMuhammadAbdulRahmanKhanWelfareFamilyA", when the family is registered, then it is accepted (at the 60-character maximum).
- R1-g: Given that same name with one extra letter "B" at the end (61 characters), when the family is registered, then it is refused with the name message and nothing is saved (just above the maximum).
- R1-h: Given a 59-character name (the 60-character example without its last letter), when the family is registered, then it is accepted (just below the maximum).
- R1-i: Given the name "Ali 2", when the family is registered, then it is refused because the name contains a digit.
- R1-j: Given the name "Ali, Khan", when the family is registered, then it is refused because the name contains a comma.
- R1-k: Given the names "M. Ali-Khan" and "O'Brien", when each family is registered, then both are accepted (full stop, hyphen and apostrophe are allowed).
- R1-l: Given the name "علی خان", when the family is registered, then it is accepted (Urdu letters are allowed).
- R1-m: Given an empty name, or a name of only spaces "   ", when the family is registered, then it is refused with the name message and nothing is saved (the name is required).

### R2: CNIC format

- R2-a: Given the CNIC "42101-1234567-1", when the family is registered, then it is accepted (5 digits, 7 digits, 1 digit).
- R2-b: Given the CNIC "4210-1234567-1", when the family is registered, then it is refused (area part has 4 digits, just below 5).
- R2-c: Given the CNIC "421011-1234567-1", when the family is registered, then it is refused (area part has 6 digits, just above 5).
- R2-d: Given the CNIC "42101-123456-1", when the family is registered, then it is refused (middle part has 6 digits, just below 7).
- R2-e: Given the CNIC "42101-12345678-1", when the family is registered, then it is refused (middle part has 8 digits, just above 7).
- R2-f: Given the CNIC "42101-1234567-", when the family is registered, then it is refused (last part has 0 digits, just below 1).
- R2-g: Given the CNIC "42101-1234567-12", when the family is registered, then it is refused (last part has 2 digits, just above 1).
- R2-h: Given the CNIC "4210112345671", when the family is registered, then it is refused (the two dashes are missing).
- R2-i: Given the CNIC "42101 1234567 1", when the family is registered, then it is refused (spaces are not allowed).
- R2-j: Given the CNIC "4210A-1234567-1", when the family is registered, then it is refused (a letter is not allowed).
- R2-k: Given an empty CNIC, when the family is registered, then it is refused with the CNIC message.

### R3: Phone

- R3-a: Given the phone "03001234567", when the family is registered, then it is accepted (11 digits).
- R3-b: Given the phone "0300123456", when the family is registered, then it is refused (10 digits, just below 11).
- R3-c: Given the phone "030012345678", when the family is registered, then it is refused (12 digits, just above 11).
- R3-d: Given the phone "13001234567", when the family is registered, then it is refused (it does not start with 03).
- R3-e: Given the phone "03331234567", when the family is registered, then it is accepted (it starts with 03).
- R3-f: Given the phone "+923001234567", when the family is registered, then it is refused (+92 is not allowed).
- R3-g: Given the phone "0300 1234567", when the family is registered, then it is refused (spaces are not allowed).
- R3-h: Given an empty phone, when the family is registered, then it is refused with the phone message.

### R4: Area

- R4-a: Given the area "Orangi", when the family is registered, then it is accepted.
- R4-b: Given the area "orangi", when the family is registered, then it is refused (capital letters do not match).
- R4-c: Given the area "NayaNazimabad", when the family is registered, then it is refused (the space is missing).
- R4-d: Given the area "Clifton", when the family is registered, then it is refused (not one of the five areas).
- R4-e: Given no area chosen, when the family is registered, then it is refused with the area message.

### R5: Members

- R5-a: Given 1 family member, when the family is registered, then it is accepted (at the minimum).
- R5-b: Given 0 family members, when the family is registered, then it is refused (just below the minimum).
- R5-c: Given 2 family members, when the family is registered, then it is accepted (just above the minimum).
- R5-d: Given 19 family members, when the family is registered, then it is accepted (just below the maximum).
- R5-e: Given 20 family members, when the family is registered, then it is accepted (at the maximum).
- R5-f: Given 21 family members, when the family is registered, then it is refused (just above the maximum).
- R5-g: Given 2.5 family members, when the family is registered, then it is refused (it is not a whole number).
- R5-h: Given the members field is empty, when the family is registered, then it is refused with the members message and nothing is saved.

### R6: Monthly income

- R6-a: Given a monthly income of 0 rupees, when the family is registered, then it is accepted (0 is allowed).
- R6-b: Given a monthly income of -1 rupees, when the family is registered, then it is refused (just below 0).
- R6-c: Given a monthly income of 1 rupee, when the family is registered, then it is accepted (just above 0).
- R6-d: Given a monthly income of 9,999,999 rupees, when the family is registered, then it is accepted (just below 10,000,000).
- R6-e: Given a monthly income of 10,000,000 rupees, when the family is registered, then it is accepted (at the maximum).
- R6-f: Given a monthly income of 10,000,001 rupees, when the family is registered, then it is refused (just above the maximum).
- R6-g: Given a monthly income of 5,000.5 rupees, when the family is registered, then it is refused (decimals are not allowed).
- R6-h: Given the income field is empty, when the family is registered, then it is refused with the income message and nothing is saved; an empty income is never treated as 0.

### R7: Duplicate CNIC

- R7-a: Given the CNIC 42101-1234567-1 is already registered, when a family with the same CNIC is registered again, then it is refused with the duplicate message, no second family is saved, and the first family stays unchanged.
- R7-b: Given the CNIC 42101-1234567-1 is registered, when the same CNIC is registered with a different phone and area, then it is still refused (the duplicate check is only about the CNIC).
- R7-c: Given the CNIC 42101-1234567-1 is registered, when a family with the different CNIC 42201-7654321-9 and the same name and a different phone 03211234567 is registered, then it is accepted.
- R7-d: Given a failed attempt for CNIC 42101-1234567-1 with a wrong phone, when the same CNIC is later registered with all fields valid, then it is accepted (a failed attempt does not reserve the CNIC).

### R7a: Phone used by another family

- R7a-a: Given a family with the phone 03001234567 is already registered (CNIC 42101-1234567-1), when a new family with the different CNIC 42201-7654321-9 and the same phone 03001234567 is registered, then it is refused with a message that says the phone number is already registered, nothing is saved, the number of registered families stays 1, and the message contains no CNIC at all, neither full nor masked.
- R7a-b: Given the same new family (CNIC 42201-7654321-9) is not yet registered, when it is registered with the unused phone 03001234568, then it is accepted and the number of registered families becomes 2.
- R7a-c: Given a family with the CNIC 42101-1234567-1 and the phone 03001234567 is registered, when a family with the same CNIC and the same phone 03001234567 is registered again, then it is refused, nothing is saved, and both errors are shown at once: the duplicate-CNIC message (which may show the masked CNIC 42101-*******-1 under R9) and the duplicate-phone message (which contains no CNIC at all, including the new family's own CNIC).
- R7a-d: Given an attempt with the unused phone 03001234569 is rejected because the name is "A" (1 character), so nothing is saved, when a family with valid details and the same phone 03001234569 is registered, then it is accepted and the number of registered families becomes 1 (the rejected attempt did not hold the phone).
- R7a-e: Given a family with the phone 03001234570 is registered and its decision is review (income 8,001 rupees, 1 member), when a different family with the CNIC 42401-3456789-3 and the same phone 03001234570 is registered, then it is refused with the phone message and nothing is saved (a review family still holds its phone).
- R7a-f: Given a family in Orangi with the phone 03001234571 is registered (CNIC 42501-4567890-4), when a different family in Korangi with the CNIC 42601-5678901-5 and the same phone 03001234571 is registered, then it is refused with the phone message and nothing is saved (the phone check covers all areas).
- R7a-g: Given a family with the phone 03001234567 is registered (CNIC 42101-1234567-1), when a new family with the different CNIC 42701-6789012-6 and the same phone 03001234567 is registered, then it is refused and the message contains no CNIC text of any kind: neither family's CNIC, full or masked (no 42101-*******-1 and no 42701-*******-6).
- R7a-h: Given a family with the phone 03001234572 is registered (CNIC 42801-7890123-7), when a new family with the different CNIC 42901-8901234-8 and the same phone 03001234572 is registered, then it is refused and the message has both parts: (a) it says the phone number is already registered, and (b) it tells the volunteer to check the number typed, and if it is correct, to ask the supervisor.

### R8: Decision from income per person

- R8-a: Given an income of 7,999 rupees and 1 member (7,999 per person), when the family is registered, then the decision is eligible (just below 8,000).
- R8-b: Given an income of 8,000 rupees and 1 member (8,000 per person), when the family is registered, then the decision is eligible (at 8,000).
- R8-c: Given an income of 8,001 rupees and 1 member (8,001 per person), when the family is registered, then the decision is review (just above 8,000).
- R8-d: Given an income of 11,999 rupees and 1 member (11,999 per person), when the family is registered, then the decision is review (just below 12,000).
- R8-e: Given an income of 12,000 rupees and 1 member (12,000 per person), when the family is registered, then the decision is review (at 12,000).
- R8-f: Given an income of 12,001 rupees and 1 member (12,001 per person), when the family is registered, then the decision is not eligible (just above 12,000).
- R8-g: Given an income of 31,996 rupees and 4 members (7,999 per person), when the family is registered, then the decision is eligible (just below 8,000).
- R8-h: Given an income of 32,000 rupees and 4 members (8,000 per person), when the family is registered, then the decision is eligible (at 8,000).
- R8-i: Given an income of 32,004 rupees and 4 members (8,001 per person), when the family is registered, then the decision is review (just above 8,000).
- R8-j: Given an income of 47,996 rupees and 4 members (11,999 per person), when the family is registered, then the decision is review (just below 12,000).
- R8-k: Given an income of 48,000 rupees and 4 members (12,000 per person), when the family is registered, then the decision is review (at 12,000).
- R8-l: Given an income of 48,004 rupees and 4 members (12,001 per person), when the family is registered, then the decision is not eligible (just above 12,000).
- R8-m: Given an income of 24,001 rupees and 3 members (8,000.33 per person), when the family is registered, then the decision is review (rounding down to 8,000 would wrongly make it eligible).
- R8-n: Given an income of 36,001 rupees and 3 members (12,000.33 per person), when the family is registered, then the decision is not eligible (rounding down to 12,000 would wrongly make it review).
- R8-o: Given an income of 8,001 rupees and 1 member (review), when the family is registered, then it is saved with the decision review.
- R8-p: Given an income of 12,001 rupees and 1 member (not eligible), when the family is registered, then it is saved with the decision not eligible.
- R8-q: Given an income of 0 rupees and 20 members (0 per person), when the family is registered, then the decision is eligible.
- R8-r: Given an income of 10,000,000 rupees and 1 member (10,000,000 per person), when the family is registered, then the decision is not eligible.

### R9: Masked CNIC on screen

- R9-a: Given a family was registered with the CNIC "42101-1234567-1", when the family list is shown, then the CNIC appears as "42101-*******-1" and the full CNIC does not appear.
- R9-b: Given the same family is registered, when the success message is shown, then it contains "42101-*******-1" and not the full CNIC.
- R9-c: Given the CNIC 42101-1234567-1 is already registered, when a duplicate attempt is refused, then any CNIC in the duplicate message is shown as "42101-*******-1" and not in full.
- R9-d: Given any valid CNIC, when it is shown on screen, then the masked form is exactly 15 characters: 5 digits, a dash, 7 stars, a dash and 1 digit.

### R10: All errors, nothing saved

- R10-a: Given the name "A" and the phone "0300123456" with all other fields valid, when the family is registered, then it is refused, nothing is saved, and two messages are shown (one for the name, one for the phone).
- R10-b: Given the name "A", the CNIC "4210112345671", the phone "0300", the area "Clifton", 21 members and an income of -5, when the family is registered, then it is refused, nothing is saved, and six messages are shown (one per wrong field).
- R10-c: Given a family is registered with the phone 03001234567, when a duplicate attempt for the same CNIC uses the phone 03211234567, then the attempt is refused and the saved family still has the phone 03001234567 and all its other details.
- R10-d: Given the only wrong field is an income of 5,000.5 rupees, when the family is registered, then it is refused, nothing is saved, and exactly one message (for income) is shown.

## 5. Edge cases

- The name is cleaned before both the length check and the save; the cleaned name is what gets stored.
- Names may mix English and Urdu letters, for example "Ali خان".
- Full stop, hyphen and apostrophe are allowed anywhere in the name, including next to each other.
- A name made only of spaces becomes empty after cleaning and is refused as a missing name.
- CNIC and phone are not trimmed: a space anywhere makes them invalid instead of being ignored.
- A malformed CNIC can never be a duplicate; if the CNIC is both registered and another field is wrong, all messages (including the duplicate one) are shown together.
- Income 0 with any number of members from 1 to 20 gives 0 per person and is eligible.
- An empty members or income field is a missing value, not 0.
- The income maximum of 10,000,000 is inclusive; 10,000,001 is refused before any decision is calculated.
- Review and not-eligible families are stored exactly like eligible ones; only their decision differs.
- A failed attempt leaves all saved data as it was, including the original family's phone, area and decision.
- Two families may share a name, but they cannot share a phone number: a second family with the same phone is refused even when its CNIC is different (R7a).
- The same decision thresholds apply to every family size; only income per person matters.

## 6. Not included

- Editing or deleting a family, including changing a saved decision.
- SMS or WhatsApp messages.
- Printing.
- Stock management and ration distribution (later features).
- The supervisor's review workflow.

## 7. Questions and client answers

These are the client's answers from the meeting (recorded in this spec on 2026-12-13).

| Question | Client's answer |
|---|---|
| R1: What are the name rules? | Name is required. Trim the ends and collapse repeated inner spaces. Length 2 to 60 after cleaning. Allowed: letters (English or Urdu), spaces, dot, hyphen, apostrophe. Digits and other symbols are refused. |
| R2: What CNIC format is accepted? | Exactly 5 digits, a dash, 7 digits, a dash and 1 digit. Digits and the two dashes only. No spaces, no missing dashes. |
| R3: What phone format is accepted? | Exactly 11 digits starting with 03. No +92, spaces or dashes. |
| R4: How is the area chosen? | A list of the 5 areas. Spelling and case are exact: "Orangi" accepted, "orangi" refused. |
| R5: How many members are allowed? | A whole number from 1 to 20. |
| R6: What income values are allowed? | Whole rupees from 0 to 10,000,000. 0 is allowed. Negative numbers and decimals are refused. |
| R7: Can the same CNIC be registered twice? | No. A duplicate has its own error message. |
| R7a: Can two families share a phone number? | No. A phone number can belong to only one registered family. A new family with a used phone is refused, nothing is saved, and the message must not show any CNIC at all, not even masked. If other fields are also wrong, all errors are shown at once. |
| R7a: Does a rejected attempt reserve the phone? | No. A rejected attempt saves nothing (R10), so the phone stays free for a later valid registration. |
| R7a: Do review and not-eligible families count as registered for the phone? | Yes. They are saved, so their phone is taken. |
| R7a: Can the duplicate-phone message show a CNIC? | No. It must not show any CNIC text of any kind, not even masked, including the new family's own CNIC. R9 masking still applies everywhere else a CNIC is shown. |
| R7a: What must the duplicate-phone message contain? | Both parts: (a) the phone number is already registered, and (b) check the number you typed, and if it is correct, ask the supervisor. The exact wording is not fixed; it is decided later in plan.md. |
| R7a: What if both the CNIC and the phone are duplicates? | Show both errors at once (R10). The duplicate-CNIC message may show the masked CNIC under R9; the duplicate-phone message shows no CNIC at all. |
| R7a: When is the exact message wording decided? | Later, in plan.md. The spec only requires both parts to be present. |
| R7a: How is the phone matched? | By the exact 11-digit string, checked across all areas. |
| R8: How is the decision calculated? | Divide income by members exactly, with no rounding. Up to 8,000 per person is eligible; above 8,000 and up to 12,000 is review; above 12,000 is not eligible. Every valid family is saved with its decision, including review and not eligible. |
| R9: How is the CNIC shown? | Masked as 42101-*******-1 everywhere a CNIC appears on screen (list, success message, error message). The full CNIC may be stored internally but is never shown. |
| R10: What happens when a field is wrong? | Save nothing and show all errors at once, one clear message per wrong field. A failed attempt never changes an existing family. |

## 8. Change log

- v1 (2026-12-13): first version, written from CLIENT-BRIEF.md and the client meeting answers for R1 to R10.
- v2 (2026-12-13): added R7a, one phone number per registered family, from the client answer approved by the lead.
- v3 (2026-12-13): added R7a criteria and client answers for rejected attempts, review families, message wording and cross-area phone checks.
- v4 (2026-12-13): made "no CNIC at all" a hard rule for the duplicate-phone message and added the required next step.
- v5 (2026-12-13): required both message parts, extended "no CNIC" to every CNIC including the new family's own, and clarified the both-duplicates case.
- v6 (2026-12-14): replaced masked CNICs used as inputs in R7-a to R7-d and R7a-a to R7a-h with full made-up CNICs; masked CNICs stay only for what is shown on screen.
- v7 (2026-12-14): corrected R7-c to use a different phone so it no longer contradicts R7a, and changed R9-c to use the full made-up CNIC as input with the masked form only in the expected message.
- v8 (2026-12-14): added R5-h and R6-h for empty members and income fields, and an edge case that an empty field is a missing value, not 0.
