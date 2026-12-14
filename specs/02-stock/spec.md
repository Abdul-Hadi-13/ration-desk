# Spec: Manage stock

- Feature: 02 Stock
- Status: Draft
- Date: 2026-12-14

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal

Today the desk does not know how much flour, rice, sugar, oil and daal it has, so stock runs out without warning and families are turned away. The desk needs one reliable count of the five items: volunteers add stock when it arrives, the app shows the current amount of every item, and a clear warning names every item that is running low. The app also shows the two ration packages, so the volunteer knows how much one family needs. Stock must never go below 0.

## 2. User stories

- As a desk volunteer, I want to add stock when it arrives, so that the app always shows what the desk really has.
- As a desk volunteer, I want wrong quantities refused with a clear message and no change, so that a typing mistake does not damage the stock count.
- As a desk volunteer, I want to see the current amount of every item with its unit, so that I know what is available.
- As a desk volunteer, I want a clear warning that names every item running low, so that I can ask for more before it runs out.
- As a desk volunteer, I want to see the Small and Large packages, so that I know how much one family gets.
- As a supervisor, I want the stock never to go below 0, so that the numbers can be trusted.

## 3. Rules

- R11: The desk keeps exactly five items: flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). Every item starts at 0. Each item has its own amount, and adding to one item never changes another. Each desk keeps its own stock: two desks never share stock. Saved stock is restored exactly when the data is loaded again.
- R12: A volunteer adds stock by choosing one of the five items and typing a quantity. The quantity must be a whole number above 0 (1 or more). An empty field is a missing value, not 0. The item name must be exactly one of the five names: flour, rice, sugar, oil, daal (spelling and small letters must match). A valid quantity is added to the amount already in stock. There is no upper limit in this version. If the item or the quantity is wrong, nothing changes, a clear message is shown for each wrong field, and all wrong fields are reported at once.
- R13: Each family gets a package based on its size. Family size 1 to 4 members gets the Small package. Family size 5 or more members gets the Large package. The Small package is flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg. The Large package is flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg. The stock page shows both packages. Giving the package to a family is part of Feature 3.
- R14: An item is running low when its amount is at or below its low level. The low level is the amount of two Large packages: flour 40 kg, rice 20 kg, sugar 8 kg, oil 8 litres, daal 8 kg. Exactly at the low level counts as low. The page shows one clear warning that names every item that is running low. The warning shows and hides as the stock changes, and no warning is shown when no item is low. The exact wording is decided later in the plan.
- R15: Stock can never go below 0. A refused action never reduces any amount. Adding stock only increases amounts.

## 4. Acceptance criteria

### R11: Five items, starting at 0

- R11-a: Given a new desk with no saved data, when the stock is shown, then it lists exactly five items, flour, rice, sugar, oil and daal, and every amount is 0.
- R11-b: Given the stock is shown, when the units are read, then flour, rice, sugar and daal are in kg and oil is in litres.
- R11-c: Given the stock is shown, when the item list is read, then the five items appear in this order: flour, rice, sugar, oil, daal.
- R11-d: Given a new desk, when 25 kg of flour is added, then flour is 25 and rice, sugar, oil and daal are still 0.
- R11-e: Given two new desks, when 30 kg of rice is added to the first desk, then the first desk shows rice 30 and the second desk still shows rice 0.
- R11-f: Given a desk with flour 25 and oil 6, when its data is saved and a new desk is made from that data, then the new desk shows flour 25, oil 6 and rice, sugar and daal at 0.
- R11-g: Given saved data from the earlier version that holds only families, when a new desk is made from it, then the families are kept and every stock amount is 0.
- R11-h: Given saved data that is not valid, when a new desk is made from it, then the desk starts empty: no families and every stock amount 0.

### R12: Adding stock

- R12-a: Given flour is 0, when the volunteer adds 50 of flour, then it is accepted and flour is 50.
- R12-b: Given flour is 50, when the volunteer adds 30 more of flour, then flour is 80 (the quantity is added to the existing amount).
- R12-c: Given a quantity of 1, when it is added to rice, then it is accepted and rice is 1 (at the minimum).
- R12-d: Given rice is 10, when the volunteer adds a quantity of 0, then it is refused with the quantity message, nothing changes and rice stays 10 (just below the minimum).
- R12-e: Given rice is 10, when the volunteer adds a quantity of 2, then it is accepted and rice is 12 (just above the minimum).
- R12-f: Given sugar is 15, when the volunteer adds a quantity of -5, then it is refused with the quantity message and sugar stays 15.
- R12-g: Given oil is 8, when the volunteer adds a quantity of 2.5, then it is refused with the quantity message because it is not a whole number, and oil stays 8.
- R12-h: Given daal is 4, when the volunteer leaves the quantity empty, then it is refused with the quantity message, the empty field is not treated as 0, and daal stays 4.
- R12-i: Given the item "wheat", when the volunteer adds 10, then it is refused with the item message and no stock changes.
- R12-j: Given the item "Flour" with a capital letter, when the volunteer adds 10, then it is refused with the item message because the spelling must match exactly, and no stock changes.
- R12-k: Given the item "wheat" and a quantity of -5 together, when the volunteer adds them, then it is refused, nothing changes and two messages are shown at once, one for the item and one for the quantity.
- R12-l: Given rice is 0, when the volunteer adds 100,000, then it is accepted and rice is 100,000 (there is no upper limit).

### R13: Packages

