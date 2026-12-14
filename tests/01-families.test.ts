import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  maskCnic,
  type Family,
  type FamilyInput,
  type RationDesk,
  type Result,
  type Status,
} from "@/lib/ration-desk";

type SavedData = { version: 1; families: Family[] };

const VALID: FamilyInput = {
  name: "Ali Raza",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 32000,
};

const NAME_60 =
  "MuhammadAbdulRahmanKhanMuhammadAbdulRahmanKhanWelfareFamilyA";

function input(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return { ...VALID, ...overrides };
}

function newDesk(): RationDesk {
  return createRationDesk();
}

function families(desk: RationDesk): Family[] {
  return (desk.getData() as SavedData).families;
}

function errorOf(result: Result): string {
  expect(result.ok).toBe(false);
  if (result.ok) {
    throw new Error("Expected the registration to fail");
  }
  return result.error;
}

function expectAccepted(
  result: Result<{ status: Status }>,
  status?: Status,
): void {
  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error(`Expected success, got: ${result.error}`);
  }
  if (status !== undefined) {
    expect(result.status).toBe(status);
  }
}

function expectSaved(desk: RationDesk, cnic: string): Family {
  const saved = desk.getFamily(cnic);
  expect(saved).toBeDefined();
  if (!saved) {
    throw new Error(`Family ${cnic} was not saved`);
  }
  return saved;
}

function expectRefused(result: Result, message: string | RegExp): string {
  const error = errorOf(result);
  if (typeof message === "string") {
    expect(error).toContain(message);
  } else {
    expect(error).toMatch(message);
  }
  return error;
}

function expectDecision(
  members: number,
  income: number,
  status: Status,
): void {
  const desk = newDesk();
  expectAccepted(desk.registerFamily(input({ members, income })), status);
  expect(families(desk)).toHaveLength(1);
}

describe("R1: Name", () => {
  it('R1-a: accepts "Ali Raza"', () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ name: "Ali Raza" })));
    expect(families(desk)).toHaveLength(1);
    expect(expectSaved(desk, VALID.cnic).name).toBe("Ali Raza");
  });

  it("R1-b: trims and collapses spaces", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ name: "  Ali   Raza  " })));
    expect(expectSaved(desk, VALID.cnic).name).toBe("Ali Raza");
  });

  it('R1-c: accepts "Al" at 2 characters', () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ name: "Al" })));
    expect(families(desk)).toHaveLength(1);
  });

  it('R1-d: refuses "A" at 1 character', () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ name: "A" })), "Name");
    expect(families(desk)).toHaveLength(0);
  });

  it('R1-e: accepts "Ali" at 3 characters', () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ name: "Ali" })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R1-f: accepts the 60-character name", () => {
    expect(NAME_60).toHaveLength(60);
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ name: NAME_60 })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R1-g: refuses the 61-character name", () => {
    const tooLong = `${NAME_60}B`;
    expect(tooLong).toHaveLength(61);
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ name: tooLong })), "Name");
    expect(families(desk)).toHaveLength(0);
  });

  it("R1-h: accepts the 59-character name", () => {
    const shorter = NAME_60.slice(0, 59);
    expect(shorter).toHaveLength(59);
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ name: shorter })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R1-i: refuses a name with a digit", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ name: "Ali 2" })), "Name");
    expect(families(desk)).toHaveLength(0);
  });

  it("R1-j: refuses a name with a comma", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ name: "Ali, Khan" })), "Name");
    expect(families(desk)).toHaveLength(0);
  });

  it("R1-k: accepts dot, hyphen and apostrophe", () => {
    const desk = newDesk();
    expectAccepted(
      desk.registerFamily(
        input({
          name: "M. Ali-Khan",
          cnic: "42101-1111111-1",
          phone: "03001111111",
        }),
      ),
    );
    expectAccepted(
      desk.registerFamily(
        input({
          name: "O'Brien",
          cnic: "42101-2222222-2",
          phone: "03002222222",
        }),
      ),
    );
    expect(families(desk)).toHaveLength(2);
  });

  it("R1-l: accepts Urdu letters", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ name: "علی خان" })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R1-m: refuses empty or spaces-only name", () => {
    const emptyDesk = newDesk();
    expectRefused(emptyDesk.registerFamily(input({ name: "" })), "Name");
    expect(families(emptyDesk)).toHaveLength(0);

    const spacesDesk = newDesk();
    expectRefused(spacesDesk.registerFamily(input({ name: "   " })), "Name");
    expect(families(spacesDesk)).toHaveLength(0);
  });
});