- R13-a: Given the stock page is open, when the Small package is shown, then it reads flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg.
- R13-b: Given the stock page is open, when the Large package is shown, then it reads flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg.
- R13-c: Given a family of 1 member, when its package is decided, then it is the Small package (at the lowest family size).
- R13-d: Given a family of 4 members, when its package is decided, then it is the Small package (at the top of the Small range).
- R13-e: Given a family of 5 members, when its package is decided, then it is the Large package (just above the Small range).
- R13-f: Given a family of 20 members, when its package is decided, then it is the Large package (the largest family allowed by Feature 1).

### R14: Low-stock warning

- R14-a: Given a new desk where every amount is 0, when the stock page is shown, then the warning names all five items as running low.
- R14-b: Given flour is 39, when the warning is checked, then flour is running low (just below the level of 40).
- R14-c: Given flour is 40, when the warning is checked, then flour is running low (exactly at the level).
- R14-d: Given flour is 41, when the warning is checked, then flour is not running low (just above the level).
- R14-e: Given rice is 20, then rice is running low (at the level of 20); given rice is 21, then rice is not running low (just above).
- R14-f: Given sugar is 8, then sugar is running low (at the level of 8); given sugar is 9, then sugar is not running low (just above).
- R14-g: Given oil is 8, then oil is running low (at the level of 8 litres); given oil is 9, then oil is not running low (just above).
- R14-h: Given daal is 8, then daal is running low (at the level of 8); given daal is 9, then daal is not running low (just above).
- R14-i: Given flour 40, rice 20, sugar 50, oil 8 and daal 100, when the warning is checked, then it names flour, rice and oil, and does not name sugar or daal.
- R14-j: Given flour is 30 (running low), when 11 kg of flour is added, then flour is 41 and flour is no longer in the warning.
- R14-k: Given flour 41, rice 21, sugar 9, oil 9 and daal 9, when the stock page is shown, then no warning is shown.

### R15: Never below 0

- R15-a: Given a new desk, when nothing has been added, then every amount is 0 and none is below 0.
- R15-b: Given flour is 30, when the volunteer adds a quantity of -5, then it is refused and flour stays 30 (a refused action never reduces stock).
- R15-c: Given flour is 30 and rice is 12, when an add of 0 to flour is refused, then flour is still 30, rice is still 12 and sugar, oil and daal are unchanged.
- R15-d: Given flour is 0, when the volunteer adds a quantity of -1, then it is refused and flour stays 0, not -1 (at the floor).

## 5. Edge cases

- Stock amounts are always whole numbers, because only whole-number quantities can be added.
- Each item has its own unit: kg for flour, rice, sugar and daal, and litres for oil.
- A refused add leaves all five amounts exactly as they were, including the other items.
- An empty or non-numeric quantity is a missing value and is refused; it is never counted as 0.
- Exactly at the low level counts as low, so an item at 40 kg flour still shows the warning.
- An item with stock 0 is always running low.
- Adding stock to one item can remove only that item from the warning; other low items stay in it.
- After a page reload the same amounts and the same warning are shown.
- A wrong quantity that was added by mistake cannot be corrected in this version; the stock can only go up.
- Taking stock out when ration is given is Feature 3; this feature only adds stock and shows it.

## 6. Not included

- Removing, correcting or editing stock by hand.
- Adding new items or changing the five items, their units or the package amounts.
- Giving ration to a family and reducing stock (Feature 3).
- Monthly stock-used report (Feature 4).
- A history of who added what and when.
- Expiry dates, suppliers or prices.
- SMS or WhatsApp messages.
- Printing.

## 7. Questions and client answers

Rows marked "Brief" come directly from the client brief. Rows marked "Client answer (confirmed)" were confirmed by the client on 2026-12-14.

| Question | Answer | Source |
|---|---|---|
| R11: Which items does the desk keep, and with which units? | Five items: flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg). Stock starts at 0. | Brief |
| R12: What quantity can be added? | A whole number above 0. | Brief |
| R12: Is there an upper limit on one addition? | No upper limit in this version. | Client answer (confirmed) |
| R12: Is an item name accepted with different capital letters? | No. The name must match exactly (for example "Flour" is refused). | Client answer (confirmed) |
| R12: If the item and the quantity are both wrong, what is shown? | Both messages at once, and nothing changes. | Client answer (confirmed) |
| R13: Which package does a family get? | Small for 1 to 4 members, Large for 5 or more, with the amounts in R13. | Brief |
| R13: How is the package size tested in this feature? | A small rule in the business rules decides Small or Large from the member count and is tested in this feature; the stock page shows both packages. Feature 3 uses the rule later when giving ration. | Client answer (confirmed) |
| R14: Does the app warn when an item is running low? | Yes, with a clear warning that names every low item. | Brief |
| R14: When exactly is an item running low? | At or below the amount of two Large packages: flour 40, rice 20, sugar 8, oil 8, daal 8. Exactly at the level counts as low. | Client answer (confirmed) |
| R14: Does the warning also show when an item is 0? | Yes. 0 is at or below the low level. | Client answer (confirmed) |
| R15: Can stock go below 0? | Never. | Brief |
| R15: Can a volunteer take stock out by hand or undo a mistaken add? | No, not in this version. | Client answer (confirmed) |

## 8. Change log

- v1 (2026-12-14): first version, written from CLIENT-BRIEF.md (R11 to R15). The low-stock level and four other details are assumptions waiting for the lead.
- v2 (2026-12-14): confirmed the assumption rows as client answers; clarified R13 so a business-rule package decision is tested in this feature and reused by Feature 3.
- v3 (2026-12-14): added R11-g and R11-h for old-version saved data and invalid saved data.