describe("R2: CNIC format", () => {
  it("R2-a: accepts a valid CNIC", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ cnic: "42101-1234567-1" })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R2-b: refuses a 4-digit area part", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ cnic: "4210-1234567-1" })), "CNIC");
    expect(families(desk)).toHaveLength(0);
  });

  it("R2-c: refuses a 6-digit area part", () => {
    const desk = newDesk();
    expectRefused(
      desk.registerFamily(input({ cnic: "421011-1234567-1" })),
      "CNIC",
    );
    expect(families(desk)).toHaveLength(0);
  });

  it("R2-d: refuses a 6-digit middle part", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ cnic: "42101-123456-1" })), "CNIC");
    expect(families(desk)).toHaveLength(0);
  });

  it("R2-e: refuses an 8-digit middle part", () => {
    const desk = newDesk();
    expectRefused(
      desk.registerFamily(input({ cnic: "42101-12345678-1" })),
      "CNIC",
    );
    expect(families(desk)).toHaveLength(0);
  });

  it("R2-f: refuses a 0-digit last part", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ cnic: "42101-1234567-" })), "CNIC");
    expect(families(desk)).toHaveLength(0);
  });

  it("R2-g: refuses a 2-digit last part", () => {
    const desk = newDesk();
    expectRefused(
      desk.registerFamily(input({ cnic: "42101-1234567-12" })),
      "CNIC",
    );
    expect(families(desk)).toHaveLength(0);
  });

  it("R2-h: refuses CNIC without dashes", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ cnic: "4210112345671" })), "CNIC");
    expect(families(desk)).toHaveLength(0);
  });

  it("R2-i: refuses CNIC with spaces", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ cnic: "42101 1234567 1" })), "CNIC");
    expect(families(desk)).toHaveLength(0);
  });

  it("R2-j: refuses CNIC with a letter", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ cnic: "4210A-1234567-1" })), "CNIC");
    expect(families(desk)).toHaveLength(0);
  });

  it("R2-k: refuses an empty CNIC", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ cnic: "" })), "CNIC");
    expect(families(desk)).toHaveLength(0);
  });
});

describe("R3: Phone", () => {
  it("R3-a: accepts an 11-digit 03 phone", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ phone: "03001234567" })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R3-b: refuses a 10-digit phone", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ phone: "0300123456" })), "Phone");
    expect(families(desk)).toHaveLength(0);
  });

  it("R3-c: refuses a 12-digit phone", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ phone: "030012345678" })), "Phone");
    expect(families(desk)).toHaveLength(0);
  });

  it("R3-d: refuses a phone not starting with 03", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ phone: "13001234567" })), "Phone");
    expect(families(desk)).toHaveLength(0);
  });

  it("R3-e: accepts 0333 number", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ phone: "03331234567" })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R3-f: refuses +92", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ phone: "+923001234567" })), "Phone");
    expect(families(desk)).toHaveLength(0);
  });

  it("R3-g: refuses spaces in the phone", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ phone: "0300 1234567" })), "Phone");
    expect(families(desk)).toHaveLength(0);
  });

  it("R3-h: refuses an empty phone", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ phone: "" })), "Phone");
    expect(families(desk)).toHaveLength(0);
  });
});

describe("R4: Area", () => {
  it("R4-a: accepts Orangi", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ area: "Orangi" })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R4-b: refuses lowercase orangi", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ area: "orangi" })), "Area");
    expect(families(desk)).toHaveLength(0);
  });

  it("R4-c: refuses NayaNazimabad", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ area: "NayaNazimabad" })), "Area");
    expect(families(desk)).toHaveLength(0);
  });

  it("R4-d: refuses Clifton", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ area: "Clifton" })), "Area");
    expect(families(desk)).toHaveLength(0);
  });

  it("R4-e: refuses no area", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ area: "" })), "Area");
    expect(families(desk)).toHaveLength(0);
  });
});

describe("R5: Members", () => {
  it("R5-a: accepts 1 member", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ members: 1 })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R5-b: refuses 0 members", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ members: 0 })), "members");
    expect(families(desk)).toHaveLength(0);
  });

  it("R5-c: accepts 2 members", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ members: 2 })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R5-d: accepts 19 members", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ members: 19 })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R5-e: accepts 20 members", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ members: 20 })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R5-f: refuses 21 members", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ members: 21 })), "members");
    expect(families(desk)).toHaveLength(0);
  });

  it("R5-g: refuses 2.5 members", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ members: 2.5 })), "members");
    expect(families(desk)).toHaveLength(0);
  });

  it("R5-h: refuses an empty members field", () => {
    // The page converts an empty field to NaN before calling the rules.
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ members: Number.NaN })), "members");
    expect(families(desk)).toHaveLength(0);
  });
});

describe("R6: Monthly income", () => {
  it("R6-a: accepts 0 rupees", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ income: 0 })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R6-b: refuses -1 rupee", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ income: -1 })), "Income");
    expect(families(desk)).toHaveLength(0);
  });

  it("R6-c: accepts 1 rupee", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ income: 1 })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R6-d: accepts 9,999,999 rupees", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ income: 9_999_999 })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R6-e: accepts 10,000,000 rupees", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ income: 10_000_000 })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R6-f: refuses 10,000,001 rupees", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ income: 10_000_001 })), "Income");
    expect(families(desk)).toHaveLength(0);
  });

  it("R6-g: refuses 5,000.5 rupees", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ income: 5_000.5 })), "Income");
    expect(families(desk)).toHaveLength(0);
  });

  it("R6-h: refuses an empty income field and never treats it as 0", () => {
    // The page converts an empty field to NaN before calling the rules.
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ income: Number.NaN })), "Income");
    expect(families(desk)).toHaveLength(0);
    expect(desk.getFamily(VALID.cnic)).toBeUndefined();
  });
});

describe("R7: Duplicate CNIC", () => {
  it("R7-a: refuses a duplicate CNIC", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));
    const before = expectSaved(desk, VALID.cnic);

    const error = expectRefused(
      desk.registerFamily(input({ phone: "03009999999" })),
      "already registered",
    );

    expect(error).toContain("CNIC");
    expect(families(desk)).toHaveLength(1);
    expect(desk.getFamily(VALID.cnic)).toEqual(before);
  });

  it("R7-b: refuses the same CNIC with another phone and area", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));

    expectRefused(
      desk.registerFamily(input({ phone: "03009999998", area: "Korangi" })),
      "already registered",
    );

    expect(families(desk)).toHaveLength(1);
  });

  it("R7-c: accepts a different CNIC and different phone", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));

    expectAccepted(
      desk.registerFamily(
        input({ cnic: "42201-7654321-9", phone: "03211234567" }),
      ),
    );

    expect(families(desk)).toHaveLength(2);
    expectSaved(desk, "42201-7654321-9");
  });

  it("R7-d: accepts the CNIC after a failed attempt", () => {
    const desk = newDesk();
    expectRefused(desk.registerFamily(input({ phone: "0300" })), "Phone");
    expect(families(desk)).toHaveLength(0);

    expectAccepted(desk.registerFamily(input()));
    expect(families(desk)).toHaveLength(1);
  });
});

describe("R7a: Phone used by another family", () => {
  it("R7a-a: refuses a phone already registered", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));

    const error = expectRefused(
      desk.registerFamily(
        input({
          cnic: "42201-7654321-9",
          name: "Sara Khan",
          area: "Korangi",
        }),
      ),
      "phone number is already registered",
    );

    expect(families(desk)).toHaveLength(1);
    expect(error).not.toContain("42101-1234567-1");
    expect(error).not.toContain("42101-*******-1");
    expect(error).not.toContain("42201-7654321-9");
    expect(error).not.toContain("42201-*******-9");
  });

  it("R7a-b: accepts an unused phone", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));

    expectAccepted(
      desk.registerFamily(
        input({
          cnic: "42201-7654321-9",
          phone: "03001234568",
          name: "Sara Khan",
          area: "Korangi",
        }),
      ),
    );

    expect(families(desk)).toHaveLength(2);
  });

  it("R7a-c: shows both duplicate errors at once", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));

    const error = expectRefused(
      desk.registerFamily(input()),
      "phone number is already registered",
    );

    const messages = error.split("\n");
    expect(messages).toHaveLength(2);

    const cnicMessage = messages.find((message) =>
      message.includes("42101-*******-1"),
    );
    const phoneMessage = messages.find((message) => message !== cnicMessage);

    expect(cnicMessage).toBeDefined();
    expect(phoneMessage).toBeDefined();
    if (!cnicMessage || !phoneMessage) {
      throw new Error("Expected one CNIC message and one phone message");
    }

    expect(cnicMessage).toContain("CNIC");
    expect(phoneMessage).toContain("phone number is already registered");
    expect(phoneMessage).not.toContain("42101");
    expect(phoneMessage).not.toContain("*******");
    expect(phoneMessage).not.toMatch(/\d{5}-\d{7}-\d/);
    expect(phoneMessage).not.toMatch(/\d{5}-\*{7}-\d/);

    expect(error).not.toContain("42101-1234567-1");
    expect(families(desk)).toHaveLength(1);
  });

  it("R7a-d: a rejected attempt does not hold the phone", () => {
    const desk = newDesk();
    expectRefused(
      desk.registerFamily(input({ phone: "03001234569", name: "A" })),
      "Name",
    );
    expect(families(desk)).toHaveLength(0);

    expectAccepted(desk.registerFamily(input({ phone: "03001234569" })));
    expect(families(desk)).toHaveLength(1);
  });

  it("R7a-e: a review family still holds its phone", () => {
    const desk = newDesk();
    expectAccepted(
      desk.registerFamily(
        input({
          cnic: "42301-2345678-2",
          phone: "03001234570",
          members: 1,
          income: 8001,
          name: "Review Family",
        }),
      ),
      "review",
    );

    expectRefused(
      desk.registerFamily(
        input({
          cnic: "42401-3456789-3",
          phone: "03001234570",
          name: "Second Family",
        }),
      ),
      "phone number is already registered",
    );

    expect(families(desk)).toHaveLength(1);
    expect(expectSaved(desk, "42301-2345678-2").status).toBe("review");
  });

  it("R7a-f: the phone check covers all areas", () => {
    const desk = newDesk();
    expectAccepted(
      desk.registerFamily(
        input({
          cnic: "42501-4567890-4",
          phone: "03001234571",
          area: "Orangi",
        }),
      ),
    );

    expectRefused(
      desk.registerFamily(
        input({
          cnic: "42601-5678901-5",
          phone: "03001234571",
          area: "Korangi",
        }),
      ),
      "phone number is already registered",
    );

    expect(families(desk)).toHaveLength(1);
  });

  it("R7a-g: the phone message has no CNIC", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));

    const error = expectRefused(
      desk.registerFamily(
        input({ cnic: "42701-6789012-6", phone: "03001234567" }),
      ),
      "phone number is already registered",
    );

    for (const cnicText of [
      "42101-1234567-1",
      "42101-*******-1",
      "42701-6789012-6",
      "42701-*******-6",
      "42101",
      "42701",
      "*******",
    ]) {
      expect(error).not.toContain(cnicText);
    }
  });

  it("R7a-h: the phone message has both parts", () => {
    const desk = newDesk();
    expectAccepted(
      desk.registerFamily(input({ cnic: "42801-7890123-7", phone: "03001234572" })),
    );

    const error = expectRefused(
      desk.registerFamily(
        input({ cnic: "42901-8901234-8", phone: "03001234572" }),
      ),
      "phone number is already registered",
    );

    expect(error).toContain("Check the number you typed");
    expect(error).toContain("ask the supervisor");
    expect(families(desk)).toHaveLength(1);
  });
});

describe("R8: Decision from income per person", () => {
  it("R8-a: 7,999 per person is eligible", () => {
    expectDecision(1, 7_999, "eligible");
  });

  it("R8-b: 8,000 per person is eligible", () => {
    expectDecision(1, 8_000, "eligible");
  });

  it("R8-c: 8,001 per person is review", () => {
    expectDecision(1, 8_001, "review");
  });

  it("R8-d: 11,999 per person is review", () => {
    expectDecision(1, 11_999, "review");
  });

  it("R8-e: 12,000 per person is review", () => {
    expectDecision(1, 12_000, "review");
  });

  it("R8-f: 12,001 per person is not eligible", () => {
    expectDecision(1, 12_001, "not_eligible");
  });

  it("R8-g: 31,996 for 4 members is eligible", () => {
    expectDecision(4, 31_996, "eligible");
  });

  it("R8-h: 32,000 for 4 members is eligible", () => {
    expectDecision(4, 32_000, "eligible");
  });

  it("R8-i: 32,004 for 4 members is review", () => {
    expectDecision(4, 32_004, "review");
  });

  it("R8-j: 47,996 for 4 members is review", () => {
    expectDecision(4, 47_996, "review");
  });

  it("R8-k: 48,000 for 4 members is review", () => {
    expectDecision(4, 48_000, "review");
  });

  it("R8-l: 48,004 for 4 members is not eligible", () => {
    expectDecision(4, 48_004, "not_eligible");
  });

  it("R8-m: 24,001 for 3 members is review", () => {
    expectDecision(3, 24_001, "review");
  });

  it("R8-n: 36,001 for 3 members is not eligible", () => {
    expectDecision(3, 36_001, "not_eligible");
  });

  it("R8-o: a review family is saved as review", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input({ members: 1, income: 8_001 })), "review");
    expect(expectSaved(desk, VALID.cnic).status).toBe("review");
  });

  it("R8-p: a not-eligible family is saved as not eligible", () => {
    const desk = newDesk();
    expectAccepted(
      desk.registerFamily(input({ members: 1, income: 12_001 })),
      "not_eligible",
    );
    expect(expectSaved(desk, VALID.cnic).status).toBe("not_eligible");
  });

  it("R8-q: 0 rupees for 20 members is eligible", () => {
    expectDecision(20, 0, "eligible");
  });

  it("R8-r: 10,000,000 for 1 member is not eligible", () => {
    expectDecision(1, 10_000_000, "not_eligible");
  });
});

describe("R9: Masked CNIC on screen", () => {
  // The page is checked by hand until a DOM test library is approved.
  // These tests cover the maskCnic value the page must use.
  it("R9-a: maskCnic masks the family list CNIC value", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));
    const saved = expectSaved(desk, VALID.cnic);

    const shown = maskCnic(saved.cnic);
    expect(shown).toBe("42101-*******-1");
    expect(shown).not.toContain("1234567");
  });

  it("R9-b: maskCnic masks the success message CNIC value", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));
    const saved = expectSaved(desk, VALID.cnic);

    const shown = maskCnic(saved.cnic);
    expect(shown).toBe("42101-*******-1");
    expect(shown).not.toContain("42101-1234567-1");
  });

  it("R9-c: the duplicate message CNIC is masked", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));

    const error = expectRefused(
      desk.registerFamily(input({ phone: "03009999999" })),
      "CNIC",
    );

    expect(error).toContain("42101-*******-1");
    expect(error).not.toContain("42101-1234567-1");
  });

  it("R9-d: the masked form is 15 characters", () => {
    const masked = maskCnic("42101-1234567-1");
    expect(masked).toHaveLength(15);
    expect(masked).toMatch(/^\d{5}-\*{7}-\d$/);
    expect(maskCnic("99999-9999999-9")).toBe("99999-*******-9");
  });
});

describe("R10: All errors, nothing saved", () => {
  it("R10-a: name and phone errors are shown together", () => {
    const desk = newDesk();
    const error = expectRefused(
      desk.registerFamily(input({ name: "A", phone: "0300123456" })),
      "Name",
    );

    const messages = error.split("\n");
    expect(messages).toHaveLength(2);
    expect(messages.some((message) => message.includes("Name"))).toBe(true);
    expect(messages.some((message) => message.includes("Phone"))).toBe(true);
    expect(families(desk)).toHaveLength(0);
  });

  it("R10-b: six field errors are shown at once", () => {
    const desk = newDesk();
    const error = expectRefused(
      desk.registerFamily(
        input({
          name: "A",
          cnic: "4210112345671",
          phone: "0300",
          area: "Clifton",
          members: 21,
          income: -5,
        }),
      ),
      "Name",
    );

    const messages = error.split("\n");
    expect(messages).toHaveLength(6);
    for (const part of ["Name", "CNIC", "Phone", "Area", "members", "Income"]) {
      expect(messages.some((message) => message.includes(part))).toBe(true);
    }
    expect(families(desk)).toHaveLength(0);
  });

  it("R10-c: a failed duplicate changes nothing", () => {
    const desk = newDesk();
    expectAccepted(desk.registerFamily(input()));

    expectRefused(
      desk.registerFamily(input({ phone: "03211234567" })),
      "already registered",
    );

    expect(families(desk)).toHaveLength(1);
    expect(expectSaved(desk, VALID.cnic)).toMatchObject({
      name: "Ali Raza",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 32000,
    });
  });

  it("R10-d: only the income error is shown", () => {
    const desk = newDesk();
    const error = expectRefused(
      desk.registerFamily(input({ income: 5_000.5 })),
      "Income",
    );

    expect(error.split("\n")).toHaveLength(1);
    expect(families(desk)).toHaveLength(0);
  });
});
